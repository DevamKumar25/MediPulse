const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const MedicalFile = require('../models/MedicalFile');
const Vital = require('../models/Vital');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Get patients list for doctor
// @route   GET /api/patients
// @access  Private (Partner)
exports.getDoctorPatients = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const doctor = await Doctor.findOne({ user: req.user._id });

  // Find all distinct users who have had appointments with this doctor, or all registered patients
  const appointments = await Appointment.find(doctor ? { doctor: doctor._id } : {}).sort({ date: -1 });

  const patientMap = new Map();

  for (const apt of appointments) {
    const userId = apt.user.toString();
    if (!patientMap.has(userId)) {
      patientMap.set(userId, {
        userId,
        patientName: apt.patientName,
        mrn: apt.patientMRN,
        lastVisit: `${apt.date} ${apt.time}`,
        totalVisits: 1,
        lastAppointmentType: apt.type
      });
    } else {
      const existing = patientMap.get(userId);
      existing.totalVisits += 1;
    }
  }

  // Also include any users directly if list is small
  const users = await User.find({ role: 'user' }).select('name email phone mrn city avatar gender dob');

  users.forEach(u => {
    const id = u._id.toString();
    if (!patientMap.has(id)) {
      patientMap.set(id, {
        userId: id,
        patientName: u.name,
        mrn: u.mrn || '#MRN-101',
        lastVisit: 'Recent',
        totalVisits: 0,
        lastAppointmentType: 'OPD'
      });
    }
    const item = patientMap.get(id);
    item.email = u.email;
    item.phone = u.phone;
    item.city = u.city;
    item.avatar = u.avatar;
    item.gender = u.gender;
  });

  let patients = Array.from(patientMap.values());

  if (search) {
    const regex = new RegExp(search, 'i');
    patients = patients.filter(p =>
      p.patientName?.match(regex) ||
      p.mrn?.match(regex) ||
      p.phone?.match(regex)
    );
  }

  return successResponse(res, patients);
});

// @desc    Get detailed patient history
// @route   GET /api/patients/:id
// @access  Private (Partner)
exports.getPatientDetail = asyncHandler(async (req, res) => {
  const patient = await User.findById(req.params.id);
  if (!patient) {
    return errorResponse(res, 'Patient not found', 404);
  }

  const appointments = await Appointment.find({ user: patient._id }).sort({ date: -1 });
  const prescriptions = await Prescription.find({ patient: patient._id }).sort({ createdAt: -1 });
  const files = await MedicalFile.find({ user: patient._id }).sort({ recordDate: -1 });
  const vitals = await Vital.find({ user: patient._id }).sort({ recordedAt: -1 });

  return successResponse(res, {
    patient,
    appointments,
    prescriptions,
    files,
    vitals
  });
});
