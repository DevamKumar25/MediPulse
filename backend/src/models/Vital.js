const mongoose = require('mongoose');

const vitalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['Blood Pressure', 'Blood Sugar', 'Weight', 'Heart Rate', 'SpO2'],
    required: true
  },
  value: {
    type: String,
    required: true // e.g. "120/80", "110", "68", "72", "99"
  },
  numericValue: {
    type: Number,
    required: true // Primary metric used for charting
  },
  secondaryNumericValue: {
    type: Number // e.g. diastolic 80 for blood pressure
  },
  unit: {
    type: String,
    default: 'mmHg'
  },
  recordedAt: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Vital', vitalSchema);
