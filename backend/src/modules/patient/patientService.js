const User = require('../../models/User');
const Doctor = require('../../models/Doctor');
const Appointment = require('../../models/Appointment');
const Prescription = require('../../models/Prescription');
const MedicalFile = require('../../models/MedicalFile');
const Vital = require('../../models/Vital');
const ServiceError = require('../../utils/serviceError');

const getDoctorPatients = async (userId, { search } = {}) => {
  const doctor = await Doctor.findOne({ user: userId });

  const appointments = await Appointment.find(doctor ? { doctor: doctor._id } : {}).sort({ date: -1 });

  const patientMap = new Map();

  for (const apt of appointments) {
    const aptUserId = apt.user.toString();
    if (!patientMap.has(aptUserId)) {
      patientMap.set(aptUserId, {
        userId: aptUserId,
        patientName: apt.patientName,
        mrn: apt.patientMRN,
        lastVisit: `${apt.date} ${apt.time}`,
        totalVisits: 1,
        lastAppointmentType: apt.type
      });
    } else {
      const existing = patientMap.get(aptUserId);
      existing.totalVisits += 1;
    }
  }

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

  return patients;
};

const getPatientDetail = async (id) => {
  const patient = await User.findById(id);
  if (!patient) {
    throw new ServiceError('Patient not found', 404);
  }

  const appointments = await Appointment.find({ user: patient._id }).sort({ date: -1 });
  const prescriptions = await Prescription.find({ patient: patient._id }).sort({ createdAt: -1 });
  const files = await MedicalFile.find({ user: patient._id }).sort({ recordDate: -1 });
  const vitals = await Vital.find({ user: patient._id }).sort({ recordedAt: -1 });

  return {
    patient,
    appointments,
    prescriptions,
    files,
    vitals
  };
};

module.exports = {
  getDoctorPatients,
  getPatientDetail
};
