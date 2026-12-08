const vitalService = require('./vitalService');
const { send } = require('../../utils/controller');

// @desc    Get user vitals grouped by type and recent entries
// @route   GET /api/vitals
// @access  Private (User)
exports.getVitals = send(async (req) => {
  const data = await vitalService.getVitals(req.user._id, req.query);
  return { data };
});

// @desc    Add a vital measurement
// @route   POST /api/vitals
// @access  Private (User)
exports.addVital = send(async (req) => {
  const data = await vitalService.addVital(req.user._id, req.body);
  return { data, message: 'Vital recorded successfully', statusCode: 201 };
});

// @desc    Delete a vital entry
// @route   DELETE /api/vitals/:id
// @access  Private (User)
exports.deleteVital = send(async (req) => {
  await vitalService.deleteVital(req.user._id, req.params.id);
  return { data: null, message: 'Vital record deleted successfully' };
});
