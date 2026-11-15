const express = require('express');
const router = express.Router();
const {
  getDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  updateFees,
  updateToggles,
  getMyDoctorStats
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getDoctors);
router.get('/me/profile', protect, authorize('partner'), getMyDoctorProfile);
router.put('/me/profile', protect, authorize('partner'), updateMyDoctorProfile);
router.put('/me/fees', protect, authorize('partner'), updateFees);
router.put('/me/toggles', protect, authorize('partner'), updateToggles);
router.get('/me/stats', protect, authorize('partner'), getMyDoctorStats);
router.get('/:id', getDoctorById);

module.exports = router;
