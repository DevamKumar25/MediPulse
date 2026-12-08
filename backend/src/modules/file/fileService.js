const MedicalFile = require('../../models/MedicalFile');
const ServiceError = require('../../utils/serviceError');

const getFiles = async (userId, { category } = {}) => {
  const filter = { user: userId };

  if (category && category !== 'All') {
    filter.category = category;
  }

  return MedicalFile.find(filter).sort({ recordDate: -1 });
};

const uploadFile = async ({ userId, fileUrl, fileType, fileSize, originalname, title, category, notes, doctorName, recordDate }) => {
  return MedicalFile.create({
    user: userId,
    title: title || originalname,
    category: category || 'Lab Report',
    fileUrl,
    fileType,
    fileSize,
    recordDate: recordDate || new Date(),
    doctorName: doctorName || '',
    notes: notes || ''
  });
};

const deleteFile = async (userId, id) => {
  const file = await MedicalFile.findOneAndDelete({ _id: id, user: userId });
  if (!file) {
    throw new ServiceError('File not found', 404);
  }
};

module.exports = {
  getFiles,
  uploadFile,
  deleteFile
};
