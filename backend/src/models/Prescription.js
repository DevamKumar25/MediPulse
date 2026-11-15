const mongoose = require('mongoose');

const medicineItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  dosage: {
    type: String,
    default: '1-0-1' // morning-afternoon-night
  },
  timing: {
    type: String,
    enum: ['After Food', 'Before Food', 'With Food', 'Anytime'],
    default: 'After Food'
  },
  days: {
    type: Number,
    default: 5
  }
}, { _id: false });

const prescriptionSchema = new mongoose.Schema({
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  patientMRN: {
    type: String,
    default: '#1'
  },
  diagnosis: {
    type: String,
    required: [true, 'Diagnosis is required']
  },
  medicines: [medicineItemSchema],
  notes: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['draft', 'sent'],
    default: 'sent'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Prescription', prescriptionSchema);
