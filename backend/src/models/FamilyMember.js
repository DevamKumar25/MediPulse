const mongoose = require('mongoose');

const familyMemberSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Family member name is required'],
    trim: true
  },
  relation: {
    type: String,
    required: [true, 'Relation is required'],
    enum: ['Father', 'Mother', 'Spouse', 'Child', 'Son', 'Daughter', 'Sibling', 'Brother', 'Sister', 'Grandparent', 'Other'],
    default: 'Other'
  },
  age: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    default: 'Male'
  },
  phone: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('FamilyMember', familyMemberSchema);
