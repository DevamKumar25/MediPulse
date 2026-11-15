const MedicalFile = require('../models/MedicalFile');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Get all medical files for current user
// @route   GET /api/files
// @access  Private (User)
exports.getFiles = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = { user: req.user._id };

  if (category && category !== 'All') {
    filter.category = category;
  }

  const files = await MedicalFile.find(filter).sort({ recordDate: -1 });
  return successResponse(res, files);
});

// @desc    Upload a medical file / report
// @route   POST /api/files/upload
// @access  Private (User)
exports.uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    return errorResponse(res, 'Please select a file to upload', 400);
  }

  const { title, category, notes, doctorName, recordDate } = req.body;

  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

  const medicalFile = await MedicalFile.create({
    user: req.user._id,
    title: title || req.file.originalname,
    category: category || 'Lab Report',
    fileUrl,
    fileType: req.file.mimetype,
    fileSize: req.file.size,
    recordDate: recordDate || new Date(),
    doctorName: doctorName || '',
    notes: notes || ''
  });

  return successResponse(res, medicalFile, 'Medical record uploaded successfully', 201);
});

// @desc    Delete a medical file
// @route   DELETE /api/files/:id
// @access  Private (User)
exports.deleteFile = asyncHandler(async (req, res) => {
  const file = await MedicalFile.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!file) {
    return errorResponse(res, 'File not found', 404);
  }

  return successResponse(res, null, 'Medical file deleted successfully');
});
