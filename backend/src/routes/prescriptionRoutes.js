const express = require('express');
const router = express.Router();
const {
  createPrescription,
  getUserPrescriptions,
  getDoctorPrescriptions,
  getPrescriptionById
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.post('/', authorize('partner'), createPrescription);
router.get('/user', getUserPrescriptions);
router.get('/doctor', authorize('partner'), getDoctorPrescriptions);
router.get('/:id', getPrescriptionById);

module.exports = router;
