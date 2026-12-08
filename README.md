<<<<<<< HEAD
# 🏥 Nirog Care — Full-Stack Healthcare Platform (MERN + Socket.io)

> **"Your Health, Our Priority"**  
> Nirog Care is an industry-standard, responsive healthcare web application built with the MERN stack (MongoDB, Express, React, Node.js) and real-time Socket.io bi-directional communication. It features a complete **Patient Portal** and a specialized **Partner/Doctor Portal**, offering medicine shop, doctor consultations, pathology lab tests with home collection, digital health records, and real-time appointment and prescription workflows.

---

## 📑 Table of Contents
1. [Tech Stack & Architecture](#-tech-stack--architecture)
2. [Folder Structure](#-folder-structure)
3. [Key Features](#-key-features)
4. [Demo Credentials](#-demo-credentials)
5. [Environment Variables](#-environment-variables)
6. [Quick Start & Setup Guide](#-quick-start--setup-guide)
7. [Database Seeding](#-database-seeding)
8. [Complete REST API Specification](#-complete-rest-api-specification)
9. [Real-Time Socket.io Events](#-real-time-socketio-events)
10. [UI Screenshots](#-ui-screenshots)

---

## 🛠 Tech Stack & Architecture

### **Frontend**
- **Framework**: React 19 (Vite)
- **Routing**: React Router DOM v7
- **Styling**: Tailwind CSS, PostCSS, Lucide React Icons
- **State Management**: React Context API (`AuthContext`, `CartContext`, `LanguageContext`, `SocketContext`)
- **Real-time Client**: `socket.io-client`
- **HTTP Client**: Axios with JWT interceptor & auto-refresh logout
- **Visuals & Charts**: Recharts (for health vitals tracking)
- **Toasts & Feedback**: `react-hot-toast`

### **Backend**
- **Runtime**: Node.js & Express.js (MVC architecture)
- **Database**: MongoDB via Mongoose ODM
- **Real-time Engine**: Socket.io with JWT handshake authentication & room-based event dispatching
- **Authentication**: JSON Web Tokens (JWT) & bcryptjs password hashing
- **File Uploads**: Multer (prescriptions, medical reports, profile avatars)
- **Security & Quality**: Helmet, CORS, Morgan, Express Rate Limit, Express Validator

---

## 📂 Folder Structure

```
nirogcare/
├── backend/
│   ├── src/
│   │   ├── config/             # DB connection & configuration
│   │   │   └── db.js
│   │   ├── controllers/        # Express route handlers
│   │   │   ├── appointmentController.js
│   │   │   ├── authController.js
│   │   │   ├── couponController.js
│   │   │   ├── doctorController.js
│   │   │   ├── familyController.js
│   │   │   ├── faqController.js
│   │   │   ├── fileController.js
│   │   │   ├── labController.js
│   │   │   ├── medicineController.js
│   │   │   ├── notificationController.js
│   │   │   ├── orderController.js
│   │   │   ├── patientController.js
│   │   │   ├── prescriptionController.js
│   │   │   ├── productController.js
│   │   │   ├── userController.js
│   │   │   └── vitalController.js
│   │   ├── middleware/         # Auth, error handling, upload
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   └── upload.js
│   │   ├── models/             # Mongoose Schemas (15 models)
│   │   │   ├── Appointment.js
│   │   │   ├── Coupon.js
│   │   │   ├── Doctor.js
│   │   │   ├── FamilyMember.js
│   │   │   ├── Faq.js
│   │   │   ├── LabBooking.js
│   │   │   ├── LabTest.js
│   │   │   ├── MedicalFile.js
│   │   │   ├── MedicineMaster.js
│   │   │   ├── Notification.js
│   │   │   ├── Order.js
│   │   │   ├── Prescription.js
│   │   │   ├── Product.js
│   │   │   ├── User.js
│   │   │   └── Vital.js
│   │   ├── routes/             # REST API routes
│   │   ├── seed/               # Demo dataset seeding script
│   │   │   └── seed.js
│   │   ├── sockets/            # Socket.io setup, auth & room emitters
│   │   │   └── socket.js
│   │   ├── utils/              # Async handlers, response formatters
│   │   └── server.js           # Server entry point
│   ├── uploads/                # Local uploaded files (prescriptions, avatars)
│   ├── .env.example
│   ├── package.json
│   └── nodemon.json
├── frontend/
│   ├── src/
│   │   ├── api/                # Axios instance & interceptors
│   │   │   └── axios.js
│   │   ├── components/
│   │   │   ├── cart/           # Slide-in Cart Drawer & checkout
│   │   │   ├── common/         # Button, Card, Badge, Modal, Input, Loader, Logo, etc.
│   │   │   └── layout/         # TopNav, Sidebar, BottomNav, LanguageToggle, Layouts
│   │   ├── context/            # Auth, Cart, Language, Socket contexts
│   │   ├── pages/
│   │   │   ├── public/         # Landing, Login, Register
│   │   │   ├── user/           # Medicines, Doctors, Labs, Appointments, Records, More, etc.
│   │   │   └── partner/        # Dashboard, Appointments, Rx Builder, Patients, etc.
│   │   ├── App.jsx             # React Router routing table
│   │   ├── main.jsx
│   │   └── index.css           # Tailwind CSS directives & print media styles
│   ├── tailwind.config.js
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🌟 Key Features

### 1. User Portal (`/app/...`)
- **Medicine Shop**:
  - Search medicines, salts, brands with category filtering.
  - "Order with Prescription": Direct PDF/image upload via Multer + phone call trigger (`tel:+919311291653`).
  - "18% OFF & Free Delivery" promotional card.
  - "Join Nirog Care": Membership club unlock granting an extra 5% discount on all orders.
  - Trust badges strip & "Branded vs Generic Alternative" price comparison popup.
  - Full Cart & Checkout with mock payment (COD / Online Mock).
- **Find a Doctor & Consultation Booking**:
  - Filter by specialty (Cardiologist, Physician, Dentist, Gynecologist, etc.).
  - Doctor profiles showing qualification, fee, experience, rating, and enabled consult types.
  - Live slot booking (OPD / Video / Emergency), booked slot disabling, family member selection.
- **Pathology Labs & Home Collection**:
  - Popular tests grid (Full Body ₹1999, Thyroid ₹650, Diabetes ₹750, Lipid ₹800).
  - Home collection sample pickup booking with date & time slot selection.
  - Live tracking of scheduled test pickups.
- **Records & Health Locker**:
  - **Prescriptions**: View and print doctor-issued prescriptions with clinical diagnosis, dosage schedules (`1-0-1`), and dietary timing.
  - **Medical Files**: Securely upload and organize lab reports, X-rays, and discharge summaries.
  - **Vitals**: Interactive line charts using Recharts for Blood Pressure, Blood Sugar, Weight, Heart Rate, and SpO2.
- **More Menu**:
  - Profile, Family Members CRUD, Appointments, Labs, Vitals, Files, Settings, Help & Support.
  - English / हिंदी bilingual toggle.

### 2. Partner (Doctor) Portal (`/partner/...`)
- **Doctor Dashboard**:
  - Doctor card header with rating and review count.
  - **Live Consultation Fee Toggles**: Enable/disable OPD (₹200), Video (₹300), and Emergency (₹500) fees with immediate DB persistence that updates the patient booking engine in real time.
  - Live stat counter (Total, Today, Pending, Confirmed, Cancelled, Rejected).
  - Recent appointments stream with date badges.
- **Appointment Lifecycle Management**:
  - Filter by status (All, Today, Pending, Confirmed, Completed, Cancelled, Rejected).
  - One-click Confirm, Reject, or Complete actions.
  - View cancellation requests with patient reason and Approve/Reject controls.
- **Interactive Prescription Builder**:
  - Patient header with MRN and consult type.
  - Medicine master autocomplete list.
  - Dosage patterns (`1-0-1`), timing (After/Before Food), and duration in days.
  - Save as Draft or Send Prescription (instantly dispatches real-time Socket.io notification to patient).
  - Print/download invoice.
- **Patient Directory**:
  - Patient records with MRN search and full medical history.
- **Catalogue Management**:
  - Partner CRUD for Lab Tests and Master Medicines catalogue.

---

## 🔑 Demo Credentials

Click the **One-Click Demo Credentials** buttons on `/login` to auto-fill:

| Role | Email | Password | Description |
| :--- | :--- | :--- | :--- |
| **Patient** | `user@nirogcare.com` | `Clinic#482916` | Patient demo account with pre-seeded appointments, vitals, prescriptions, and family members. |
| **Doctor (Partner)** | `doctor@nirogcare.com` | `Pulse#847291` | Dr. Tanu Sharma (MBBS, MD - General Physician) with live appointments, fee toggles, and patients. |

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)
```ini
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/nirogcare?retryWrites=true&w=majority
JWT_SECRET=change_this_to_a_long_random_secret
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=5d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend (`frontend/.env`)
```ini
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 🚀 Quick Start & Setup Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [MongoDB](https://www.mongodb.com/) (Local service or MongoDB Atlas cluster connection string)

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
# Copy .env.example to .env and set your MONGO_URI
cp .env.example .env

# Seed the database with demo users, doctors, medicines, and appointments
npm run seed

# Start development server
npm run dev
# Server will run on http://localhost:5000
```

### 3. Frontend Setup
```bash
# Navigate to frontend directory in another terminal
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend will be live at http://localhost:5173
```

---

## 🌱 Database Seeding

To seed demo data (10 doctors, 7 patients with MRNs, 16 appointments across statuses, 30+ products with generic alternatives, 12 lab tests, 15 vitals, 4 coupons, and FAQs):

```bash
cd backend
npm run seed
```

---

## 📡 Complete REST API Specification

### Authentication & Users
- `POST /api/auth/register` — Register a new patient or doctor
- `POST /api/auth/login` — Sign in with email, password & role
- `GET  /api/auth/me` — Get current logged-in user & doctor profile
- `PUT  /api/users/profile` — Update user details (name, phone, blood group, city)
- `PUT  /api/users/change-password` — Change account password
- `POST /api/users/avatar` — Upload avatar image
- `POST /api/users/join-membership` — Join Nirog Care Pro membership club

### Family Members
- `GET    /api/family` — List family members
- `POST   /api/family` — Add new family member
- `PUT    /api/family/:id` — Update family member
- `DELETE /api/family/:id` — Remove family member

### Doctors & Consultations
- `GET /api/doctors` — List doctors with specialty, search & pagination
- `GET /api/doctors/:id` — Doctor profile details
- `GET /api/doctors/me/profile` — Partner: current doctor profile
- `PUT /api/doctors/me/profile` — Partner: update specialty, bio, fees
- `PUT /api/doctors/me/toggles` — Partner: toggle OPD, Video, Emergency availability
- `GET /api/doctors/me/stats` — Partner: live appointment counts

### Appointments
- `POST /api/appointments` — Book an appointment
- `GET  /api/appointments/my` — Patient: list my appointments
- `GET  /api/appointments/doctor` — Partner: list doctor's appointments
- `GET  /api/appointments/:id` — Get appointment details (with Rx, files, invoice)
- `PUT  /api/appointments/:id/status` — Update status (`confirmed`, `completed`, `rejected`)
- `POST /api/appointments/:id/cancel-request` — Patient: request cancellation
- `PUT  /api/appointments/:id/handle-cancel` — Partner: approve or reject cancellation
- `GET  /api/appointments/slots/:doctorId` — Check available slots for a given date

### Prescriptions
- `POST /api/prescriptions` — Partner: create prescription (draft / sent)
- `GET  /api/prescriptions/user` — Patient: list issued prescriptions
- `GET  /api/prescriptions/doctor` — Partner: list issued prescriptions
- `GET  /api/prescriptions/:id` — View prescription details

### Pathology Labs
- `GET  /api/labs/tests` — List lab tests
- `GET  /api/labs/popular` — Popular lab tests (Full Body, Thyroid, Diabetes, Lipid)
- `GET  /api/labs/packages` — Health checkup packages
- `POST /api/labs/book` — Book lab test or home collection
- `GET  /api/labs/my-bookings` — Patient: list sample pickup bookings
- `PUT  /api/labs/bookings/:id/status` — Update booking status
- `POST /api/labs/tests` — Partner: create lab test
- `PUT  /api/labs/tests/:id` — Partner: update lab test

### Medicine Shop & Orders
- `GET  /api/products` — List products with search, category & generic compare
- `GET  /api/products/categories` — List all categories
- `GET  /api/products/:id` — Product details with generic alternative
- `POST /api/orders` — Place medicine order (COD / Online Mock)
- `POST /api/orders/upload-prescription` — Upload prescription for pharmacist order
- `GET  /api/orders/my-orders` — Patient: order history
- `GET  /api/orders/:id` — Order tracking details
- `PUT  /api/orders/:id/status` — Update order status

### Health Records & Utilities
- `GET    /api/vitals` — List recorded health vitals
- `POST   /api/vitals` — Add vital reading
- `DELETE /api/vitals/:id` — Delete vital reading
- `GET    /api/files` — List medical files
- `POST   /api/files` — Upload medical file / report
- `DELETE /api/files/:id` — Delete medical file
- `GET    /api/notifications` — List persistent notifications
- `PUT    /api/notifications/:id/read` — Mark notification read
- `PUT    /api/notifications/mark-all-read` — Mark all notifications read
- `GET    /api/coupons/active` — List active discount coupons
- `POST   /api/coupons/validate` — Validate coupon code
- `GET    /api/faqs` — List FAQ items
- `GET    /api/patients` — Partner: list patient directory with MRN
- `GET    /api/patients/:id` — Partner: full patient clinical history

---

## ⚡ Real-Time Socket.io Events

Socket.io connects on handshake with JWT authorization and assigns clients to role-specific rooms (`user:{userId}` and `doctor:{doctorId}`).

| Event Name | Direction | Payload | Description |
| :--- | :--- | :--- | :--- |
| `connection` | Client ➔ Server | `{ auth: { token } }` | Authenticates and joins `user:{id}` and `doctor:{id}` rooms. |
| `appointment:new` | Server ➔ Doctor | `{ appointment, message }` | Triggered when a patient books an appointment. Instantly increments the doctor's pending count and rings an audio/visual toast. |
| `appointment:statusChanged` | Server ➔ Patient | `{ appointment, status, notification }` | Triggered when doctor confirms, completes, or rejects an appointment. |
| `prescription:new` | Server ➔ Patient | `{ prescription, notification }` | Triggered when doctor clicks "Send Prescription". Updates patient's prescriptions tab in real time. |
| `notification:new` | Server ➔ User/Doc | `{ notification }` | Pushes generic persistent system notifications with unread counter increment. |
| `notification:markRead` | Client ➔ Server | `{ notificationId }` | Acknowledges read state and syncs across active sessions. |

---

## 📸 UI Screenshots

*(Place screenshot images in `docs/screenshots/`)*

| Screen | Description |
| :--- | :--- |
| **Landing Page** | Hero, trusted healthcare stats, service cards, partner section, demo login links. |
| **Medicine Shop** | Prescription upload card, 18% OFF banner, member club, generic savings modal. |
| **Doctor Consultations** | Specialty filter chips, doctor profiles, video badge, live slot booking. |
| **Pathology Labs** | Home collection banner (NABL certified, same day report), popular test cards. |
| **Health Records** | Recharts vitals visualization, prescription viewer with print stylesheet, files locker. |
| **Doctor Dashboard** | Live OPD/Video/Emergency fee toggles, live appointment stat cards, recent bookings. |
| **Prescription Builder** | Medicine autocomplete, dosage schedules (`1-0-1`), draft/send workflows. |

---

## 🛡️ License

This project is built for assignment and evaluation purposes. All rights reserved.
=======
# MediPulse
To communicate between patents and doctors easily.
>>>>>>> 67dfe03d7d58aa15a18cf156901b5043e3537508
