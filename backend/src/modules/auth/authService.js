const crypto = require('crypto');
const User = require('../../models/User');
const Doctor = require('../../models/Doctor');
const UserSession = require('../../models/UserSession');
const ServiceError = require('../../utils/serviceError');
const { validatePassword } = require('../../utils/passwordValidator');
const { signAccessToken, signRefreshToken, verifyToken, refreshTokenMs } = require('../../utils/jwt');
const { assertLoginAllowed, recordLoginFailure, clearLoginFailures } = require('../../utils/loginAttempts');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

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

const issueSession = async (user, meta = {}) => {
  const session = await UserSession.create({
    user: user._id,
    refreshTokenHash: crypto.randomBytes(32).toString('hex'),
    isActive: true,
    lastActivity: new Date(),
    expiresAt: new Date(Date.now() + refreshTokenMs()),
    userAgent: meta.userAgent,
    ip: meta.ip
  });

  const claims = { id: user._id.toString(), sid: session._id.toString() };
  const token = signAccessToken(claims);
  const refreshToken = signRefreshToken(claims);
  session.refreshTokenHash = hashToken(refreshToken);
  await session.save();

  return { token, refreshToken };
};

const register = async ({ name, email, password, phone, role, speciality, qualification, experienceYears }, meta) => {
  if (!name || !email || !password) {
    throw new ServiceError('Please provide name, email, and password', 400);
  }

  const normalizedEmail = email.toLowerCase();
  const storedPhone = phone || '+91 98765 43210';
  const passwordCheck = validatePassword(password, {
    email: normalizedEmail,
    name,
    phone: storedPhone
  });
  if (!passwordCheck.isValid) {
    throw new ServiceError(passwordCheck.errors[0], 400, 'WEAK_PASSWORD');
  }

  const userExists = await User.findOne({ email: normalizedEmail });
  if (userExists) {
    throw new ServiceError('User with this email already exists', 400);
  }

  const assignedRole = role === 'partner' ? 'partner' : 'user';

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone: storedPhone,
    role: assignedRole,
    city: 'New Delhi',
    status: 'active'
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

  const issued = await issueSession(user, meta);

  return {
    user: toPublicUser(user),
    doctor: doctorProfile,
    token: issued.token,
    refreshToken: issued.refreshToken
  };
};

const login = async ({ email, password, role }, meta) => {
  if (!email || !password) {
    throw new ServiceError('Please provide email and password', 400);
  }

  const normalizedEmail = email.toLowerCase();
  assertLoginAllowed(normalizedEmail);

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    recordLoginFailure(normalizedEmail);
    throw new ServiceError('Invalid email or password', 401);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    recordLoginFailure(normalizedEmail);
    throw new ServiceError('Invalid email or password', 401);
  }

  const status = user.status || 'active';
  if (status !== 'active') {
    throw new ServiceError('This account is disabled.', 401, status === 'deleted' ? 'ACCOUNT_DELETED' : 'ACCOUNT_DISABLED');
  }

  if (role && user.role !== role) {
    throw new ServiceError(
      `Account exists, but is not registered as a ${role}. Please use the ${user.role === 'partner' ? 'Doctor / Partner' : 'Patient'} tab.`,
      403
    );
  }

  clearLoginFailures(normalizedEmail);

  let doctorProfile = null;
  if (user.role === 'partner') {
    doctorProfile = await syncPartnerAvatar(user);
  }

  const issued = await issueSession(user, meta);

  return {
    user: toPublicUser(user),
    doctor: doctorProfile,
    token: issued.token,
    refreshToken: issued.refreshToken
  };
};

const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new ServiceError('Session terminated. Please sign in again.', 401, 'SESSION_TERMINATED');
  }

  let decoded;
  try {
    decoded = verifyToken(refreshToken);
  } catch {
    throw new ServiceError('Session terminated. Please sign in again.', 401, 'SESSION_TERMINATED');
  }

  if (decoded.typ !== 'refresh' || !decoded.sid || !decoded.id) {
    throw new ServiceError('Session terminated. Please sign in again.', 401, 'SESSION_TERMINATED');
  }

  const session = await UserSession.findOne({ _id: decoded.sid, user: decoded.id });
  if (!session || !session.isActive || session.expiresAt <= new Date()) {
    throw new ServiceError('Session terminated. Please sign in again.', 401, 'SESSION_TERMINATED');
  }

  const incomingHash = hashToken(refreshToken);
  if (session.refreshTokenHash !== incomingHash) {
    session.isActive = false;
    await session.save();
    throw new ServiceError('Session terminated. Please sign in again.', 401, 'SESSION_TERMINATED');
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    session.isActive = false;
    await session.save();
    throw new ServiceError('No user found with this id', 401, 'NO_USER');
  }

  const status = user.status || 'active';
  if (status !== 'active') {
    await UserSession.updateMany({ user: user._id, isActive: true }, { isActive: false });
    throw new ServiceError(
      'This account is disabled.',
      401,
      status === 'deleted' ? 'ACCOUNT_DELETED' : 'ACCOUNT_DISABLED'
    );
  }

  const claims = { id: user._id.toString(), sid: session._id.toString() };
  const token = signAccessToken(claims);
  const nextRefreshToken = signRefreshToken(claims);
  const nextHash = hashToken(nextRefreshToken);

  const rotated = await UserSession.findOneAndUpdate(
    { _id: session._id, isActive: true, refreshTokenHash: incomingHash },
    {
      $set: {
        refreshTokenHash: nextHash,
        lastActivity: new Date(),
        expiresAt: new Date(Date.now() + refreshTokenMs())
      }
    },
    { new: true }
  );

  if (!rotated) {
    await UserSession.updateOne({ _id: session._id }, { isActive: false });
    throw new ServiceError('Session terminated. Please sign in again.', 401, 'SESSION_TERMINATED');
  }

  return {
    token,
    refreshToken: nextRefreshToken
  };
};

const logout = async ({ refreshToken, accessToken }) => {
  const sids = [];

  const readSid = (token, expectedType) => {
    if (!token) return;
    try {
      const decoded = verifyToken(token, { ignoreExpiration: true });
      if (decoded.typ === expectedType && decoded.sid) sids.push(decoded.sid);
    } catch {
      // Ignore tokens that cannot be verified.
    }
  };

  readSid(refreshToken, 'refresh');
  readSid(accessToken, 'access');

  if (sids.length) {
    await UserSession.updateMany({ _id: { $in: sids } }, { isActive: false });
  }
};

const getMe = async (userId) => {
  const user = await User.findById(userId);
  let doctorProfile = null;
  if (user.role === 'partner') {
    doctorProfile = await syncPartnerAvatar(user);
  }

  return { user, doctor: doctorProfile };
};

module.exports = { register, login, refresh, logout, getMe };
