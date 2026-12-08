const express = require('express');
const router = express.Router();
const { getCoupons, applyCoupon } = require('./couponController');
const { protect } = require('../../middleware/auth');

router.get('/', getCoupons);
router.post('/apply', protect, applyCoupon);

module.exports = router;
