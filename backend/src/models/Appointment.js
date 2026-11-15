const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  appointmentNo: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return '#' + Math.floor(100 + Math.random() * 900);
    }
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  patientName: {
    type: String,
    required: true
  },
  patientMRN: {
    type: String,
    default: function() {
      return '#' + Math.floor(1 + Math.random() * 99);
    }
  },
  familyMember: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FamilyMember'
  },
  type: {
    type: String,
    enum: ['OPD', 'Video', 'Emergency'],
    default: 'OPD',
    required: true
  },
  date: {
    type: String, // format: YYYY-MM-DD e.g. 2026-03-30
    required: true
  },
  time: {
    type: String, // e.g. '10:00 AM'
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'rejected', 'completed'],
    default: 'pending'
  },
  reason: {
    type: String,
    default: 'General Health Consultation'
  },
  invoice: {
    no: {
      type: String,
      default: function() {
        return 'INV-' + Math.floor(10000 + Math.random() * 90000);
      }
    },
    amount: {
      type: Number,
      required: true,
      default: 200
    },
    status: {
      type: String,
      enum: ['Paid', 'Unpaid'],
      default: 'Paid'
    },
    date: {
      type: Date,
      default: Date.now
    }
  },
  cancellationRequest: {
    requested: {
      type: Boolean,
      default: false
    },
    reason: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['none', 'pending', 'approved', 'rejected'],
      default: 'none'
    },
    requestedAt: {
      type: Date
    }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Appointment', appointmentSchema);
