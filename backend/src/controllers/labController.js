const LabTest = require('../models/LabTest');
const LabBooking = require('../models/LabBooking');
const FamilyMember = require('../models/FamilyMember');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');
const { emitToUser } = require('../sockets/socket');

// @desc    Get all lab tests with search and category filter
// @route   GET /api/labs/tests
// @access  Public
exports.getLabTests = asyncHandler(async (req, res) => {
  const { search, category } = req.query;
  const filter = {};

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  const tests = await LabTest.find(filter).sort({ isPopular: -1, price: 1 });
  return successResponse(res, tests);
});

// @desc    Get popular lab tests
// @route   GET /api/labs/popular
// @access  Public
exports.getPopularTests = asyncHandler(async (req, res) => {
  const popular = await LabTest.find({ isPopular: true }).limit(8);
  return successResponse(res, popular);
});

// @desc    Get lab packages
// @route   GET /api/labs/packages
// @access  Public
exports.getPackages = asyncHandler(async (req, res) => {
  const packages = await LabTest.find({
    category: { $in: ['Packages', 'Full Body', 'Profiles'] }
  });
  return successResponse(res, packages);
});

// @desc    Book a lab test / home collection
// @route   POST /api/labs/book
// @access  Private (User)
exports.bookLabTest = asyncHandler(async (req, res) => {
  const { testIds, collectionType = 'home', date, slot, address, familyMemberId } = req.body;

  if (!testIds || !Array.isArray(testIds) || testIds.length === 0) {
    return errorResponse(res, 'Please select at least one test', 400);
  }

  if (!date || !slot) {
    return errorResponse(res, 'Please select date and time slot for collection', 400);
  }

  const tests = await LabTest.find({ _id: { $in: testIds } });
  if (tests.length === 0) {
    return errorResponse(res, 'Selected tests not found', 404);
  }

  const totalAmount = tests.reduce((sum, t) => sum + (t.price || 0), 0);

  let patientName = req.user.name;
  if (familyMemberId) {
    const member = await FamilyMember.findOne({ _id: familyMemberId, user: req.user._id });
    if (member) patientName = member.name;
  }

  const count = await LabBooking.countDocuments();
  const bookingNo = 'LAB-' + (1001 + count);

  const booking = await LabBooking.create({
    bookingNo,
    user: req.user._id,
    tests: testIds,
    collectionType,
    date,
    slot,
    address: address || { street: '', city: req.user.city || 'New Delhi', pincode: '110001' },
    status: 'pending',
    familyMember: familyMemberId || undefined,
    patientName,
    totalAmount
  });

  // Create notification
  const notification = await Notification.create({
    recipient: req.user._id,
    type: 'lab',
    title: 'Lab Test Booked',
    message: `Your test booking (${booking.bookingNo}) for ${date} (${slot}) is confirmed. Our phlebotomist will arrive as scheduled.`,
    link: `/app/labs`
  });

  emitToUser(req.user._id.toString(), 'labBooking:statusChanged', { booking, notification });

  const populated = await LabBooking.findById(booking._id).populate('tests');
  return successResponse(res, populated, 'Lab test booked successfully', 201);
});

// @desc    Get user's lab bookings
// @route   GET /api/labs/my-bookings
// @access  Private (User)
exports.getMyLabBookings = asyncHandler(async (req, res) => {
  const bookings = await LabBooking.find({ user: req.user._id })
    .populate('tests')
    .sort({ createdAt: -1 });

  return successResponse(res, bookings);
});

// @desc    Update lab booking status (partner/admin)
// @route   PUT /api/labs/bookings/:id/status
// @access  Private (Partner)
exports.updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, reportUrl } = req.body;
  const booking = await LabBooking.findById(req.params.id);

  if (!booking) {
    return errorResponse(res, 'Booking not found', 404);
  }

  if (status) booking.status = status;
  if (reportUrl) booking.reportUrl = reportUrl;

  await booking.save();

  // Notify user
  const notification = await Notification.create({
    recipient: booking.user,
    type: 'lab',
    title: `Lab Booking Update: ${status}`,
    message: `Your lab booking (${booking.bookingNo}) status updated to ${status}.`,
    link: `/app/labs`
  });

  emitToUser(booking.user.toString(), 'labBooking:statusChanged', { booking, notification });
  emitToUser(booking.user.toString(), 'notification:new', notification);

  return successResponse(res, booking, 'Booking status updated');
});

// Partner CRUD for lab tests
exports.createLabTest = asyncHandler(async (req, res) => {
  const test = await LabTest.create(req.body);
  return successResponse(res, test, 'Lab test created', 201);
});

exports.updateLabTest = asyncHandler(async (req, res) => {
  const test = await LabTest.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!test) return errorResponse(res, 'Lab test not found', 404);
  return successResponse(res, test, 'Lab test updated');
});

exports.deleteLabTest = asyncHandler(async (req, res) => {
  const test = await LabTest.findByIdAndDelete(req.params.id);
  if (!test) return errorResponse(res, 'Lab test not found', 404);
  return successResponse(res, null, 'Lab test deleted');
});
