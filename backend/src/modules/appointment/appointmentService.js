const Appointment = require('../../models/Appointment');
const Doctor = require('../../models/Doctor');
const FamilyMember = require('../../models/FamilyMember');
const Prescription = require('../../models/Prescription');
const MedicalFile = require('../../models/MedicalFile');
const Notification = require('../../models/Notification');
const { emitToDoctor, emitToUser } = require('../../sockets/socket');
const ServiceError = require('../../utils/serviceError');

const formatDateNotification = (dateStr) => {
  try {
    const d = new Date(dateStr);
    const day = d.getDate();
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const suffix = ['th', 'st', 'nd', 'rd'][(day % 10 > 3 || Math.floor((day % 100) / 10) === 1) ? 0 : day % 10];
    return `${day}${suffix} ${months[d.getMonth()]} ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
};

const createAppointment = async (user, { doctorId, type = 'OPD', date, time, familyMemberId, reason }) => {
  if (!doctorId || !date || !time) {
    throw new ServiceError('Please provide doctor, date, and time slot', 400);
  }

  const doctor = await Doctor.findById(doctorId).populate('user', 'name');
  if (!doctor) {
    throw new ServiceError('Doctor not found', 404);
  }

  const typeKey = type.toLowerCase();
  if (doctor.enabled && doctor.enabled[typeKey] === false) {
    throw new ServiceError(`Doctor is currently not accepting ${type} appointments`, 400);
  }

  const existingApt = await Appointment.findOne({
    doctor: doctorId,
    date,
    time,
    status: { $in: ['pending', 'confirmed'] }
  });

  if (existingApt) {
    throw new ServiceError('This time slot is already booked. Please choose another slot.', 400);
  }

  let patientName = user.name;
  if (familyMemberId) {
    const familyMemberDoc = await FamilyMember.findOne({ _id: familyMemberId, user: user._id });
    if (familyMemberDoc) {
      patientName = familyMemberDoc.name;
    }
  }

  const patientMRN = user.mrn || '#MRN-' + Math.floor(100 + Math.random() * 900);
  const fee = (doctor.fees && doctor.fees[typeKey]) ? doctor.fees[typeKey] : 200;

  const count = await Appointment.countDocuments();
  const appointmentNo = '#' + (count + 1);

  const appointment = await Appointment.create({
    appointmentNo,
    user: user._id,
    doctor: doctorId,
    patientName,
    patientMRN,
    familyMember: familyMemberId || undefined,
    type,
    date,
    time,
    status: 'pending',
    reason: reason || 'General Consultation',
    invoice: {
      no: 'INV-' + (10000 + count + 1),
      amount: fee,
      status: 'Paid',
      date: new Date()
    }
  });

  const formattedDate = formatDateNotification(date);
  const notificationTitle = `New Appointment Booked`;
  const notificationMsg = `New Appointment Booked for ${formattedDate} (${time}) by ${patientName}`;

  const notification = await Notification.create({
    recipient: doctor.user._id,
    type: 'appointment',
    title: notificationTitle,
    message: notificationMsg,
    link: `/partner/appointments/${appointment._id}`
  });

  emitToDoctor(doctor._id.toString(), 'appointment:new', {
    appointment,
    notification,
    message: notificationMsg
  });
  emitToDoctor(doctor.user._id.toString(), 'appointment:new', {
    appointment,
    notification,
    message: notificationMsg
  });
  emitToDoctor(doctor._id.toString(), 'notification:new', notification);
  emitToDoctor(doctor._id.toString(), 'stats:updated', { refresh: true });

  return Appointment.findById(appointment._id)
    .populate('doctor')
    .populate('user', 'name email phone avatar');
};

const getMyAppointments = async (userId, { status } = {}) => {
  const filter = { user: userId };

  if (status && status !== 'all') {
    filter.status = status;
  }

  return Appointment.find(filter)
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email phone avatar' }
    })
    .sort({ createdAt: -1 });
};

const getDoctorAppointments = async (userId, { status, filter, search, page = 1, limit = 20 } = {}) => {
  const doctor = await Doctor.findOne({ user: userId });
  if (!doctor) {
    throw new ServiceError('Doctor profile not found', 404);
  }

  const query = { doctor: doctor._id };
  const todayStr = new Date().toISOString().split('T')[0];

  if (filter === 'Today' || status === 'today') {
    query.date = todayStr;
  } else if (status && status !== 'all' && status !== 'All') {
    query.status = status.toLowerCase();
  }

  let appointments = await Appointment.find(query)
    .populate('user', 'name email phone avatar city')
    .sort({ createdAt: -1 });

  if (search) {
    const regex = new RegExp(search, 'i');
    appointments = appointments.filter(apt =>
      apt.patientName?.match(regex) ||
      apt.appointmentNo?.match(regex) ||
      apt.patientMRN?.match(regex) ||
      apt.reason?.match(regex)
    );
  }

  const total = appointments.length;
  const startIndex = (Number(page) - 1) * Number(limit);
  const paginated = appointments.slice(startIndex, startIndex + Number(limit));

  return {
    appointments: paginated,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit))
    }
  };
};

const getAppointmentById = async (id) => {
  const appointment = await Appointment.findById(id)
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email phone avatar' }
    })
    .populate('user', 'name email phone avatar city mrn')
    .populate('familyMember');

  if (!appointment) {
    throw new ServiceError('Appointment not found', 404);
  }

  const prescriptions = await Prescription.find({
    $or: [
      { appointment: appointment._id },
      { patient: appointment.user._id, doctor: appointment.doctor._id }
    ]
  }).sort({ createdAt: -1 });

  const files = await MedicalFile.find({ user: appointment.user._id }).sort({ createdAt: -1 });

  return { appointment, prescriptions, files };
};

const updateAppointmentStatus = async (id, status) => {
  if (!['confirmed', 'rejected', 'completed', 'cancelled'].includes(status)) {
    throw new ServiceError('Invalid status', 400);
  }

  const appointment = await Appointment.findById(id)
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name' }
    });

  if (!appointment) {
    throw new ServiceError('Appointment not found', 404);
  }

  appointment.status = status;
  await appointment.save();

  const doctorName = appointment.doctor?.user?.name ? `Dr. ${appointment.doctor.user.name}` : 'Doctor';
  const notificationTitle = `Appointment ${status.charAt(0).toUpperCase() + status.slice(1)}`;
  const notificationMsg = `Your appointment (${appointment.appointmentNo}) on ${appointment.date} has been ${status} by ${doctorName}.`;

  const notification = await Notification.create({
    recipient: appointment.user,
    type: 'appointment',
    title: notificationTitle,
    message: notificationMsg,
    link: `/app/appointments`
  });

  emitToUser(appointment.user.toString(), 'appointment:statusChanged', {
    appointment,
    notification,
    status
  });
  emitToUser(appointment.user.toString(), 'notification:new', notification);
  emitToDoctor(appointment.doctor._id.toString(), 'stats:updated', { refresh: true });

  return appointment;
};

const requestCancellation = async (userId, id, reason) => {
  const appointment = await Appointment.findOne({
    _id: id,
    user: userId
  }).populate('doctor');

  if (!appointment) {
    throw new ServiceError('Appointment not found', 404);
  }

  if (appointment.status === 'cancelled') {
    throw new ServiceError('Appointment is already cancelled', 400);
  }

  appointment.cancellationRequest = {
    requested: true,
    reason: reason || 'Patient requested cancellation',
    status: 'pending',
    requestedAt: new Date()
  };

  await appointment.save();

  const notification = await Notification.create({
    recipient: appointment.doctor.user || appointment.doctor._id,
    type: 'appointment',
    title: 'Cancellation Requested',
    message: `Cancellation requested for appointment ${appointment.appointmentNo} (${appointment.patientName}). Reason: ${reason || 'Not specified'}`,
    link: `/partner/appointments/${appointment._id}`
  });

  emitToDoctor(appointment.doctor._id.toString(), 'appointment:cancellationRequested', {
    appointment,
    notification,
    reason
  });
  emitToDoctor(appointment.doctor._id.toString(), 'notification:new', notification);

  return appointment;
};

const handleCancellation = async (id, action) => {
  const appointment = await Appointment.findById(id);
  if (!appointment) {
    throw new ServiceError('Appointment not found', 404);
  }

  if (action === 'approve') {
    appointment.cancellationRequest.status = 'approved';
    appointment.status = 'cancelled';
  } else {
    appointment.cancellationRequest.status = 'rejected';
  }

  await appointment.save();

  const notification = await Notification.create({
    recipient: appointment.user,
    type: 'appointment',
    title: `Cancellation Request ${action === 'approve' ? 'Approved' : 'Declined'}`,
    message: `Your cancellation request for appointment ${appointment.appointmentNo} has been ${action === 'approve' ? 'approved and cancelled' : 'declined by the doctor'}.`,
    link: `/app/appointments`
  });

  emitToUser(appointment.user.toString(), 'appointment:cancellationHandled', {
    appointment,
    notification,
    action
  });
  emitToUser(appointment.user.toString(), 'notification:new', notification);
  emitToDoctor(appointment.doctor.toString(), 'stats:updated', { refresh: true });

  return appointment;
};

const getSlotsAvailability = async (doctorId, date) => {
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    throw new ServiceError('Doctor not found', 404);
  }

  const queryDate = date || new Date().toISOString().split('T')[0];
  const bookedAppointments = await Appointment.find({
    doctor: doctorId,
    date: queryDate,
    status: { $in: ['pending', 'confirmed'] }
  }).select('time');

  const bookedTimes = new Set(bookedAppointments.map(a => a.time));

  const slotsWithStatus = (doctor.slots || []).map(slot => ({
    time: slot,
    isBooked: bookedTimes.has(slot)
  }));

  return {
    date: queryDate,
    slots: slotsWithStatus
  };
};

module.exports = {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  requestCancellation,
  handleCancellation,
  getSlotsAvailability
};
