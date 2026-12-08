const patientService = require('./patientService');
const { send } = require('../../utils/controller');

// @desc    Get patients list for doctor
// @route   GET /api/patients
// @access  Private (Partner)
exports.getDoctorPatients = send(async (req) => {
  const data = await patientService.getDoctorPatients(req.user._id, req.query);
  return { data };
});

// @desc    Get detailed patient history
// @route   GET /api/patients/:id
// @access  Private (Partner)
exports.getPatientDetail = send(async (req) => {
  const data = await patientService.getPatientDetail(req.params.id);
  return { data };
});
