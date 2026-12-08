const Prescription = require('../../models/Prescription');
const Doctor = require('../../models/Doctor');
const User = require('../../models/User');
const Appointment = require('../../models/Appointment');
const Notification = require('../../models/Notification');
const { emitToUser } = require('../../sockets/socket');
const ServiceError = require('../../utils/serviceError');

const createPrescription = async (userId, { appointmentId, patientId, diagnosis, medicines, notes, status = 'sent' }) => {
  if (!diagnosis || !medicines || medicines.length === 0) {
    throw new ServiceError('Please provide diagnosis and at least one medicine', 400);
  }

  const doctor = await Doctor.findOne({ user: userId }).populate('user', 'name');
  if (!doctor) {
    throw new ServiceError('Doctor profile not found', 404);
  }

  let patient = null;
  let patientName = '';
  let patientMRN = '#1';

  if (appointmentId) {
    const apt = await Appointment.findById(appointmentId).populate('user');
    if (apt) {
      patient = apt.user._id;
      patientName = apt.patientName || apt.user.name;
      patientMRN = apt.patientMRN || apt.user.mrn || '#1';
    }
  } else if (patientId) {
    const patientUser = await User.findById(patientId);
    if (patientUser) {
      patient = patientUser._id;
      patientName = patientUser.name;
      patientMRN = patientUser.mrn || '#1';
    }
  }

  if (!patient) {
    throw new ServiceError('Valid patient could not be determined', 400);
  }

  const prescription = await Prescription.create({
    appointment: appointmentId || undefined,
    doctor: doctor._id,
    patient,
    patientName,
    patientMRN,
    diagnosis,
    medicines,
    notes: notes || '',
    status: status === 'draft' ? 'draft' : 'sent'
  });

  if (status === 'sent') {
    const doctorName = doctor.user?.name ? `Dr. ${doctor.user.name}` : 'Your Doctor';
    const notification = await Notification.create({
      recipient: patient,
      type: 'prescription',
      title: 'Prescription Issued',
      message: `${doctorName} has issued your prescription for ${diagnosis}.`,
      link: `/app/records`
    });

    emitToUser(patient.toString(), 'prescription:issued', {
      prescription,
      notification,
      message: 'Prescription Issued'
    });
    emitToUser(patient.toString(), 'notification:new', notification);
  }

  return prescription;
};

const getUserPrescriptions = async (userId) => {
  return Prescription.find({
    patient: userId,
    status: 'sent'
  })
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email phone avatar' }
    })
    .sort({ createdAt: -1 });
};

const getDoctorPrescriptions = async (userId) => {
  const doctor = await Doctor.findOne({ user: userId });
  if (!doctor) {
    throw new ServiceError('Doctor profile not found', 404);
  }

  return Prescription.find({ doctor: doctor._id })
    .populate('patient', 'name email phone avatar mrn')
    .sort({ createdAt: -1 });
};

const getPrescriptionById = async (id) => {
  const prescription = await Prescription.findById(id)
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email phone avatar' }
    })
    .populate('patient', 'name email phone avatar mrn city gender dob');

  if (!prescription) {
    throw new ServiceError('Prescription not found', 404);
  }

  return prescription;
};

module.exports = {
  createPrescription,
  getUserPrescriptions,
  getDoctorPrescriptions,
  getPrescriptionById
};
