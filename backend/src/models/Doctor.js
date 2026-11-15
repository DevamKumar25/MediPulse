const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  speciality: {
    type: String,
    required: [true, 'Speciality is required'],
    trim: true
  },
  qualification: {
    type: String,
    required: [true, 'Qualification is required'],
    trim: true,
    default: 'MBBS, MD'
  },
  experienceYears: {
    type: Number,
    required: true,
    default: 8
  },
  rating: {
    type: Number,
    default: 4.8,
    min: 1,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 124
  },
  bio: {
    type: String,
    default: 'Dedicated healthcare professional with comprehensive experience in modern diagnostics, patient care and treatment.'
  },
  photo: {
    type: String,
    default: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80'
  },
  fees: {
    opd: { type: Number, default: 200 },
    video: { type: Number, default: 300 },
    emergency: { type: Number, default: 500 }
  },
  enabled: {
    opd: { type: Boolean, default: true },
    video: { type: Boolean, default: true },
    emergency: { type: Boolean, default: true }
  },
  slots: {
    type: [String],
    default: [
      '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
      '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM',
      '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM',
      '04:30 PM', '05:00 PM'
    ]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Doctor', doctorSchema);
