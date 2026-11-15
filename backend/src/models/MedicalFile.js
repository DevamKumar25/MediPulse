const mongoose = require('mongoose');

const medicalFileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'File title is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['Lab Report', 'Prescription', 'Discharge Summary', 'Scan/X-Ray', 'Other'],
    default: 'Lab Report'
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    default: 'application/pdf'
  },
  fileSize: {
    type: Number,
    default: 102400
  },
  recordDate: {
    type: Date,
    default: Date.now
  },
  doctorName: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('MedicalFile', medicalFileSchema);
