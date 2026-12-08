const appointmentService = require('./appointmentService');
const { send } = require('../../utils/controller');

// @desc    Create an appointment
// @route   POST /api/appointments
// @access  Private (User)
exports.createAppointment = send(async (req) => {
  const data = await appointmentService.createAppointment(req.user, req.body);
  return { data, message: 'Appointment booked successfully', statusCode: 201 };
});

// @desc    Get appointments for logged-in user
// @route   GET /api/appointments/my
// @access  Private (User)
exports.getMyAppointments = send(async (req) => {
  const data = await appointmentService.getMyAppointments(req.user._id, req.query);
  return { data };
});

// @desc    Get appointments for doctor/partner
// @route   GET /api/appointments/doctor
// @access  Private (Partner)
exports.getDoctorAppointments = send(async (req) => {
  const data = await appointmentService.getDoctorAppointments(req.user._id, req.query);
  return { data };
});

// @desc    Get single appointment detail with files, prescriptions, and invoice
// @route   GET /api/appointments/:id
// @access  Private
exports.getAppointmentById = send(async (req) => {
  const data = await appointmentService.getAppointmentById(req.params.id);
  return { data };
});

// @desc    Doctor updates appointment status (confirm, reject, complete)
// @route   PUT /api/appointments/:id/status
// @access  Private (Partner)
exports.updateAppointmentStatus = send(async (req) => {
  const data = await appointmentService.updateAppointmentStatus(req.params.id, req.body.status);
  return { data, message: `Appointment ${req.body.status} successfully` };
});

// @desc    User requests appointment cancellation
// @route   POST /api/appointments/:id/cancel-request
// @access  Private (User)
exports.requestCancellation = send(async (req) => {
  const data = await appointmentService.requestCancellation(req.user._id, req.params.id, req.body.reason);
  return { data, message: 'Cancellation request submitted to doctor' };
});

// @desc    Doctor handles cancellation request (approve/reject)
// @route   PUT /api/appointments/:id/handle-cancel
// @access  Private (Partner)
exports.handleCancellation = send(async (req) => {
  const data = await appointmentService.handleCancellation(req.params.id, req.body.action);
  return { data, message: `Cancellation request ${req.body.action}d successfully` };
});

// @desc    Get slots availability for a doctor on a specific date
// @route   GET /api/appointments/slots/:doctorId
// @access  Public
exports.getSlotsAvailability = send(async (req) => {
  const data = await appointmentService.getSlotsAvailability(req.params.doctorId, req.query.date);
  return { data };
});
