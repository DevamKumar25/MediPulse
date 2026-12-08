const User = require('../../models/User');
const Doctor = require('../../models/Doctor');
const jwt = require('jsonwebtoken');
const ServiceError = require('../../utils/serviceError');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'nirogcare_secret_jwt_key_super_secure_2026_dev', {
    expiresIn: '30d'
  });
};

const toPublicUser = (user) => {
  const userData = user.toObject();
  delete userData.password;
  return userData;
};

const syncPartnerAvatar = async (user) => {
  const doctorProfile = await Doctor.findOne({ user: user._id });
  if (doctorProfile?.photo && user.avatar !== doctorProfile.photo) {
    user.avatar = doctorProfile.photo;
    await User.findByIdAndUpdate(user._id, { avatar: doctorProfile.photo });
  }
  return doctorProfile;
};

const register = async ({ name, email, password, phone, role, speciality, qualification, experienceYears }) => {
  if (!name || !email || !password) {
    throw new ServiceError('Please provide name, email, and password', 400);
  }

  const userExists = await User.findOne({ email: email.toLowerCase() });
  if (userExists) {
    throw new ServiceError('User with this email already exists', 400);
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

  return {
    user: toPublicUser(user),
    doctor: doctorProfile,
    token: generateToken(user._id)
  };
};

const login = async ({ email, password, role }) => {
  if (!email || !password) {
    throw new ServiceError('Please provide email and password', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ServiceError('Invalid email or password', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ServiceError('Invalid email or password', 401);
  }

  if (role && user.role !== role) {
    throw new ServiceError(
      `Account exists, but is not registered as a ${role}. Please use the ${user.role === 'partner' ? 'Doctor / Partner' : 'Patient'} tab.`,
      403
    );
  }

  let doctorProfile = null;
  if (user.role === 'partner') {
    doctorProfile = await syncPartnerAvatar(user);
  }

  return {
    user: toPublicUser(user),
    doctor: doctorProfile,
    token: generateToken(user._id)
  };
};

const getMe = async (userId) => {
  const user = await User.findById(userId);
  let doctorProfile = null;
  if (user.role === 'partner') {
    doctorProfile = await syncPartnerAvatar(user);
  }

  return { user, doctor: doctorProfile };
};

module.exports = { register, login, getMe };
