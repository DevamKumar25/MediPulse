const mongoose = require('mongoose');
require('dotenv').config();

const User = require('../models/User');
const Doctor = require('../models/Doctor');
const FamilyMember = require('../models/FamilyMember');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const LabTest = require('../models/LabTest');
const LabBooking = require('../models/LabBooking');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Vital = require('../models/Vital');
const MedicalFile = require('../models/MedicalFile');
const Notification = require('../models/Notification');
const Coupon = require('../models/Coupon');
const CouponRedemption = require('../models/CouponRedemption');
const Faq = require('../models/Faq');
const MedicineMaster = require('../models/MedicineMaster');

const seedData = async (isCli = false) => {
  if (isCli) {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/nirogcare';
    console.log(`[Seed] Connecting to MongoDB: ${uri.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')}`);

    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    } catch (err) {
      console.warn(`[Seed] Direct connection failed: ${err.message}. Trying embedded mongo fallback for offline seeding...`);
      try {
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create({ instance: { dbName: 'nirogcare' } });
        await mongoose.connect(mongod.getUri());
        console.log(`[Seed] Connected to embedded MongoDB for testing!`);
      } catch {
        console.error(`[Seed] Could not connect to any MongoDB instance. Ensure MongoDB is running.`);
        process.exit(1);
      }
    }
  }

  console.log('[Seed] Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Doctor.deleteMany({}),
    FamilyMember.deleteMany({}),
    Appointment.deleteMany({}),
    Prescription.deleteMany({}),
    LabTest.deleteMany({}),
    LabBooking.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({}),
    Vital.deleteMany({}),
    MedicalFile.deleteMany({}),
    Notification.deleteMany({}),
    Coupon.deleteMany({}),
    CouponRedemption.deleteMany({}),
    Faq.deleteMany({}),
    MedicineMaster.deleteMany({})
  ]);
  console.log('[Seed] Database cleared successfully.');

  // 1. Create Demo Users
  console.log('[Seed] Creating Users...');
  const userPassword = 'Clinic#482916';
  const doctorPassword = 'Pulse#847291';

  // Demo User (Patient)
  const demoUser = await User.create({
    name: 'Rahul Verma',
    email: 'user@nirogcare.com',
    password: userPassword,
    role: 'user',
    phone: '+91 93112 91653',
    dob: '1992-08-14',
    gender: 'Male',
    bloodGroup: 'B+',
    city: 'New Delhi',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
    mrn: '#MRN-101',
    isMember: true,
    memberSince: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    language: 'en'
  });

  // Demo Doctor
  const demoDoctorUser = await User.create({
    name: 'Tanu Sharma',
    email: 'doctor@nirogcare.com',
    password: doctorPassword,
    role: 'partner',
    phone: '+91 98111 22334',
    city: 'New Delhi',
    avatar: 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=300&q=80'
  });

  const demoDoctor = await Doctor.create({
    user: demoDoctorUser._id,
    speciality: 'General Physician',
    qualification: 'MBBS, MD (Internal Medicine)',
    experienceYears: 8,
    rating: 4.9,
    reviewCount: 142,
    bio: 'Senior General Physician specializing in preventive medicine, lifestyle disorders, hypertension, diabetes management, and comprehensive family health.',
    photo: 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=300&q=80',
    fees: { opd: 200, video: 300, emergency: 500 },
    enabled: { opd: true, video: true, emergency: true },
    slots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM', '05:00 PM']
  });

  // 8 More Doctors
  const moreDoctorsData = [
    {
      name: 'Mradulika Sharma',
      email: 'mradulika@nirogcare.com',
      speciality: 'Gynecologist',
      qualification: 'MBBS, MS (Obstetrics & Gynecology)',
      experienceYears: 12,
      rating: 4.9,
      reviewCount: 210,
      photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80',
      fees: { opd: 250, video: 350, emergency: 600 },
      enabled: { opd: true, video: true, emergency: true }
    },
    {
      name: 'Rajesh K. Mehta',
      email: 'rajesh.mehta@nirogcare.com',
      speciality: 'Cardiologist',
      qualification: 'MBBS, MD, DM (Cardiology)',
      experienceYears: 16,
      rating: 4.9,
      reviewCount: 380,
      photo: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80',
      fees: { opd: 500, video: 600, emergency: 1000 },
      enabled: { opd: true, video: true, emergency: true }
    },
    {
      name: 'Pooja Aggarwal',
      email: 'pooja.dentist@nirogcare.com',
      speciality: 'Dentist',
      qualification: 'BDS, MDS (Orthodontics)',
      experienceYears: 9,
      rating: 4.8,
      reviewCount: 165,
      photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      fees: { opd: 200, video: 250, emergency: 400 },
      enabled: { opd: true, video: false, emergency: true }
    },
    {
      name: 'Amitabh Sen',
      email: 'amitabh.sen@nirogcare.com',
      speciality: 'Pediatrician',
      qualification: 'MBBS, MD (Pediatrics), DCH',
      experienceYears: 14,
      rating: 4.9,
      reviewCount: 290,
      photo: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80',
      fees: { opd: 300, video: 400, emergency: 700 },
      enabled: { opd: true, video: true, emergency: true }
    },
    {
      name: 'Vivek Singhal',
      email: 'vivek.ortho@nirogcare.com',
      speciality: 'Orthopedic',
      qualification: 'MBBS, MS (Orthopedics)',
      experienceYears: 11,
      rating: 4.7,
      reviewCount: 140,
      photo: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80',
      fees: { opd: 350, video: 450, emergency: 800 },
      enabled: { opd: true, video: true, emergency: false }
    },
    {
      name: 'Neha Kapoor',
      email: 'neha.derma@nirogcare.com',
      speciality: 'Dermatologist',
      qualification: 'MBBS, DVD, MD (Dermatology)',
      experienceYears: 7,
      rating: 4.8,
      reviewCount: 195,
      photo: 'https://images.unsplash.com/photo-1594824813627-2c55bdfcfc6b?auto=format&fit=crop&w=300&q=80',
      fees: { opd: 300, video: 350, emergency: 500 },
      enabled: { opd: true, video: true, emergency: true }
    },
    {
      name: 'Arunav Roy',
      email: 'arunav.roy@nirogcare.com',
      speciality: 'General Physician',
      qualification: 'MBBS, DNB (Family Medicine)',
      experienceYears: 10,
      rating: 4.7,
      reviewCount: 115,
      photo: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=300&q=80',
      fees: { opd: 200, video: 250, emergency: 450 },
      enabled: { opd: true, video: true, emergency: true }
    },
    {
      name: 'Shweta Trivedi',
      email: 'shweta.ent@nirogcare.com',
      speciality: 'ENT Specialist',
      qualification: 'MBBS, MS (ENT)',
      experienceYears: 8,
      rating: 4.8,
      reviewCount: 130,
      photo: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80',
      fees: { opd: 250, video: 300, emergency: 500 },
      enabled: { opd: true, video: true, emergency: true }
    }
  ];

  const createdDoctors = [demoDoctor];
  for (const d of moreDoctorsData) {
    const userDoc = await User.create({
      name: d.name,
      email: d.email,
      password: doctorPassword,
      role: 'partner',
      phone: '+91 98' + Math.floor(10000000 + Math.random() * 90000000),
      city: 'New Delhi',
      avatar: d.photo
    });

    const doc = await Doctor.create({
      user: userDoc._id,
      speciality: d.speciality,
      qualification: d.qualification,
      experienceYears: d.experienceYears,
      rating: d.rating,
      reviewCount: d.reviewCount,
      bio: `Experienced specialist in ${d.speciality} with over ${d.experienceYears} years of clinical expertise.`,
      photo: d.photo,
      fees: d.fees,
      enabled: d.enabled,
      slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM']
    });
    createdDoctors.push(doc);
  }

  // 6 Additional Patients
  console.log('[Seed] Creating Patients with MRNs...');
  const patientUsersData = [
    { name: 'Sunita Verma', email: 'sunita.v@example.com', phone: '+91 98101 44556', gender: 'Female', dob: '1965-04-12', mrn: '#MRN-102', city: 'New Delhi' },
    { name: 'Aakash Gupta', email: 'aakash.g@example.com', phone: '+91 98202 33445', gender: 'Male', dob: '1988-11-23', mrn: '#MRN-103', city: 'Noida' },
    { name: 'Priyanka Sharma', email: 'priyanka.s@example.com', phone: '+91 98303 22334', gender: 'Female', dob: '1996-03-05', mrn: '#MRN-104', city: 'Gurugram' },
    { name: 'Rohan Mehra', email: 'rohan.m@example.com', phone: '+91 98404 11223', gender: 'Male', dob: '2001-09-18', mrn: '#MRN-105', city: 'Faridabad' },
    { name: 'Kavita Joshi', email: 'kavita.j@example.com', phone: '+91 98505 66778', gender: 'Female', dob: '1978-01-30', mrn: '#MRN-106', city: 'New Delhi' },
    { name: 'Devendra Pandey', email: 'devendra.p@example.com', phone: '+91 98606 77889', gender: 'Male', dob: '1959-07-19', mrn: '#MRN-107', city: 'Ghaziabad' }
  ];

  const createdPatients = [demoUser];
  for (const p of patientUsersData) {
    const pUser = await User.create({
      name: p.name,
      email: p.email,
      password: userPassword,
      role: 'user',
      phone: p.phone,
      gender: p.gender,
      dob: p.dob,
      mrn: p.mrn,
      city: p.city,
      bloodGroup: 'O+',
      avatar: `https://images.unsplash.com/photo-${p.gender === 'Female' ? '1544005313-94ddf0286df2' : '1507003211169-0a1dd7228f2d'}?auto=format&fit=crop&w=300&q=80`
    });
    createdPatients.push(pUser);
  }

  // Family Members for demo user
  console.log('[Seed] Creating Family Members...');
  await FamilyMember.create({
    user: demoUser._id,
    name: 'Sunita Verma',
    relation: 'Mother',
    age: 59,
    gender: 'Female',
    phone: '+91 98101 44556'
  });

  await FamilyMember.create({
    user: demoUser._id,
    name: 'Ramesh Verma',
    relation: 'Father',
    age: 63,
    gender: 'Male',
    phone: '+91 98101 88990'
  });

  await FamilyMember.create({
    user: demoUser._id,
    name: 'Ananya Verma',
    relation: 'Spouse',
    age: 31,
    gender: 'Female',
    phone: '+91 98102 33445'
  });

      // 15+ Appointments across all statuses including 30 Mar 2026
      console.log('[Seed] Creating Appointments...');
      const appointmentConfigs = [
        {
          appointmentNo: '#1001',
          user: demoUser,
          doctor: demoDoctor,
          patientName: 'Rahul Verma',
          patientMRN: '#MRN-101',
          type: 'OPD',
          date: '2026-03-30',
          time: '10:00 AM',
          status: 'pending',
          reason: 'Routine seasonal checkup and blood pressure monitoring',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1002',
          user: demoUser,
          doctor: demoDoctor,
          patientName: 'Sunita Verma',
          patientMRN: '#MRN-101',
          type: 'Video',
          date: '2026-03-30',
          time: '11:30 AM',
          status: 'confirmed',
          reason: 'Follow-up on joint stiffness and thyroid medication review',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1003',
          user: createdPatients[1],
          doctor: demoDoctor,
          patientName: 'Sunita Verma',
          patientMRN: '#MRN-102',
          type: 'OPD',
          date: '2026-03-30',
          time: '02:00 PM',
          status: 'confirmed',
          reason: 'Chronic acidity and persistent mild fever',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1004',
          user: createdPatients[2],
          doctor: demoDoctor,
          patientName: 'Aakash Gupta',
          patientMRN: '#MRN-103',
          type: 'Emergency',
          date: '2026-03-30',
          time: '04:00 PM',
          status: 'pending',
          reason: 'Acute stomach ache and vomiting since morning',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1005',
          user: demoUser,
          doctor: createdDoctors[1], // Dr. Mradulika Sharma
          patientName: 'Ananya Verma',
          patientMRN: '#MRN-101',
          type: 'OPD',
          date: '2026-03-25',
          time: '11:00 AM',
          status: 'completed',
          reason: 'Annual gynecological wellness consultation',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1006',
          user: createdPatients[3],
          doctor: demoDoctor,
          patientName: 'Priyanka Sharma',
          patientMRN: '#MRN-104',
          type: 'Video',
          date: '2026-03-28',
          time: '03:00 PM',
          status: 'cancelled',
          reason: 'Travel conflicts - requested cancellation',
          cancellation: { requested: true, reason: 'Out of town on short notice', status: 'approved' },
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1007',
          user: createdPatients[4],
          doctor: demoDoctor,
          patientName: 'Rohan Mehra',
          patientMRN: '#MRN-105',
          type: 'OPD',
          date: '2026-03-27',
          time: '10:30 AM',
          status: 'rejected',
          reason: 'Doctor unavailable during emergency surgery slot',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1008',
          user: demoUser,
          doctor: createdDoctors[2], // Dr. Rajesh Mehta Cardiologist
          patientName: 'Ramesh Verma',
          patientMRN: '#MRN-101',
          type: 'OPD',
          date: '2026-03-15',
          time: '09:30 AM',
          status: 'completed',
          reason: 'Cardiac risk profiling and ECG evaluation',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1009',
          user: createdPatients[5],
          doctor: demoDoctor,
          patientName: 'Kavita Joshi',
          patientMRN: '#MRN-106',
          type: 'Video',
          date: '2026-03-29',
          time: '12:00 PM',
          status: 'confirmed',
          reason: 'Migraine and frequent headaches checkup',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1010',
          user: createdPatients[6],
          doctor: demoDoctor,
          patientName: 'Devendra Pandey',
          patientMRN: '#MRN-107',
          type: 'OPD',
          date: '2026-03-10',
          time: '04:30 PM',
          status: 'completed',
          reason: 'Type 2 Diabetes HbA1c review and insulin dosage adjustment',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1011',
          user: demoUser,
          doctor: demoDoctor,
          patientName: 'Rahul Verma',
          patientMRN: '#MRN-101',
          type: 'OPD',
          date: '2026-02-14',
          time: '11:00 AM',
          status: 'completed',
          reason: 'Upper respiratory tract infection & cough',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1012',
          user: createdPatients[1],
          doctor: demoDoctor,
          patientName: 'Sunita Verma',
          patientMRN: '#MRN-102',
          type: 'Video',
          date: '2026-03-31',
          time: '10:00 AM',
          status: 'pending',
          reason: 'Follow-up on laboratory liver profile reports',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1013',
          user: createdPatients[2],
          doctor: demoDoctor,
          patientName: 'Aakash Gupta',
          patientMRN: '#MRN-103',
          type: 'OPD',
          date: '2026-04-02',
          time: '03:30 PM',
          status: 'confirmed',
          reason: 'Allergic rhinitis and seasonal asthma',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1014',
          user: createdPatients[3],
          doctor: demoDoctor,
          patientName: 'Priyanka Sharma',
          patientMRN: '#MRN-104',
          type: 'OPD',
          date: '2026-04-03',
          time: '02:30 PM',
          status: 'pending',
          reason: 'General body ache and low vitamin D levels',
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1015',
          user: createdPatients[5],
          doctor: demoDoctor,
          patientName: 'Kavita Joshi',
          patientMRN: '#MRN-106',
          type: 'OPD',
          date: '2026-03-30',
          time: '05:00 PM',
          status: 'pending',
          reason: 'Cancellation requested due to urgent office meeting',
          cancellation: { requested: true, reason: 'Urgent office travel', status: 'pending' },
          invStatus: 'Paid'
        },
        {
          appointmentNo: '#1016',
          user: createdPatients[4],
          doctor: createdDoctors[3], // Dentist
          patientName: 'Rohan Mehra',
          patientMRN: '#MRN-105',
          type: 'OPD',
          date: '2026-03-24',
          time: '11:00 AM',
          status: 'completed',
          reason: 'Dental scaling and cavity filling',
          invStatus: 'Paid'
        }
      ];

      const createdAppointments = [];
      for(const cfg of appointmentConfigs) {
        const fee = cfg.doctor.fees ? cfg.doctor.fees[cfg.type.toLowerCase()] || 200 : 200;
        const apt = await Appointment.create({
          appointmentNo: cfg.appointmentNo,
          user: cfg.user._id,
          doctor: cfg.doctor._id,
          patientName: cfg.patientName,
          patientMRN: cfg.patientMRN,
          type: cfg.type,
          date: cfg.date,
          time: cfg.time,
          status: cfg.status,
          reason: cfg.reason,
          invoice: {
            no: 'INV-' + (10000 + Math.floor(Math.random() * 89999)),
            amount: fee,
            status: cfg.invStatus || 'Paid',
            date: new Date(cfg.date)
          },
          cancellationRequest: cfg.cancellation ? {
            requested: cfg.cancellation.requested,
            reason: cfg.cancellation.reason,
            status: cfg.cancellation.status,
            requestedAt: new Date()
          } : undefined
        });
        createdAppointments.push(apt);
      }

  // 10 Medicines Master List
  console.log('[Seed] Creating Medicines Master...');
      const medicinesMasterData = [
        { name: 'Paracetamol 650mg (Dolo)', genericName: 'Paracetamol', category: 'Antipyretic', defaultDosage: '1-0-1', manufacturer: 'Micro Labs Ltd' },
        { name: 'Amoxicillin & Potassium Clavulanate 625mg (Augmentin)', genericName: 'Amoxicillin + Clavulanic Acid', category: 'Antibiotic', defaultDosage: '1-0-1', manufacturer: 'GSK' },
        { name: 'Pantoprazole 40mg (Pan-40)', genericName: 'Pantoprazole', category: 'Antacid', defaultDosage: '1-0-0', manufacturer: 'Alkem Laboratories' },
        { name: 'Metformin 500mg (Glycomet)', genericName: 'Metformin Hydrochloride', category: 'Anti-Diabetic', defaultDosage: '1-0-1', manufacturer: 'USV Ltd' },
        { name: 'Atorvastatin 10mg (Atorva)', genericName: 'Atorvastatin Calcium', category: 'Lipid-Lowering', defaultDosage: '0-0-1', manufacturer: 'Zydus Cadila' },
        { name: 'Telmisartan 40mg (Telma)', genericName: 'Telmisartan', category: 'Antihypertensive', defaultDosage: '1-0-0', manufacturer: 'Glenmark Pharmaceuticals' },
        { name: 'Cetirizine 10mg (Cetzine)', genericName: 'Cetirizine Hydrochloride', category: 'Antihistamine', defaultDosage: '0-0-1', manufacturer: 'Dr. Reddy\'s' },
        { name: 'Azithromycin 500mg (Azee)', genericName: 'Azithromycin', category: 'Antibiotic', defaultDosage: '1-0-0', manufacturer: 'Cipla Ltd' },
        { name: 'Montelukast + Levocetirizine (Montair-LC)', genericName: 'Montelukast + Levocetirizine', category: 'Respiratory', defaultDosage: '0-0-1', manufacturer: 'Cipla Ltd' },
        { name: 'Vitamin D3 60,000 IU (Calcirol)', genericName: 'Cholecalciferol', category: 'Supplements', defaultDosage: 'Once Weekly', manufacturer: 'Cadila Pharma' }
      ];
      await MedicineMaster.insertMany(medicinesMasterData);

      // Prescriptions
      console.log('[Seed] Creating Prescriptions...');
      await Prescription.create({
        appointment: createdAppointments[10]._id, // Appointment #1011
        doctor: demoDoctor._id,
        patient: demoUser._id,
        patientName: 'Rahul Verma',
        patientMRN: '#MRN-101',
        diagnosis: 'Acute Upper Respiratory Tract Infection & Mild Bronchitis',
        medicines: [
          { name: 'Azithromycin 500mg (Azee)', dosage: '1-0-0', timing: 'Before Food', days: 5 },
          { name: 'Paracetamol 650mg (Dolo)', dosage: '1-0-1', timing: 'After Food', days: 3 },
          { name: 'Montelukast + Levocetirizine (Montair-LC)', dosage: '0-0-1', timing: 'After Food', days: 7 }
        ],
        notes: 'Drink plenty of warm fluids, steam inhalation twice a day. Return for follow up if fever persists beyond 3 days.',
        status: 'sent'
      });

      await Prescription.create({
        appointment: createdAppointments[4]._id, // Appointment #1005
        doctor: createdDoctors[1]._id,
        patient: demoUser._id,
        patientName: 'Ananya Verma',
        patientMRN: '#MRN-101',
        diagnosis: 'Routine Well-Woman Preventive Screening',
        medicines: [
          { name: 'Vitamin D3 60,000 IU (Calcirol)', dosage: 'Once Weekly', timing: 'After Food', days: 30 },
          { name: 'Ferrous Ascorbate + Folic Acid', dosage: '0-1-0', timing: 'After Food', days: 30 }
        ],
        notes: 'Maintain balanced green leafy vegetable intake. 30 minutes brisk walking daily.',
        status: 'sent'
      });

      // Lab Tests: 4 popular with exact prices + 8 more + packages
      console.log('[Seed] Creating Lab Tests...');
      const labTestsData = [
        // 4 Popular specified in prompt
        {
          name: 'Full Body Checkup',
          price: 1999,
          mrp: 3999,
          category: 'Full Body',
          isPopular: true,
          description: 'Comprehensive 85+ parameters health screening including CBC, Liver, Kidney, Lipid, Sugar, Thyroid, and Urine.',
          parametersCount: 85,
          sampleType: 'Blood & Urine Sample',
          fastingRequired: true,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Thyroid Profile (Total T3, T4, TSH)',
          price: 650,
          mrp: 1100,
          category: 'Thyroid',
          isPopular: true,
          description: 'Evaluates thyroid gland function, helping diagnose hyperthyroidism, hypothyroidism, and endocrine balance.',
          parametersCount: 3,
          sampleType: 'Blood Sample',
          fastingRequired: true,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Diabetes Profile (Fasting Sugar + HbA1c)',
          price: 750,
          mrp: 1400,
          category: 'Diabetes',
          isPopular: true,
          description: 'Gold standard 3-month average blood glucose and current fasting plasma glucose evaluation.',
          parametersCount: 4,
          sampleType: 'Blood Sample',
          fastingRequired: true,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Lipid Profile (Cholesterol & Triglycerides)',
          price: 800,
          mrp: 1500,
          category: 'Cardiac',
          isPopular: true,
          description: 'Measures Total Cholesterol, HDL, LDL, VLDL, and Triglycerides to assess cardiovascular heart disease risk.',
          parametersCount: 8,
          sampleType: 'Blood Sample',
          fastingRequired: true,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=400&q=80'
        },
        // 8 More Lab Tests + Packages
        {
          name: 'Complete Blood Count (CBC) with ESR',
          price: 350,
          mrp: 600,
          category: 'Pathology',
          isPopular: false,
          description: 'Detects infections, anemia, platelet disorders, and overall immune health.',
          parametersCount: 24,
          sampleType: 'Blood Sample',
          fastingRequired: false,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Liver Function Test (LFT)',
          price: 700,
          mrp: 1200,
          category: 'Profiles',
          isPopular: false,
          description: 'Assesses SGOT, SGPT, Bilirubin, Alkaline Phosphatase, and Albumin for hepatic health.',
          parametersCount: 11,
          sampleType: 'Blood Sample',
          fastingRequired: false,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Kidney Function Test (KFT / RFT)',
          price: 650,
          mrp: 1150,
          category: 'Profiles',
          isPopular: false,
          description: 'Measures Serum Creatinine, Blood Urea Nitrogen, Uric Acid, and Electrolytes.',
          parametersCount: 9,
          sampleType: 'Blood Sample',
          fastingRequired: false,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Vitamin D (25-OH) & Vitamin B12 Duo',
          price: 1200,
          mrp: 2200,
          category: 'Packages',
          isPopular: false,
          description: 'Essential micronutrient screen for bone strength, nerve functioning, and combating fatigue.',
          parametersCount: 2,
          sampleType: 'Blood Sample',
          fastingRequired: false,
          reportTime: '24 Hours',
          image: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Senior Citizen Comprehensive Health Package',
          price: 2499,
          mrp: 4800,
          category: 'Packages',
          isPopular: false,
          description: 'Specialized 92-test panel tailored for adults 50+ including cardiac risk markers and arthritis screen.',
          parametersCount: 92,
          sampleType: 'Blood & Urine Sample',
          fastingRequired: true,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Women Wellness Hormone & Health Panel',
          price: 2199,
          mrp: 4200,
          category: 'Packages',
          isPopular: false,
          description: 'Hormone, iron deficiency, thyroid, and calcium screening designed for women of all ages.',
          parametersCount: 68,
          sampleType: 'Blood Sample',
          fastingRequired: true,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Urine Routine & Microscopic Examination',
          price: 200,
          mrp: 350,
          category: 'Pathology',
          isPopular: false,
          description: 'Screens for urinary tract infections, kidney ailments, and diabetes excretion markers.',
          parametersCount: 18,
          sampleType: 'Urine Sample',
          fastingRequired: false,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=400&q=80'
        },
        {
          name: 'Iron Deficiency Profile',
          price: 600,
          mrp: 1000,
          category: 'Profiles',
          isPopular: false,
          description: 'Evaluates Serum Iron, Ferritin, and Total Iron Binding Capacity (TIBC).',
          parametersCount: 4,
          sampleType: 'Blood Sample',
          fastingRequired: false,
          reportTime: 'Same Day Report',
          image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80'
        }
      ];
      const createdLabTests = await LabTest.insertMany(labTestsData);

      // Lab Booking for Demo User
      await LabBooking.create({
        bookingNo: 'LAB-1001',
        user: demoUser._id,
        tests: [createdLabTests[0]._id],
        collectionType: 'home',
        date: '2026-03-30',
        slot: '07:30 AM - 08:30 AM',
        address: { street: 'B-42, Defence Colony', city: 'New Delhi', pincode: '110024' },
        status: 'confirmed',
        patientName: 'Rahul Verma',
        totalAmount: 1999
      });

      // 30+ Products across 4 categories with branded vs generic pairs and ~18% discounts
      console.log('[Seed] Creating 30+ Products...');
      const productsData = [
        // --- Health Supplements ---
        {
          name: 'Optimum Nutrition Gold Standard 100% Whey (Double Rich Chocolate 2 lbs)',
          brand: 'Optimum Nutrition',
          generic: { name: 'Raw Whey Protein Isolate 90% Unflavored', price: 1850 },
          price: 3299,
          mrp: 4023,
          discountPercent: 18,
          category: 'Health Supplements',
          image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=400&q=80',
          salt: 'Whey Protein Isolate & Peptides',
          description: 'World\'s #1 whey protein with 24g protein and 5.5g naturally occurring BCAAs per serving.'
        },
        {
          name: 'HealthKart HK Vitals Multivitamin with Zinc & Vitamin C (60 Tablets)',
          brand: 'HealthKart',
          generic: { name: 'Generic Daily Multivitamin Minerals (Zinc + Vit C)', price: 210 },
          price: 399,
          mrp: 487,
          discountPercent: 18,
          category: 'Health Supplements',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Multivitamins, Minerals, Ginseng Extract',
          description: 'Daily nutritional support with essential micronutrients for energy, stamina, and immune support.'
        },
        {
          name: 'Carbamide Forte Omega 3 Fish Oil 1000mg Triple Strength (60 Softgels)',
          brand: 'Carbamide Forte',
          generic: { name: 'Generic Pure Salmon Fish Oil 1000mg', price: 320 },
          price: 549,
          mrp: 670,
          discountPercent: 18,
          category: 'Health Supplements',
          image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=400&q=80',
          salt: 'Omega-3 Fatty Acids (EPA 360mg + DHA 240mg)',
          description: 'Ultra-pure mercury-free fish oil softgels promoting heart, joint, and brain health.'
        },
        {
          name: 'Fast&Up Charge Natural Vitamin C 1000mg Effervescent (Orange 20 Tabs)',
          brand: 'Fast&Up',
          generic: { name: 'Amla Extract Vitamin C 500mg Effervescent', price: 190 },
          price: 319,
          mrp: 389,
          discountPercent: 18,
          category: 'Health Supplements',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Amla Extract + Zinc',
          description: 'Tasty effervescent daily drink providing natural antioxidants to strengthen your daily defense.'
        },
        {
          name: 'Shelcal 500 Calcium & Vitamin D3 (15 Tablets)',
          brand: 'Torrent Pharma',
          generic: { name: 'Calcium Carbonate 500mg + Cholecalciferol 250 IU', price: 65 },
          price: 119,
          mrp: 145,
          discountPercent: 18,
          category: 'Health Supplements',
          image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=400&q=80',
          salt: 'Calcium 500mg + Vitamin D3',
          description: 'Builds and maintains strong bones, teeth, and prevents bone density loss.'
        },
        {
          name: 'Neurobion Forte Tablet (30 Tablets)',
          brand: 'Procter & Gamble Health',
          generic: { name: 'Vitamin B Complex with B12', price: 24 },
          price: 41,
          mrp: 50,
          discountPercent: 18,
          category: 'Health Supplements',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Vitamin B1, B2, B3, B5, B6, B12',
          description: 'Helps relieve nerve damage, tingling, numbness, and boosts energy generation.'
        },

        // --- Personal Care ---
        {
          name: 'Cetaphil Gentle Skin Cleanser (Dry to Sensitive Skin 250ml)',
          brand: 'Cetaphil (Galderma)',
          generic: { name: 'Gentle Hydrating Cleanser with Niacinamide & Panthenol', price: 290 },
          price: 549,
          mrp: 670,
          discountPercent: 18,
          category: 'Personal Care',
          image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80',
          salt: 'Niacinamide, Panthenol, Hydrating Glycerin',
          description: 'Dermatologist recommended soap-free formula that cleanses while keeping skin soft.'
        },
        {
          name: 'Dettol Antiseptic Liquid (1000ml Bottle)',
          brand: 'Dettol',
          generic: { name: 'Chloroxylenol Antiseptic Disinfectant 4.8%', price: 195 },
          price: 349,
          mrp: 426,
          discountPercent: 18,
          category: 'Personal Care',
          image: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=400&q=80',
          salt: 'Chloroxylenol B.P.',
          description: 'Trusted multi-purpose antiseptic liquid protecting families against germs, cuts, and scrapes.'
        },
        {
          name: 'Sebamed Clear Face Cleansing Foam (150ml)',
          brand: 'Sebamed',
          generic: { name: 'Gentle Antibacterial Foaming Face Wash pH 5.5', price: 280 },
          price: 590,
          mrp: 720,
          discountPercent: 18,
          category: 'Personal Care',
          image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80',
          salt: 'Montaline C40, Panthenol',
          description: 'Maintains healthy pH 5.5 balance, combats acne-causing bacteria, and prevents breakouts.'
        },
        {
          name: 'Moiz Cleansing Lotion (200ml)',
          brand: 'Glowderma',
          generic: { name: 'Non-comedogenic Skin Cleansing Lotion', price: 160 },
          price: 295,
          mrp: 360,
          discountPercent: 18,
          category: 'Personal Care',
          image: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=400&q=80',
          salt: 'Cetyl Alcohol + Stearyl Alcohol',
          description: 'Gentle moisturizing cleanser formulated especially for sensitive and irritated skin.'
        },
        {
          name: 'Sensodyne Rapid Relief Toothpaste (80g)',
          brand: 'Sensodyne',
          generic: { name: 'Potassium Nitrate Toothpaste for Sensitivity Relief', price: 95 },
          price: 180,
          mrp: 220,
          discountPercent: 18,
          category: 'Personal Care',
          image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=400&q=80',
          salt: 'Stannous Fluoride / Potassium Nitrate',
          description: 'Clinically proven fast relief from tooth sensitivity within 60 seconds.'
        },
        {
          name: 'Bio-Oil Skincare Oil (125ml)',
          brand: 'Bio-Oil',
          generic: { name: 'PurCellin Oil Botanical Extract Blend', price: 340 },
          price: 615,
          mrp: 750,
          discountPercent: 18,
          category: 'Personal Care',
          image: 'https://images.unsplash.com/photo-1584744982491-665216d95f8b?auto=format&fit=crop&w=400&q=80',
          salt: 'Vitamin A & E, Calendula, Lavender, Rosemary oil',
          description: 'Specialist skincare oil that improves appearance of scars, stretch marks, and uneven skin tone.'
        },

        // --- Ayurvedic Products ---
        {
          name: 'Dabur Chyawanprash with 3X Immunity Action (1kg Jar)',
          brand: 'Dabur',
          generic: { name: 'Ayurvedic Amla Rasayana Chyawanprash 1kg', price: 260 },
          price: 395,
          mrp: 482,
          discountPercent: 18,
          category: 'Ayurvedic Products',
          image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=400&q=80',
          salt: 'Amla, Ashwagandha, Pippali, Dashmoola',
          description: 'Time-tested Ayurvedic formulation with 40+ natural herbs boosting stamina and natural resistance.'
        },
        {
          name: 'Himalaya Ashvagandha Pure Herbs General Wellness (60 Tablets)',
          brand: 'Himalaya Wellness',
          generic: { name: 'Withania Somnifera (Ashwagandha) Extract 250mg', price: 120 },
          price: 213,
          mrp: 260,
          discountPercent: 18,
          category: 'Ayurvedic Products',
          image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80',
          salt: 'Withania somnifera',
          description: 'Rejuvenating herbal adaptogen helping combat stress, anxiety, and fatigue.'
        },
        {
          name: 'Baidyanath Brahmi Ghrita (100g)',
          brand: 'Baidyanath',
          generic: { name: 'Classical Brahmi Herbal Ghee', price: 180 },
          price: 279,
          mrp: 340,
          discountPercent: 18,
          category: 'Ayurvedic Products',
          image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=400&q=80',
          salt: 'Bacopa monnieri, Cow Ghee',
          description: 'Traditional memory enhancer and cognitive support tonic prepared according to classical texts.'
        },
        {
          name: 'Patanjali Pure Cow Ghee (1 Litre Tetrapack)',
          brand: 'Patanjali',
          generic: { name: 'Pure Desi Cow Ghee 1L', price: 540 },
          price: 640,
          mrp: 780,
          discountPercent: 18,
          category: 'Ayurvedic Products',
          image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=400&q=80',
          salt: 'Pure Clarified Butter',
          description: 'Rich in antioxidants, vitamins A, D, E, and healthy fatty acids for nourishment.'
        },
        {
          name: 'Zandu Kesari Jivan Revitalizer (900g)',
          brand: 'Zandu',
          generic: { name: 'Saffron & Pearl Chyawanprash Rasayana', price: 420 },
          price: 680,
          mrp: 830,
          discountPercent: 18,
          category: 'Ayurvedic Products',
          image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80',
          salt: 'Kesar (Saffron), Moti (Pearl), Amla',
          description: 'Fortified with Saffron and Pearl to provide youthfulness, vigor, and joint flexibility.'
        },
        {
          name: 'Himalaya Liv.52 DS Tablets (60 Tablets)',
          brand: 'Himalaya Wellness',
          generic: { name: 'Ayurvedic Hepatoprotective Liver Tonic', price: 110 },
          price: 180,
          mrp: 220,
          discountPercent: 18,
          category: 'Ayurvedic Products',
          image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80',
          salt: 'Himsra, Kasani, Mandur bhasma',
          description: 'Protects liver parenchyma, stimulates cellular regeneration, and restores appetite.'
        },

        // --- Health Devices ---
        {
          name: 'Omron HEM-7120 Fully Automatic Digital Blood Pressure Monitor',
          brand: 'Omron',
          generic: { name: 'Accurate Digital Upper Arm BP Monitor with Cuff', price: 1250 },
          price: 2199,
          mrp: 2682,
          discountPercent: 18,
          category: 'Health Devices',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Intellisense Oscillometric Sensor',
          description: 'Clinically validated accurate blood pressure and pulse rate measurement with one-touch operation.'
        },
        {
          name: 'Accu-Chek Active Blood Glucose Monitor with 10 Strips Free',
          brand: 'Roche Diagnostics',
          generic: { name: 'Digital Glucometer with 25 Test Strips & Lancets', price: 650 },
          price: 1199,
          mrp: 1462,
          discountPercent: 18,
          category: 'Health Devices',
          image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=400&q=80',
          salt: 'Glucose Oxidase Biosensor',
          description: 'Accurate results in 5 seconds with small blood sample requirement (1-2 microlitres).'
        },
        {
          name: 'Dr Trust USA Professional Finger Pulse Oximeter with SpO2 & PR',
          brand: 'Dr Trust',
          generic: { name: 'Fingertip OLED Pulse Oximeter with Perfusion Index', price: 490 },
          price: 999,
          mrp: 1218,
          discountPercent: 18,
          category: 'Health Devices',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Dual Wavelength Infrared Sensor',
          description: 'Quickly measures oxygen saturation in blood along with pulse rate and plethysmograph waveform.'
        },
        {
          name: 'Omron MC-246 Digital Flexible Tip Thermometer',
          brand: 'Omron',
          generic: { name: 'Waterproof Digital Body Thermometer', price: 120 },
          price: 249,
          mrp: 304,
          discountPercent: 18,
          category: 'Health Devices',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'High Accuracy Thermistor',
          description: 'Reliable and fast reading for oral, rectal, and underarm temperature monitoring.'
        },
        {
          name: 'Beurer IH 18 Compressor Nebulizer with Mask & Mouthpiece',
          brand: 'Beurer Germany',
          generic: { name: 'Heavy Duty Piston Compressor Nebulizer Machine', price: 1100 },
          price: 1899,
          mrp: 2315,
          discountPercent: 18,
          category: 'Health Devices',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Compressed Air Atomizer',
          description: 'Provides quick respiratory relief for asthma, bronchitis, and colds in kids and adults.'
        },
        {
          name: 'Dr Trust Elegant Personal Electronic Body Weight Scale',
          brand: 'Dr Trust',
          generic: { name: 'Tempered Glass Digital Bathroom Weighing Scale', price: 680 },
          price: 1199,
          mrp: 1460,
          discountPercent: 18,
          category: 'Health Devices',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'High Precision Strain Gauge Sensors',
          description: 'Step-on technology with blue backlit LCD display measuring weight accurately up to 180kg.'
        },

        // --- Medicines (Generic & Branded) ---
        {
          name: 'Dolo 650 Tablet (15 Tablets Strip)',
          brand: 'Micro Labs',
          generic: { name: 'Generic Paracetamol 650mg Tablets', price: 18 },
          price: 34,
          mrp: 41,
          discountPercent: 18,
          category: 'Medicines',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Paracetamol 650mg',
          description: 'Fast acting fever and body ache relief recommended for viral fever, headaches, and joint pains.'
        },
        {
          name: 'Augmentin 625 Duo Tablet (10 Tablets Strip)',
          brand: 'GSK',
          generic: { name: 'Generic Amoxycillin + Potassium Clavulanate 625mg', price: 95 },
          price: 189,
          mrp: 230,
          discountPercent: 18,
          category: 'Medicines',
          prescriptionRequired: true,
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Amoxicillin 500mg + Clavulanic Acid 125mg',
          description: 'Broad spectrum antibiotic treating bacterial infections of the chest, ear, sinus, and skin.'
        },
        {
          name: 'Pan-40 Tablet (15 Tablets Strip)',
          brand: 'Alkem Laboratories',
          generic: { name: 'Generic Pantoprazole 40mg Gastro-Resistant', price: 38 },
          price: 142,
          mrp: 173,
          discountPercent: 18,
          category: 'Medicines',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Pantoprazole Sodium 40mg',
          description: 'Reduces excess stomach acid secretion to treat heartburn, GERD, and peptic ulcers.'
        },
        {
          name: 'Telma 40 Tablet (15 Tablets Strip)',
          brand: 'Glenmark Pharmaceuticals',
          generic: { name: 'Generic Telmisartan 40mg IP', price: 42 },
          price: 139,
          mrp: 170,
          discountPercent: 18,
          category: 'Medicines',
          prescriptionRequired: true,
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Telmisartan 40mg',
          description: 'Effective angiotensin receptor blocker managing high blood pressure and reducing cardiovascular risks.'
        },
        {
          name: 'Glycomet 500 SR Tablet (20 Tablets Strip)',
          brand: 'USV Ltd',
          generic: { name: 'Generic Metformin Hydrochloride 500mg Sustained Release', price: 22 },
          price: 49,
          mrp: 60,
          discountPercent: 18,
          category: 'Medicines',
          prescriptionRequired: true,
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Metformin Hydrochloride 500mg (SR)',
          description: 'First-line medication improving insulin sensitivity and blood glucose control in type 2 diabetes.'
        },
        {
          name: 'Allegra 120mg Tablet (10 Tablets Strip)',
          brand: 'Sanofi India',
          generic: { name: 'Generic Fexofenadine Hydrochloride 120mg', price: 78 },
          price: 198,
          mrp: 241,
          discountPercent: 18,
          category: 'Medicines',
          image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80',
          salt: 'Fexofenadine HCl 120mg',
          description: 'Non-drowsy anti-allergic medication relieving sneezing, runny nose, itchy throat, and hives.'
        }
      ];
      await Product.insertMany(productsData);

      // Vitals for Demo User
      console.log('[Seed] Creating Vitals...');
      const vitalsData = [
        { user: demoUser._id, type: 'Blood Pressure', value: '122/80', numericValue: 122, secondaryNumericValue: 80, unit: 'mmHg', recordedAt: new Date(Date.now() - 15 * 86400000), notes: 'Morning resting reading' },
        { user: demoUser._id, type: 'Blood Pressure', value: '125/82', numericValue: 125, secondaryNumericValue: 82, unit: 'mmHg', recordedAt: new Date(Date.now() - 10 * 86400000), notes: 'Normal BP' },
        { user: demoUser._id, type: 'Blood Pressure', value: '118/78', numericValue: 118, secondaryNumericValue: 78, unit: 'mmHg', recordedAt: new Date(Date.now() - 5 * 86400000), notes: 'Post walk' },
        { user: demoUser._id, type: 'Blood Pressure', value: '120/80', numericValue: 120, secondaryNumericValue: 80, unit: 'mmHg', recordedAt: new Date(), notes: 'Optimal reading' },

        { user: demoUser._id, type: 'Blood Sugar', value: '98', numericValue: 98, unit: 'mg/dL', recordedAt: new Date(Date.now() - 14 * 86400000), notes: 'Fasting' },
        { user: demoUser._id, type: 'Blood Sugar', value: '105', numericValue: 105, unit: 'mg/dL', recordedAt: new Date(Date.now() - 8 * 86400000), notes: 'Fasting' },
        { user: demoUser._id, type: 'Blood Sugar', value: '94', numericValue: 94, unit: 'mg/dL', recordedAt: new Date(), notes: 'Fasting' },

        { user: demoUser._id, type: 'Heart Rate', value: '72', numericValue: 72, unit: 'bpm', recordedAt: new Date(Date.now() - 12 * 86400000), notes: 'Resting pulse' },
        { user: demoUser._id, type: 'Heart Rate', value: '76', numericValue: 76, unit: 'bpm', recordedAt: new Date(Date.now() - 6 * 86400000), notes: 'Resting pulse' },
        { user: demoUser._id, type: 'Heart Rate', value: '70', numericValue: 70, unit: 'bpm', recordedAt: new Date(), notes: 'Resting pulse' },

        { user: demoUser._id, type: 'SpO2', value: '99%', numericValue: 99, unit: '%', recordedAt: new Date(Date.now() - 10 * 86400000), notes: 'Room air' },
        { user: demoUser._id, type: 'SpO2', value: '98%', numericValue: 98, unit: '%', recordedAt: new Date(), notes: 'Room air' },

        { user: demoUser._id, type: 'Weight', value: '74.5', numericValue: 74.5, unit: 'kg', recordedAt: new Date(Date.now() - 30 * 86400000), notes: 'Weight goal 72kg' },
        { user: demoUser._id, type: 'Weight', value: '73.8', numericValue: 73.8, unit: 'kg', recordedAt: new Date(Date.now() - 14 * 86400000), notes: 'Making progress' },
        { user: demoUser._id, type: 'Weight', value: '73.2', numericValue: 73.2, unit: 'kg', recordedAt: new Date(), notes: 'Consistent diet' }
      ];
      await Vital.insertMany(vitalsData);

      // Medical Files for Demo User
      console.log('[Seed] Creating Medical Files...');
      const medicalFilesData = [
        {
          user: demoUser._id,
          title: 'Complete Blood Count & Lipid Profile Report',
          category: 'Lab Report',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          fileType: 'application/pdf',
          fileSize: 245000,
          recordDate: new Date(Date.now() - 40 * 86400000),
          doctorName: 'Dr. Tanu Sharma',
          notes: 'All lipid markers within target range except mild triglyceride elevation.'
        },
        {
          user: demoUser._id,
          title: 'Chest X-Ray PA View Digital Scan',
          category: 'Scan/X-Ray',
          fileUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80',
          fileType: 'image/jpeg',
          fileSize: 420000,
          recordDate: new Date(Date.now() - 90 * 86400000),
          doctorName: 'Dr. Rajesh K. Mehta',
          notes: 'Clear lung fields, normal cardiothoracic ratio.'
        },
        {
          user: demoUser._id,
          title: 'Hospital Discharge Summary',
          category: 'Discharge Summary',
          fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
          fileType: 'application/pdf',
          fileSize: 310000,
          recordDate: new Date(Date.now() - 180 * 86400000),
          doctorName: 'Apollo Hospitals New Delhi',
          notes: 'Treated for acute gastroenteritis. Fully recovered upon discharge.'
        }
      ];
      await MedicalFile.insertMany(medicalFilesData);

      // Notifications
      console.log('[Seed] Creating Notifications...');
      const notificationsData = [
        {
          recipient: demoDoctorUser._id,
          type: 'appointment',
          title: 'New Appointment Booked',
          message: 'New Appointment Booked for 30th March 2026 (10:00 AM) by Rahul Verma',
          link: `/partner/appointments/${createdAppointments[0]._id}`,
          isRead: false
        },
        {
          recipient: demoDoctorUser._id,
          type: 'appointment',
          title: 'Cancellation Requested',
          message: 'Cancellation requested for appointment #1015 (Kavita Joshi). Reason: Urgent office travel',
          link: `/partner/appointments/${createdAppointments[14]._id}`,
          isRead: false
        },
        {
          recipient: demoUser._id,
          type: 'prescription',
          title: 'Prescription Issued',
          message: 'Dr. Tanu Sharma has issued your prescription for Acute Upper Respiratory Tract Infection & Mild Bronchitis.',
          link: '/app/records',
          isRead: false
        },
        {
          recipient: demoUser._id,
          type: 'appointment',
          title: 'Appointment Confirmed',
          message: 'Your appointment (#1002) on 2026-03-30 has been confirmed by Dr. Tanu Sharma.',
          link: '/app/appointments',
          isRead: false
        },
        {
          recipient: demoUser._id,
          type: 'order',
          title: 'Order Placed Successfully',
          message: 'Your order #ORD-10001 has been placed. We are preparing your medicine package for delivery!',
          link: '/app/orders',
          isRead: true
        }
      ];
      await Notification.insertMany(notificationsData);

      // Coupons
      console.log('[Seed] Creating Coupons...');
      const couponsData = [
        { code: 'NIROG18', discountPercent: 18, minOrderValue: 499, maxDiscount: 350, perUserLimit: 5, description: 'Flat 18% OFF on all prescription and OTC medicines' },
        { code: 'HEALTHCARE50', discountPercent: 50, minOrderValue: 1499, maxDiscount: 500, perUserLimit: 3, description: 'Mega 50% discount on comprehensive preventive lab packages' },
        { code: 'FIRSTCARE', discountPercent: 20, minOrderValue: 299, maxDiscount: 200, perUserLimit: 1, description: 'Welcome offer: 20% discount on your first order' },
        { code: 'AYURVEDA15', discountPercent: 15, minOrderValue: 399, maxDiscount: 150, perUserLimit: 5, description: 'Extra 15% discount on all Ayurvedic & herbal wellness products' }
      ];
      await Coupon.insertMany(couponsData);

      // FAQs
      console.log('[Seed] Creating FAQs...');
      const faqsData = [
        {
          question: 'How do I book a doctor appointment on Nirog Care?',
          answer: 'Navigate to "Consultant" or "Find a Doctor", choose your preferred doctor by speciality, select OPD, Video, or Emergency consultation, choose an available date and time slot, and confirm your booking.',
          category: 'Appointments'
        },
        {
          question: 'How does Home Collection for Pathology Labs work?',
          answer: 'When you book a test or full body checkup, select "Home Collection". A certified phlebotomist from our NABL accredited partner laboratory will visit your address at the selected time slot to collect the sample in sterile conditions.',
          category: 'Labs'
        },
        {
          question: 'How can I order medicines with a doctor\'s prescription?',
          answer: 'On the Medicine Shop page, click "Order with Prescription", upload an image or PDF of your valid prescription, and submit. Our certified pharmacist will verify the prescription, prepare the order, and contact you.',
          category: 'Medicines'
        },
        {
          question: 'What are the benefits of joining Nirog Care membership?',
          answer: 'Nirog Care members receive exclusive advantages including an additional 5% discount on all medicine orders, zero delivery charges, priority doctor appointment slots, and special discounted rates on diagnostic health packages.',
          category: 'General'
        },
        {
          question: 'How do doctors issue digital prescriptions to patients?',
          answer: 'Doctors can access appointment details in the Partner Portal, tap "Add Prescription", select medicines using the intelligent autocomplete search, set dosage pattern (e.g. 1-0-1), add clinical notes, and click "Send Prescription". The patient receives instant real-time notification.',
          category: 'Partners'
        }
      ];
      await Faq.insertMany(faqsData);

      console.log('========================================================');
      console.log('✅ NIROG CARE DATABASE SEEDED SUCCESSFULLY!');
      console.log('========================================================');
      console.log('👤 Demo User (Patient):');
      console.log('   Email:    user@nirogcare.com');
      console.log('   Password: Clinic#482916');
      console.log('--------------------------------------------------------');
      console.log('🩺 Demo Partner (Doctor):');
      console.log('   Email:    doctor@nirogcare.com');
      console.log('   Password: Pulse#847291');
      console.log('========================================================');

      if(isCli) {
        await mongoose.disconnect();
        process.exit(0);
      }
    };

    if(require.main === module) {
      seedData(true).catch((err) => {
        console.error('[Seed] Error seeding database:', err);
        process.exit(1);
      });
}

module.exports = { seedData };
