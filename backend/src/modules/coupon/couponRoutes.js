const express = require('express');
const router = express.Router();
const { getCoupons, applyCoupon } = require('./couponController');
const { protect } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');

router.get('/', getCoupons);
router.post('/apply', protect, idempotency(), applyCoupon);

module.exports = router;
