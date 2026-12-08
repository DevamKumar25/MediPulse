const LabTest = require('../../models/LabTest');
const LabBooking = require('../../models/LabBooking');
const FamilyMember = require('../../models/FamilyMember');
const Notification = require('../../models/Notification');
const { emitToUser } = require('../../sockets/socket');
const ServiceError = require('../../utils/serviceError');

const getLabTests = async ({ search, category } = {}) => {
  const filter = {};

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  return LabTest.find(filter).sort({ isPopular: -1, price: 1 });
};

const getPopularTests = async () => {
  return LabTest.find({ isPopular: true }).limit(8);
};

const getPackages = async () => {
  return LabTest.find({
    category: { $in: ['Packages', 'Full Body', 'Profiles'] }
  });
};

const bookLabTest = async (user, { testIds, collectionType = 'home', date, slot, address, familyMemberId }) => {
  if (!testIds || !Array.isArray(testIds) || testIds.length === 0) {
    throw new ServiceError('Please select at least one test', 400);
  }

  if (!date || !slot) {
    throw new ServiceError('Please select date and time slot for collection', 400);
  }

  const tests = await LabTest.find({ _id: { $in: testIds } });
  if (tests.length === 0) {
    throw new ServiceError('Selected tests not found', 404);
  }

  const totalAmount = tests.reduce((sum, t) => sum + (t.price || 0), 0);

  let patientName = user.name;
  if (familyMemberId) {
    const member = await FamilyMember.findOne({ _id: familyMemberId, user: user._id });
    if (member) patientName = member.name;
  }

  const count = await LabBooking.countDocuments();
  const bookingNo = 'LAB-' + (1001 + count);

  const booking = await LabBooking.create({
    bookingNo,
    user: user._id,
    tests: testIds,
    collectionType,
    date,
    slot,
    address: address || { street: '', city: user.city || 'New Delhi', pincode: '110001' },
    status: 'pending',
    familyMember: familyMemberId || undefined,
    patientName,
    totalAmount
  });

  const notification = await Notification.create({
    recipient: user._id,
    type: 'lab',
    title: 'Lab Test Booked',
    message: `Your test booking (${booking.bookingNo}) for ${date} (${slot}) is confirmed. Our phlebotomist will arrive as scheduled.`,
    link: `/app/labs`
  });

  emitToUser(user._id.toString(), 'labBooking:statusChanged', { booking, notification });

  return LabBooking.findById(booking._id).populate('tests');
};

const getMyLabBookings = async (userId) => {
  return LabBooking.find({ user: userId })
    .populate('tests')
    .sort({ createdAt: -1 });
};

const updateBookingStatus = async (id, { status, reportUrl }) => {
  const booking = await LabBooking.findById(id);

  if (!booking) {
    throw new ServiceError('Booking not found', 404);
  }

  if (status) booking.status = status;
  if (reportUrl) booking.reportUrl = reportUrl;

  await booking.save();

  const notification = await Notification.create({
    recipient: booking.user,
    type: 'lab',
    title: `Lab Booking Update: ${status}`,
    message: `Your lab booking (${booking.bookingNo}) status updated to ${status}.`,
    link: `/app/labs`
  });

  emitToUser(booking.user.toString(), 'labBooking:statusChanged', { booking, notification });
  emitToUser(booking.user.toString(), 'notification:new', notification);

  return booking;
};

const createLabTest = async (body) => {
  return LabTest.create(body);
};

const updateLabTest = async (id, body) => {
  const test = await LabTest.findByIdAndUpdate(id, body, { new: true, runValidators: true });
  if (!test) {
    throw new ServiceError('Lab test not found', 404);
  }
  return test;
};

const deleteLabTest = async (id) => {
  const test = await LabTest.findByIdAndDelete(id);
  if (!test) {
    throw new ServiceError('Lab test not found', 404);
  }
};

module.exports = {
  getLabTests,
  getPopularTests,
  getPackages,
  bookLabTest,
  getMyLabBookings,
  updateBookingStatus,
  createLabTest,
  updateLabTest,
  deleteLabTest
};
