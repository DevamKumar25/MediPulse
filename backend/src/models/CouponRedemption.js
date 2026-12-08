const mongoose = require('mongoose');

/**
 * Ledger of coupon redemptions so the same user cannot burn a code past perUserLimit,
 * and so total usedCount on Coupon stays auditable.
 */
const couponRedemptionSchema = new mongoose.Schema({
  coupon: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon',
    required: true,
    index: true
  },
  code: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  discountAmount: {
    type: Number,
    required: true,
    min: 0
  }
}, {
  timestamps: true
});

couponRedemptionSchema.index({ coupon: 1, user: 1 });
couponRedemptionSchema.index({ order: 1 }, { unique: true });

module.exports = mongoose.model('CouponRedemption', couponRedemptionSchema);
