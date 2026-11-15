const MedicineMaster = require('../models/MedicineMaster');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Get master medicine list with search for autocomplete
// @route   GET /api/medicines
// @access  Public / Private
exports.getMedicines = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = {};

  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [{ name: regex }, { genericName: regex }];
  }

  const medicines = await MedicineMaster.find(filter).sort({ name: 1 }).limit(100);
  return successResponse(res, medicines);
});

// Partner CRUD
exports.createMedicine = asyncHandler(async (req, res) => {
  const medicine = await MedicineMaster.create(req.body);
  return successResponse(res, medicine, 'Medicine added to master list', 201);
});

exports.updateMedicine = asyncHandler(async (req, res) => {
  const medicine = await MedicineMaster.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!medicine) return errorResponse(res, 'Medicine not found', 404);
  return successResponse(res, medicine, 'Medicine updated');
});

exports.deleteMedicine = asyncHandler(async (req, res) => {
  const medicine = await MedicineMaster.findByIdAndDelete(req.params.id);
  if (!medicine) return errorResponse(res, 'Medicine not found', 404);
  return successResponse(res, null, 'Medicine deleted');
});
