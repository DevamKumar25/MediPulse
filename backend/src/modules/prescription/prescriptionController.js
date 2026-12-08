const prescriptionService = require('./prescriptionService');
const { send } = require('../../utils/controller');

// @desc    Create or send prescription
// @route   POST /api/prescriptions
// @access  Private (Partner)
exports.createPrescription = send(async (req) => {
  const data = await prescriptionService.createPrescription(req.user._id, req.body);
  const status = req.body.status || 'sent';
  return {
    data,
    message: `Prescription ${status === 'draft' ? 'saved as draft' : 'sent'} successfully`,
    statusCode: 201
  };
});

// @desc    Get prescriptions for current user
// @route   GET /api/prescriptions/user
// @access  Private (User)
exports.getUserPrescriptions = send(async (req) => {
  const data = await prescriptionService.getUserPrescriptions(req.user._id);
  return { data };
});

// @desc    Get prescriptions created by current doctor
// @route   GET /api/prescriptions/doctor
// @access  Private (Partner)
exports.getDoctorPrescriptions = send(async (req) => {
  const data = await prescriptionService.getDoctorPrescriptions(req.user._id);
  return { data };
});

// @desc    Get single prescription by ID
// @route   GET /api/prescriptions/:id
// @access  Private
exports.getPrescriptionById = send(async (req) => {
  const data = await prescriptionService.getPrescriptionById(req.params.id);
  return { data };
});
