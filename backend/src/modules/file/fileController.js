const fileService = require('./fileService');
const ServiceError = require('../../utils/serviceError');
const { send } = require('../../utils/controller');

// @desc    Get all medical files for current user
// @route   GET /api/files
// @access  Private (User)
exports.getFiles = send(async (req) => {
  const data = await fileService.getFiles(req.user._id, req.query);
  return { data };
});

// @desc    Upload a medical file / report
// @route   POST /api/files/upload
// @access  Private (User)
exports.uploadFile = send(async (req) => {
  if (!req.file) {
    throw new ServiceError('Please select a file to upload', 400);
  }

  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  const data = await fileService.uploadFile({
    userId: req.user._id,
    fileUrl,
    fileType: req.file.mimetype,
    fileSize: req.file.size,
    originalname: req.file.originalname,
    title: req.body.title,
    category: req.body.category,
    notes: req.body.notes,
    doctorName: req.body.doctorName,
    recordDate: req.body.recordDate
  });

  return { data, message: 'Medical record uploaded successfully', statusCode: 201 };
});

// @desc    Delete a medical file
// @route   DELETE /api/files/:id
// @access  Private (User)
exports.deleteFile = send(async (req) => {
  await fileService.deleteFile(req.user._id, req.params.id);
  return { data: null, message: 'Medical file deleted successfully' };
});
