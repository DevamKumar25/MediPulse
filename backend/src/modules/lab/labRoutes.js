const express = require('express');
const router = express.Router();
const {
  getLabTests,
  getPopularTests,
  getPackages,
  bookLabTest,
  getMyLabBookings,
  updateBookingStatus,
  createLabTest,
  updateLabTest,
  deleteLabTest
} = require('./labController');
const { protect, authorize } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');

router.get('/tests', getLabTests);
router.get('/popular', getPopularTests);
router.get('/packages', getPackages);

router.post('/book', protect, idempotency(), bookLabTest);
router.get('/my-bookings', protect, getMyLabBookings);

// Partner management routes
router.put('/bookings/:id/status', protect, authorize('partner'), updateBookingStatus);
router.post('/tests', protect, authorize('partner'), idempotency(), createLabTest);
router.put('/tests/:id', protect, authorize('partner'), updateLabTest);
router.delete('/tests/:id', protect, authorize('partner'), deleteLabTest);

module.exports = router;
