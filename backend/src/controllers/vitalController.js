const Vital = require('../models/Vital');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Get user vitals grouped by type and recent entries
// @route   GET /api/vitals
// @access  Private (User)
exports.getVitals = asyncHandler(async (req, res) => {
  const { type } = req.query;
  const filter = { user: req.user._id };

  if (type && type !== 'All') {
    filter.type = type;
  }

  const vitals = await Vital.find(filter).sort({ recordedAt: 1 }); // chronological for charts

  return successResponse(res, vitals);
});

// @desc    Add a vital measurement
// @route   POST /api/vitals
// @access  Private (User)
exports.addVital = asyncHandler(async (req, res) => {
  const { type, value, recordedAt, notes } = req.body;

  if (!type || !value) {
    return errorResponse(res, 'Please provide vital type and value', 400);
  }

  // Parse numeric value based on type
  let numericValue = 0;
  let secondaryNumericValue = null;
  let unit = 'units';

  if (type === 'Blood Pressure') {
    unit = 'mmHg';
    const parts = value.toString().split('/');
    numericValue = parseInt(parts[0], 10) || 120;
    secondaryNumericValue = parseInt(parts[1], 10) || 80;
  } else if (type === 'Blood Sugar') {
    unit = 'mg/dL';
    numericValue = parseFloat(value) || 100;
  } else if (type === 'Weight') {
    unit = 'kg';
    numericValue = parseFloat(value) || 70;
  } else if (type === 'Heart Rate') {
    unit = 'bpm';
    numericValue = parseInt(value, 10) || 72;
  } else if (type === 'SpO2') {
    unit = '%';
    numericValue = parseInt(value.toString().replace('%', ''), 10) || 98;
  }

  const vital = await Vital.create({
    user: req.user._id,
    type,
    value: value.toString(),
    numericValue,
    secondaryNumericValue,
    unit,
    recordedAt: recordedAt || new Date(),
    notes: notes || ''
  });

  return successResponse(res, vital, 'Vital recorded successfully', 201);
});

// @desc    Delete a vital entry
// @route   DELETE /api/vitals/:id
// @access  Private (User)
exports.deleteVital = asyncHandler(async (req, res) => {
  const vital = await Vital.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!vital) {
    return errorResponse(res, 'Vital record not found', 404);
  }

  return successResponse(res, null, 'Vital record deleted successfully');
});
