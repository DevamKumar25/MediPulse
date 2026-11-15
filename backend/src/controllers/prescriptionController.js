const Prescription = require('../models/Prescription');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');
const { emitToUser } = require('../sockets/socket');

// @desc    Create or send prescription
// @route   POST /api/prescriptions
// @access  Private (Partner)
exports.createPrescription = asyncHandler(async (req, res) => {
  const { appointmentId, patientId, diagnosis, medicines, notes, status = 'sent' } = req.body;

  if (!diagnosis || !medicines || medicines.length === 0) {
    return errorResponse(res, 'Please provide diagnosis and at least one medicine', 400);
  }

  const doctor = await Doctor.findOne({ user: req.user._id }).populate('user', 'name');
  if (!doctor) {
    return errorResponse(res, 'Doctor profile not found', 404);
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
    return errorResponse(res, 'Valid patient could not be determined', 400);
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

  // If status is 'sent', notify patient in DB & via socket.io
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

  return successResponse(res, prescription, `Prescription ${status === 'draft' ? 'saved as draft' : 'sent'} successfully`, 201);
});

// @desc    Get prescriptions for current user
// @route   GET /api/prescriptions/user
// @access  Private (User)
exports.getUserPrescriptions = asyncHandler(async (req, res) => {
  const prescriptions = await Prescription.find({
    patient: req.user._id,
    status: 'sent'
  })
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email phone avatar' }
    })
    .sort({ createdAt: -1 });

  return successResponse(res, prescriptions);
});

// @desc    Get prescriptions created by current doctor
// @route   GET /api/prescriptions/doctor
// @access  Private (Partner)
exports.getDoctorPrescriptions = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) {
    return errorResponse(res, 'Doctor profile not found', 404);
  }

  const prescriptions = await Prescription.find({ doctor: doctor._id })
    .populate('patient', 'name email phone avatar mrn')
    .sort({ createdAt: -1 });

  return successResponse(res, prescriptions);
});

// @desc    Get single prescription by ID
// @route   GET /api/prescriptions/:id
// @access  Private
exports.getPrescriptionById = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate({
      path: 'doctor',
      populate: { path: 'user', select: 'name email phone avatar' }
    })
    .populate('patient', 'name email phone avatar mrn city gender dob');

  if (!prescription) {
    return errorResponse(res, 'Prescription not found', 404);
  }

  return successResponse(res, prescription);
});
