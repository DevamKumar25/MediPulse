const labService = require('./labService');
const { send } = require('../../utils/controller');

// @desc    Get all lab tests with search and category filter
// @route   GET /api/labs/tests
// @access  Public
exports.getLabTests = send(async (req) => {
  const data = await labService.getLabTests(req.query);
  return { data };
});

// @desc    Get popular lab tests
// @route   GET /api/labs/popular
// @access  Public
exports.getPopularTests = send(async () => {
  const data = await labService.getPopularTests();
  return { data };
});

// @desc    Get lab packages
// @route   GET /api/labs/packages
// @access  Public
exports.getPackages = send(async () => {
  const data = await labService.getPackages();
  return { data };
});

// @desc    Book a lab test / home collection
// @route   POST /api/labs/book
// @access  Private (User)
exports.bookLabTest = send(async (req) => {
  const data = await labService.bookLabTest(req.user, req.body);
  return { data, message: 'Lab test booked successfully', statusCode: 201 };
});

// @desc    Get user's lab bookings
// @route   GET /api/labs/my-bookings
// @access  Private (User)
exports.getMyLabBookings = send(async (req) => {
  const data = await labService.getMyLabBookings(req.user._id);
  return { data };
});

// @desc    Update lab booking status (partner/admin)
// @route   PUT /api/labs/bookings/:id/status
// @access  Private (Partner)
exports.updateBookingStatus = send(async (req) => {
  const data = await labService.updateBookingStatus(req.params.id, req.body);
  return { data, message: 'Booking status updated' };
});

// Partner CRUD for lab tests
exports.createLabTest = send(async (req) => {
  const data = await labService.createLabTest(req.body);
  return { data, message: 'Lab test created', statusCode: 201 };
});

exports.updateLabTest = send(async (req) => {
  const data = await labService.updateLabTest(req.params.id, req.body);
  return { data, message: 'Lab test updated' };
});

exports.deleteLabTest = send(async (req) => {
  await labService.deleteLabTest(req.params.id);
  return { data: null, message: 'Lab test deleted' };
});
