const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product'
  },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, default: 1 },
  image: { type: String },
  isGeneric: { type: Boolean, default: false }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNo: {
    type: String,
    required: true,
    unique: true,
    default: function() {
      return 'ORD-' + Math.floor(10000 + Math.random() * 90000);
    }
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [orderItemSchema],
  address: {
    fullName: { type: String, default: '' },
    phone: { type: String, default: '' },
    street: { type: String, default: '' },
    city: { type: String, default: 'New Delhi' },
    pincode: { type: String, default: '110001' }
  },
  totals: {
    mrp: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    memberDiscount: { type: Number, default: 0 },
    couponDiscount: { type: Number, default: 0 },
    delivery: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  // Snapshot of the coupon actually charged — never trust client discount numbers
  coupon: {
    code: { type: String, default: '' },
    discountPercent: { type: Number, default: 0 },
    discountAmount: { type: Number, default: 0 }
  },
  status: {
    type: String,
    enum: ['placed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'placed'
  },
  paymentMethod: {
    type: String,
    enum: ['COD', 'Online Mock'],
    default: 'COD'
  },
  isPaid: {
    type: Boolean,
    default: false
  },
  prescriptionFile: {
    type: String,
    default: ''
  },
  orderType: {
    type: String,
    enum: ['standard', 'prescription_order'],
    default: 'standard'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);
