const couponService = require('./couponService');
const { send } = require('../../utils/controller');

// @desc    Get active, non-expired coupons
// @route   GET /api/coupons
// @access  Public
exports.getCoupons = send(async () => {
  const data = await couponService.getCoupons();
  return { data };
});

// @desc    Validate a coupon against a cart amount (preview only — no redemption)
// @route   POST /api/coupons/apply
// @access  Private
exports.applyCoupon = send(async (req) => {
  const { code, orderAmount = 0 } = req.body;
  const data = await couponService.applyCoupon({
    code,
    orderAmount,
    userId: req.user._id
  });
  return { data, message: 'Coupon applied successfully!' };
});
