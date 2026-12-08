const doctorService = require('./doctorService');
const { send } = require('../../utils/controller');

// @desc    Get all doctors with search and speciality filter
// @route   GET /api/doctors
// @access  Public
exports.getDoctors = send(async (req) => {
  const data = await doctorService.getDoctors(req.query);
  return { data };
});

// @desc    Get single doctor detail
// @route   GET /api/doctors/:id
// @access  Public
exports.getDoctorById = send(async (req) => {
  const data = await doctorService.getDoctorById(req.params.id);
  return { data };
});

// @desc    Get current doctor's own profile
// @route   GET /api/doctors/me/profile
// @access  Private (Partner)
exports.getMyDoctorProfile = send(async (req) => {
  const data = await doctorService.getMyDoctorProfile(req.user._id);
  return { data };
});

// @desc    Update current doctor's profile
// @route   PUT /api/doctors/me/profile
// @access  Private (Partner)
exports.updateMyDoctorProfile = send(async (req) => {
  const data = await doctorService.updateMyDoctorProfile(req.user._id, req.body);
  return { data, message: 'Doctor profile updated successfully' };
});

// @desc    Update consultation fees (OPD, Video, Emergency)
// @route   PUT /api/doctors/me/fees
// @access  Private (Partner)
exports.updateFees = send(async (req) => {
  const data = await doctorService.updateFees(req.user._id, req.body);
  return { data, message: 'Consultation fees updated successfully' };
});

// @desc    Update consultation toggles (enable/disable OPD, Video, Emergency)
// @route   PUT /api/doctors/me/toggles
// @access  Private (Partner)
exports.updateToggles = send(async (req) => {
  const data = await doctorService.updateToggles(req.user._id, req.body);
  return { data, message: 'Consultation availability updated successfully' };
});

// @desc    Get dashboard stats for current doctor
// @route   GET /api/doctors/me/stats
// @access  Private (Partner)
exports.getMyDoctorStats = send(async (req) => {
  const data = await doctorService.getMyDoctorStats(req.user._id);
  return { data };
});
