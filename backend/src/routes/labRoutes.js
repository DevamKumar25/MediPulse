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
} = require('../controllers/labController');
const { protect, authorize } = require('../middleware/auth');

router.get('/tests', getLabTests);
router.get('/popular', getPopularTests);
router.get('/packages', getPackages);

router.post('/book', protect, bookLabTest);
router.get('/my-bookings', protect, getMyLabBookings);

// Partner management routes
router.put('/bookings/:id/status', protect, authorize('partner'), updateBookingStatus);
router.post('/tests', protect, authorize('partner'), createLabTest);
router.put('/tests/:id', protect, authorize('partner'), updateLabTest);
router.delete('/tests/:id', protect, authorize('partner'), deleteLabTest);

module.exports = router;
