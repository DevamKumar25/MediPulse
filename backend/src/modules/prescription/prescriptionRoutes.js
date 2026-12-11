const express = require('express');
const router = express.Router();
const {
  createPrescription,
  getUserPrescriptions,
  getDoctorPrescriptions,
  getPrescriptionById
} = require('./prescriptionController');
const { protect, authorize } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');

router.use(protect);

router.post('/', authorize('partner'), idempotency(), createPrescription);
router.get('/user', getUserPrescriptions);
router.get('/doctor', authorize('partner'), getDoctorPrescriptions);
router.get('/:id', getPrescriptionById);

module.exports = router;
