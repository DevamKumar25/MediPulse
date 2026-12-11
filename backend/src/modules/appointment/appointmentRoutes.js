const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getMyAppointments,
  getDoctorAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  requestCancellation,
  handleCancellation,
  getSlotsAvailability
} = require('./appointmentController');
const { protect, authorize } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');

router.get('/slots/:doctorId', getSlotsAvailability);

router.use(protect);

router.post('/', idempotency(), createAppointment);
router.get('/my', getMyAppointments);
router.get('/doctor', authorize('partner'), getDoctorAppointments);
router.get('/:id', getAppointmentById);
router.put('/:id/status', authorize('partner'), updateAppointmentStatus);
router.post('/:id/cancel-request', idempotency(), requestCancellation);
router.put('/:id/handle-cancel', authorize('partner'), handleCancellation);

module.exports = router;
