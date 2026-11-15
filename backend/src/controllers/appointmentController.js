const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const FamilyMember = require('../models/FamilyMember');
const Prescription = require('../models/Prescription');
const MedicalFile = require('../models/MedicalFile');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');
const { emitToDoctor, emitToUser } = require('../sockets/socket');

// Helper to format date for notification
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

// @desc    Create an appointment
// @route   POST /api/appointments
// @access  Private (User)
exports.createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, type = 'OPD', date, time, familyMemberId, reason } = req.body;

  if (!doctorId || !date || !time) {
    return errorResponse(res, 'Please provide doctor, date, and time slot', 400);
  }

  const doctor = await Doctor.findById(doctorId).populate('user', 'name');
  if (!doctor) {
    return errorResponse(res, 'Doctor not found', 404);
  }

  // Check if doctor has enabled this appointment type
  const typeKey = type.toLowerCase();
  if (doctor.enabled && doctor.enabled[typeKey] === false) {
    return errorResponse(res, `Doctor is currently not accepting ${type} appointments`, 400);
  }

  // Check if slot is already booked
  const existingApt = await Appointment.findOne({
    doctor: doctorId,
    date,
    time,
    status: { $in: ['pending', 'confirmed'] }
  });

  if (existingApt) {
    return errorResponse(res, 'This time slot is already booked. Please choose another slot.', 400);
  }

  // Determine patient name and MRN
  let patientName = req.user.name;
  let familyMemberDoc = null;
  if (familyMemberId) {
    familyMemberDoc = await FamilyMember.findOne({ _id: familyMemberId, user: req.user._id });
    if (familyMemberDoc) {
      patientName = familyMemberDoc.name;
    }
  }

  const patientMRN = req.user.mrn || '#MRN-' + Math.floor(100 + Math.random() * 900);
  const fee = (doctor.fees && doctor.fees[typeKey]) ? doctor.fees[typeKey] : 200;

  const count = await Appointment.countDocuments();
  const appointmentNo = '#' + (count + 1);

  const appointment = await Appointment.create({
    appointmentNo,
    user: req.user._id,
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

  // Create notification in DB for doctor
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

  // Real-time socket emission to doctor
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

  const populated = await Appointment.findById(appointment._id)
    .populate('doctor')
    .populate('user', 'name email phone avatar');

  return successResponse(res, populated, 'Appointment booked successfully', 201);
});

// @desc    Get appointments for logged-in user
// @route   GET /api/appointments/my
// @access  Private (User)
exports.getMyAppointments = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { user: req.user._id };

  if (status && status !== 'all') {
    filter.status = status;
  }

  const appointments = await Appointment.find(filter)
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email phone avatar' }
    })
    .sort({ createdAt: -1 });

  return successResponse(res, appointments);
});

// @desc    Get appointments for doctor/partner
// @route   GET /api/appointments/doctor
// @access  Private (Partner)
exports.getDoctorAppointments = asyncHandler(async (req, res) => {
  const { status, filter, search, page = 1, limit = 20 } = req.query;
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) {
    return errorResponse(res, 'Doctor profile not found', 404);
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

  return successResponse(res, {
    appointments: paginated,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit))
    }
  });
});

// @desc    Get single appointment detail with files, prescriptions, and invoice
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email phone avatar' }
    })
    .populate('user', 'name email phone avatar city mrn')
    .populate('familyMember');

  if (!appointment) {
    return errorResponse(res, 'Appointment not found', 404);
  }

  // Fetch linked prescriptions
  const prescriptions = await Prescription.find({
    $or: [
      { appointment: appointment._id },
      { patient: appointment.user._id, doctor: appointment.doctor._id }
    ]
  }).sort({ createdAt: -1 });

  // Fetch linked medical files
  const files = await MedicalFile.find({ user: appointment.user._id }).sort({ createdAt: -1 });

  return successResponse(res, {
    appointment,
    prescriptions,
    files
  });
});

// @desc    Doctor updates appointment status (confirm, reject, complete)
// @route   PUT /api/appointments/:id/status
// @access  Private (Partner)
exports.updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  if (!['confirmed', 'rejected', 'completed', 'cancelled'].includes(status)) {
    return errorResponse(res, 'Invalid status', 400);
  }

  const appointment = await Appointment.findById(req.params.id)
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name' }
    });

  if (!appointment) {
    return errorResponse(res, 'Appointment not found', 404);
  }

  appointment.status = status;
  await appointment.save();

  // Notify patient in DB & via Socket.io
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

  // Update doctor stats
  emitToDoctor(appointment.doctor._id.toString(), 'stats:updated', { refresh: true });

  return successResponse(res, appointment, `Appointment ${status} successfully`);
});

// @desc    User requests appointment cancellation
// @route   POST /api/appointments/:id/cancel-request
// @access  Private (User)
exports.requestCancellation = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const appointment = await Appointment.findOne({
    _id: req.params.id,
    user: req.user._id
  }).populate('doctor');

  if (!appointment) {
    return errorResponse(res, 'Appointment not found', 404);
  }

  if (appointment.status === 'cancelled') {
    return errorResponse(res, 'Appointment is already cancelled', 400);
  }

  appointment.cancellationRequest = {
    requested: true,
    reason: reason || 'Patient requested cancellation',
    status: 'pending',
    requestedAt: new Date()
  };

  await appointment.save();

  // Notify Doctor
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

  return successResponse(res, appointment, 'Cancellation request submitted to doctor');
});

// @desc    Doctor handles cancellation request (approve/reject)
// @route   PUT /api/appointments/:id/handle-cancel
// @access  Private (Partner)
exports.handleCancellation = asyncHandler(async (req, res) => {
  const { action } = req.body; // 'approve' or 'reject'

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return errorResponse(res, 'Appointment not found', 404);
  }

  if (action === 'approve') {
    appointment.cancellationRequest.status = 'approved';
    appointment.status = 'cancelled';
  } else {
    appointment.cancellationRequest.status = 'rejected';
  }

  await appointment.save();

  // Notify user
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

  return successResponse(res, appointment, `Cancellation request ${action}d successfully`);
});

// @desc    Get slots availability for a doctor on a specific date
// @route   GET /api/appointments/slots/:doctorId
// @access  Public
exports.getSlotsAvailability = asyncHandler(async (req, res) => {
  const { doctorId } = req.params;
  const { date } = req.query;

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    return errorResponse(res, 'Doctor not found', 404);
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

  return successResponse(res, {
    date: queryDate,
    slots: slotsWithStatus
  });
});
