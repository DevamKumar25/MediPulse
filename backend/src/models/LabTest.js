const mongoose = require('mongoose');

const labTestSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true
  },
  mrp: {
    type: Number,
    default: function() {
      return Math.round(this.price * 1.35);
    }
  },
  category: {
    type: String,
    enum: ['Pathology', 'Radiology', 'Profiles', 'Packages', 'Full Body', 'Diabetes', 'Cardiac', 'Thyroid'],
    default: 'Pathology'
  },
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=300&q=80'
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  description: {
    type: String,
    default: 'Certified diagnostic test with accurate reporting by NABL accredited lab partners.'
  },
  parametersCount: {
    type: Number,
    default: 15
  },
  sampleType: {
    type: String,
    default: 'Blood Sample'
  },
  fastingRequired: {
    type: Boolean,
    default: false
  },
  reportTime: {
    type: String,
    default: 'Same Day Report'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('LabTest', labTestSchema);
