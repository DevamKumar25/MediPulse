const express = require('express');
const router = express.Router();
const { getCoupons, applyCoupon } = require('../controllers/couponController');
const { protect } = require('../middleware/auth');

router.get('/', getCoupons);
router.post('/apply', protect, applyCoupon);

module.exports = router;
