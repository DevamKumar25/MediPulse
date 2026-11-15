const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');
const { emitToDoctor } = require('../sockets/socket');

// @desc    Get all doctors with search and speciality filter
// @route   GET /api/doctors
// @access  Public
exports.getDoctors = asyncHandler(async (req, res) => {
  const { search, speciality, page = 1, limit = 20 } = req.query;

  const query = {};

  if (speciality && speciality !== 'All') {
    query.speciality = { $regex: new RegExp(`^${speciality}$`, 'i') };
  }

  let doctors = await Doctor.find(query)
    .populate('user', 'name email phone avatar city')
    .sort({ rating: -1, experienceYears: -1 });

  if (search) {
    const searchRegex = new RegExp(search, 'i');
    doctors = doctors.filter(doc => {
      const docName = doc.user?.name || '';
      return docName.match(searchRegex) || doc.speciality.match(searchRegex) || doc.qualification.match(searchRegex);
    });
  }

  const total = doctors.length;
  const startIndex = (Number(page) - 1) * Number(limit);
  const paginatedDoctors = doctors.slice(startIndex, startIndex + Number(limit));

  return successResponse(res, {
    doctors: paginatedDoctors,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit))
    }
  });
});

// @desc    Get single doctor detail
// @route   GET /api/doctors/:id
// @access  Public
exports.getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('user', 'name email phone avatar city');
  if (!doctor) {
    return errorResponse(res, 'Doctor not found', 404);
  }

  return successResponse(res, doctor);
});

// @desc    Get current doctor's own profile
// @route   GET /api/doctors/me/profile
// @access  Private (Partner)
exports.getMyDoctorProfile = asyncHandler(async (req, res) => {
  let doctor = await Doctor.findOne({ user: req.user._id }).populate('user', 'name email phone avatar city');
  if (!doctor) {
    // If not existing, create a default doctor record
    doctor = await Doctor.create({
      user: req.user._id,
      speciality: 'General Physician',
      qualification: 'MBBS, MD',
      experienceYears: 8
    });
    doctor = await Doctor.findById(doctor._id).populate('user', 'name email phone avatar city');
  }

  return successResponse(res, doctor);
});

// @desc    Update current doctor's profile
// @route   PUT /api/doctors/me/profile
// @access  Private (Partner)
exports.updateMyDoctorProfile = asyncHandler(async (req, res) => {
  const allowed = ['speciality', 'qualification', 'experienceYears', 'bio', 'photo', 'slots'];
  const updateData = {};

  allowed.forEach(field => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  // If photo is updated, synchronize user avatar as well
  let updatedUser = null;
  if (updateData.photo !== undefined) {
    updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: updateData.photo },
      { new: true }
    );
  }

  const doctor = await Doctor.findOneAndUpdate(
    { user: req.user._id },
    { $set: updateData },
    { new: true, runValidators: true }
  ).populate('user', 'name email phone avatar city');

  return successResponse(res, { doctor, user: updatedUser || doctor.user }, 'Doctor profile updated successfully');
});

// @desc    Update consultation fees (OPD, Video, Emergency)
// @route   PUT /api/doctors/me/fees
// @access  Private (Partner)
exports.updateFees = asyncHandler(async (req, res) => {
  const { opd, video, emergency } = req.body;

  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) {
    return errorResponse(res, 'Doctor profile not found', 404);
  }

  if (opd !== undefined) doctor.fees.opd = Number(opd);
  if (video !== undefined) doctor.fees.video = Number(video);
  if (emergency !== undefined) doctor.fees.emergency = Number(emergency);

  await doctor.save();

  return successResponse(res, doctor.fees, 'Consultation fees updated successfully');
});

// @desc    Update consultation toggles (enable/disable OPD, Video, Emergency)
// @route   PUT /api/doctors/me/toggles
// @access  Private (Partner)
exports.updateToggles = asyncHandler(async (req, res) => {
  const { opd, video, emergency } = req.body;

  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) {
    return errorResponse(res, 'Doctor profile not found', 404);
  }

  if (opd !== undefined) doctor.enabled.opd = Boolean(opd);
  if (video !== undefined) doctor.enabled.video = Boolean(video);
  if (emergency !== undefined) doctor.enabled.emergency = Boolean(emergency);

  await doctor.save();

  return successResponse(res, doctor.enabled, 'Consultation availability updated successfully');
});

// @desc    Get dashboard stats for current doctor
// @route   GET /api/doctors/me/stats
// @access  Private (Partner)
exports.getMyDoctorStats = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) {
    return errorResponse(res, 'Doctor profile not found', 404);
  }

  const todayStr = new Date().toISOString().split('T')[0];

  const total = await Appointment.countDocuments({ doctor: doctor._id });
  const today = await Appointment.countDocuments({ doctor: doctor._id, date: todayStr });
  const pending = await Appointment.countDocuments({ doctor: doctor._id, status: 'pending' });
  const confirmed = await Appointment.countDocuments({ doctor: doctor._id, status: 'confirmed' });
  const cancelled = await Appointment.countDocuments({ doctor: doctor._id, status: 'cancelled' });
  const rejected = await Appointment.countDocuments({ doctor: doctor._id, status: 'rejected' });
  const completed = await Appointment.countDocuments({ doctor: doctor._id, status: 'completed' });

  const stats = {
    total,
    today,
    pending,
    confirmed,
    cancelled,
    rejected,
    completed
  };

  return successResponse(res, stats);
});
