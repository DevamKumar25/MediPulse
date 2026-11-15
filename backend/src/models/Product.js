const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  brand: {
    type: String,
    required: true,
    trim: true
  },
  generic: {
    name: { type: String, default: '' },
    price: { type: Number, default: 0 }
  },
  price: {
    type: Number,
    required: true
  },
  mrp: {
    type: Number,
    required: true
  },
  discountPercent: {
    type: Number,
    default: 18
  },
  category: {
    type: String,
    required: true,
    enum: ['Health Supplements', 'Personal Care', 'Ayurvedic Products', 'Health Devices', 'Medicines']
  },
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=300&q=80'
  },
  stock: {
    type: Number,
    default: 100
  },
  salt: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: 'Genuine healthcare product certified by licensed pharmacies. Store in cool, dry place.'
  },
  prescriptionRequired: {
    type: Boolean,
    default: false
  },
  rating: {
    type: Number,
    default: 4.7
  },
  reviewsCount: {
    type: Number,
    default: 89
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
