const Doctor = require('../../models/Doctor');
const User = require('../../models/User');
const Appointment = require('../../models/Appointment');
const ServiceError = require('../../utils/serviceError');

const getDoctors = async ({ search, speciality, page = 1, limit = 20 }) => {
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

  return {
    doctors: paginatedDoctors,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit))
    }
  };
};

const getDoctorById = async (id) => {
  const doctor = await Doctor.findById(id).populate('user', 'name email phone avatar city');
  if (!doctor) {
    throw new ServiceError('Doctor not found', 404);
  }
  return doctor;
};

const getMyDoctorProfile = async (userId) => {
  let doctor = await Doctor.findOne({ user: userId }).populate('user', 'name email phone avatar city');
  if (!doctor) {
    doctor = await Doctor.create({
      user: userId,
      speciality: 'General Physician',
      qualification: 'MBBS, MD',
      experienceYears: 8
    });
    doctor = await Doctor.findById(doctor._id).populate('user', 'name email phone avatar city');
  }
  return doctor;
};

const updateMyDoctorProfile = async (userId, body) => {
  const allowed = ['speciality', 'qualification', 'experienceYears', 'bio', 'photo', 'slots'];
  const updateData = {};

  allowed.forEach(field => {
    if (body[field] !== undefined) {
      updateData[field] = body[field];
    }
  });

  let updatedUser = null;
  if (updateData.photo !== undefined) {
    updatedUser = await User.findByIdAndUpdate(
      userId,
      { avatar: updateData.photo },
      { new: true }
    );
  }

  const doctor = await Doctor.findOneAndUpdate(
    { user: userId },
    { $set: updateData },
    { new: true, runValidators: true }
  ).populate('user', 'name email phone avatar city');

  return { doctor, user: updatedUser || doctor.user };
};

const updateFees = async (userId, { opd, video, emergency }) => {
  const doctor = await Doctor.findOne({ user: userId });
  if (!doctor) {
    throw new ServiceError('Doctor profile not found', 404);
  }

  if (opd !== undefined) doctor.fees.opd = Number(opd);
  if (video !== undefined) doctor.fees.video = Number(video);
  if (emergency !== undefined) doctor.fees.emergency = Number(emergency);

  await doctor.save();
  return doctor.fees;
};

const updateToggles = async (userId, { opd, video, emergency }) => {
  const doctor = await Doctor.findOne({ user: userId });
  if (!doctor) {
    throw new ServiceError('Doctor profile not found', 404);
  }

  if (opd !== undefined) doctor.enabled.opd = Boolean(opd);
  if (video !== undefined) doctor.enabled.video = Boolean(video);
  if (emergency !== undefined) doctor.enabled.emergency = Boolean(emergency);

  await doctor.save();
  return doctor.enabled;
};

const getMyDoctorStats = async (userId) => {
  const doctor = await Doctor.findOne({ user: userId });
  if (!doctor) {
    throw new ServiceError('Doctor profile not found', 404);
  }

  const todayStr = new Date().toISOString().split('T')[0];

  const total = await Appointment.countDocuments({ doctor: doctor._id });
  const today = await Appointment.countDocuments({ doctor: doctor._id, date: todayStr });
  const pending = await Appointment.countDocuments({ doctor: doctor._id, status: 'pending' });
  const confirmed = await Appointment.countDocuments({ doctor: doctor._id, status: 'confirmed' });
  const cancelled = await Appointment.countDocuments({ doctor: doctor._id, status: 'cancelled' });
  const rejected = await Appointment.countDocuments({ doctor: doctor._id, status: 'rejected' });
  const completed = await Appointment.countDocuments({ doctor: doctor._id, status: 'completed' });

  return {
    total,
    today,
    pending,
    confirmed,
    cancelled,
    rejected,
    completed
  };
};

module.exports = {
  getDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  updateFees,
  updateToggles,
  getMyDoctorStats
};
