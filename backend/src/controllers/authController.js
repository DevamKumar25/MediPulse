const User = require('../models/User');
const Doctor = require('../models/Doctor');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'nirogcare_secret_jwt_key_super_secure_2026_dev', {
    expiresIn: '30d'
  });
};

// @desc    Register a new user or doctor
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, speciality, qualification, experienceYears } = req.body;

  if (!name || !email || !password) {
    return errorResponse(res, 'Please provide name, email, and password', 400);
  }

  const userExists = await User.findOne({ email: email.toLowerCase() });
  if (userExists) {
    return errorResponse(res, 'User with this email already exists', 400);
  }

  const assignedRole = role === 'partner' ? 'partner' : 'user';

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    phone: phone || '+91 98765 43210',
    role: assignedRole,
    city: 'New Delhi'
  });

  // If registering as doctor/partner, create linked doctor profile
  let doctorProfile = null;
  if (assignedRole === 'partner') {
    doctorProfile = await Doctor.create({
      user: user._id,
      speciality: speciality || 'General Physician',
      qualification: qualification || 'MBBS, MD',
      experienceYears: experienceYears || 5,
      photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80',
      fees: { opd: 200, video: 300, emergency: 500 },
      enabled: { opd: true, video: true, emergency: true }
    });
  }

  const token = generateToken(user._id);

  const userData = user.toObject();
  delete userData.password;

  return successResponse(res, {
    user: userData,
    doctor: doctorProfile,
    token
  }, 'Registration successful', 201);
});

// @desc    Login user or partner
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) {
    return errorResponse(res, 'Please provide email and password', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    return errorResponse(res, 'Invalid email or password', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return errorResponse(res, 'Invalid email or password', 401);
  }

  // If role is specified, verify matching role
  if (role && user.role !== role) {
    return errorResponse(res, `Account exists, but is not registered as a ${role}. Please use the ${user.role === 'partner' ? 'Doctor / Partner' : 'Patient'} tab.`, 403);
  }

  let doctorProfile = null;
  if (user.role === 'partner') {
    doctorProfile = await Doctor.findOne({ user: user._id });
    if (doctorProfile?.photo && user.avatar !== doctorProfile.photo) {
      user.avatar = doctorProfile.photo;
      await User.findByIdAndUpdate(user._id, { avatar: doctorProfile.photo });
    }
  }

  const token = generateToken(user._id);

  const userData = user.toObject();
  delete userData.password;

  return successResponse(res, {
    user: userData,
    doctor: doctorProfile,
    token
  }, 'Login successful');
});

// @desc    Get currently logged-in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  let doctorProfile = null;
  if (user.role === 'partner') {
    doctorProfile = await Doctor.findOne({ user: user._id });
    if (doctorProfile?.photo && user.avatar !== doctorProfile.photo) {
      user.avatar = doctorProfile.photo;
      await User.findByIdAndUpdate(user._id, { avatar: doctorProfile.photo });
    }
  }

  return successResponse(res, {
    user,
    doctor: doctorProfile
  }, 'Current user data');
});
