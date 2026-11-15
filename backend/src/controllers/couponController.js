const Coupon = require('../models/Coupon');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Get active coupons
// @route   GET /api/coupons
// @access  Public
exports.getCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({ isActive: true }).sort({ discountPercent: -1 });
  return successResponse(res, coupons);
});

// @desc    Validate and apply coupon
// @route   POST /api/coupons/apply
// @access  Private
exports.applyCoupon = asyncHandler(async (req, res) => {
  const { code, orderAmount = 0 } = req.body;

  if (!code) {
    return errorResponse(res, 'Please provide a coupon code', 400);
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) {
    return errorResponse(res, 'Invalid or expired coupon code', 400);
  }

  if (orderAmount < coupon.minOrderValue) {
    return errorResponse(res, `This coupon requires a minimum order value of ₹${coupon.minOrderValue}`, 400);
  }

  let discount = Math.round((orderAmount * coupon.discountPercent) / 100);
  if (coupon.maxDiscount && discount > coupon.maxDiscount) {
    discount = coupon.maxDiscount;
  }

  return successResponse(res, {
    code: coupon.code,
    discountPercent: coupon.discountPercent,
    discountAmount: discount,
    finalAmount: Math.max(0, orderAmount - discount)
  }, 'Coupon applied successfully!');
});
