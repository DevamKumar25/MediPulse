const mongoose = require('mongoose');

const labBookingSchema = new mongoose.Schema({
  bookingNo: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'LAB-' + Math.floor(1000 + Math.random() * 9000);
    }
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tests: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LabTest'
  }],
  collectionType: {
    type: String,
    enum: ['home', 'lab'],
    default: 'home'
  },
  date: {
    type: String,
    required: true
  },
  slot: {
    type: String,
    required: true
  },
  address: {
    street: { type: String, default: '' },
    city: { type: String, default: 'New Delhi' },
    pincode: { type: String, default: '110001' }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'sample_collected', 'completed', 'cancelled'],
    default: 'pending'
  },
  familyMember: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FamilyMember'
  },
  patientName: {
    type: String,
    required: true
  },
  totalAmount: {
    type: Number,
    required: true,
    default: 0
  },
  reportUrl: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('LabBooking', labBookingSchema);
