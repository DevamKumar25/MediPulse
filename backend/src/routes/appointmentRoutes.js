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
} = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/slots/:doctorId', getSlotsAvailability);

router.use(protect);

router.post('/', createAppointment);
router.get('/my', getMyAppointments);
router.get('/doctor', authorize('partner'), getDoctorAppointments);
router.get('/:id', getAppointmentById);
router.put('/:id/status', authorize('partner'), updateAppointmentStatus);
router.post('/:id/cancel-request', requestCancellation);
router.put('/:id/handle-cancel', authorize('partner'), handleCancellation);

module.exports = router;
