const Coupon = require('../../models/Coupon');
const ServiceError = require('../../utils/serviceError');
const { resolveCouponDiscount } = require('../order/orderService');

const getCoupons = async () => {
  return Coupon.find({
    isActive: true,
    $or: [
      { expiryDate: null },
      { expiryDate: { $gte: new Date() } }
    ]
  }).sort({ discountPercent: -1 });
};

const applyCoupon = async ({ code, orderAmount = 0, userId }) => {
  if (!code) {
    throw new ServiceError('Please provide a coupon code', 400);
  }

  const { couponDiscount, couponSnapshot, couponDoc } = await resolveCouponDiscount(
    code,
    orderAmount,
    userId,
    { recordUsage: false }
  );

  return {
    code: couponSnapshot.code,
    discountPercent: couponSnapshot.discountPercent,
    discountAmount: couponDiscount,
    maxDiscount: couponDoc.maxDiscount,
    minOrderValue: couponDoc.minOrderValue,
    finalAmount: Math.max(0, Number(orderAmount) - couponDiscount)
  };
};

module.exports = {
  getCoupons,
  applyCoupon
};
