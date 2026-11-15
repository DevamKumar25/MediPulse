const mongoose = require('mongoose');

const medicineMasterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  genericName: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: 'Allopathy'
  },
  defaultDosage: {
    type: String,
    default: '1-0-1'
  },
  manufacturer: {
    type: String,
    default: 'Standard Pharmaceuticals'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('MedicineMaster', medicineMasterSchema);
