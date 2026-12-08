# MediPulse (Nirog Care) — Backend Deep Audit, LLD, HLD & Industry-Standard System Design Roadmap

> **Note on `text.md` Review:**  
> `d:\media-pulse\text.md` is currently **empty on disk (0 bytes)**. If you drafted notes in an unsaved editor tab, save (`Ctrl+S`) that tab and share it anytime so we can incorporate those notes as well. Meanwhile, this document is built from a **100% line-by-line audit of all 57 backend files** inside `MediPulse/backend/src/` (15 Mongoose Models, 16 Controllers, 17 Route files, 3 Middlewares, Socket.io engine, DB config, Utils, Seed script, and `README.md`).

---

## Table of Contents

1. [Executive Summary & Maturity Scorecard](#1-executive-summary--maturity-scorecard)
2. [Part 1: Deep Research Audit — What Matches Industry Standards vs. What Lags Behind](#2-part-1-deep-research-audit--what-matches-industry-standards-vs-what-lags-behind)
   - [2.1 What Currently Matches Good Foundational Standards](#21-what-currently-matches-good-foundational-standards)
   - [2.2 Critical Cross-Cutting Systemic Gaps (Security, Concurrency, Scale)](#22-critical-cross-cutting-systemic-gaps-security-concurrency-scale)
   - [2.3 API Documentation vs. Code Contract Drift](#23-api-documentation-vs-code-contract-drift)
   - [2.4 Module-by-Module Deep Audit (All 16 Backend Modules)](#24-module-by-module-deep-audit-all-16-backend-modules)
3. [Part 2: Low-Level Design (LLD) Blueprint](#3-part-2-low-level-design-lld-blueprint)
   - [3.1 Target Modular Monolith Folder Structure](#31-target-modular-monolith-folder-structure)
   - [3.2 Design Patterns to Implement & Learn](#32-design-patterns-to-implement--learn)
   - [3.3 State Machines (FSM) for Core Workflows](#33-state-machines-fsm-for-core-workflows)
   - [3.4 Database Schema Redesign, Indexing & Concurrency Control](#34-database-schema-redesign-indexing--concurrency-control)
   - [3.5 Security, RBAC + ABAC & Validation Architecture](#35-security-rbac--abac--validation-architecture)
4. [Part 3: High-Level Design (HLD) Blueprint](#4-part-3-high-level-design-hld-blueprint)
   - [4.1 Production HLD Architecture Diagram](#41-production-hld-architecture-diagram)
   - [4.2 Deep Dive into Core Distributed Subsystems](#42-deep-dive-into-core-distributed-subsystems)
5. [Part 4: Phased Engineering Roadmap (Phase 0 to Phase 6)](#5-part-4-phased-engineering-roadmap-phase-0-to-phase-6)
6. [Part 5: High-Impact Industry Features to Add (System Design Portfolio Boosters)](#6-part-5-high-impact-industry-features-to-add-system-design-portfolio-boosters)

---

## 1. Executive Summary & Maturity Scorecard

`MediPulse` (`Nirog Care`) is a strong **functional MVP** covering e-pharmacy, doctor consultations, pathology lab bookings, digital health records, and real-time Socket.io notifications. However, from a **production healthcare engineering, LLD, and HLD perspective**, it is currently a **fat-controller prototype** with critical security flaws (client-side pricing trust, IDOR/BOLA on medical records, public static PHI uploads, privilege escalation), concurrency race conditions (slot double-booking, `count + 1` ID collisions), and single-node statefulness.

| Engineering Dimension | Current Level | Target Level | Key Summary |
| :--- | :---: | :---: | :--- |
| **API & MVC Organization** | 3 / 5 | 5 / 5 | Clean `routes/controllers/models` split, consistent JSON wrapper, `asyncHandler`, central `errorHandler`, but lacks `Service`, `Repository`, `DTO`, and `Validator` layers. |
| **Authentication & Authorization** | 1.5 / 5 | 5 / 5 | Basic JWT + `bcrypt` exists, **but** allows self-registering as Doctor (`partner`), 30-day non-revocable tokens, hardcoded secret fallback, and widespread IDOR/BOLA across patient records. |
| **Data Modeling & Indexing** | 1.5 / 5 | 5 / 5 | 15 Mongoose models exist, **but** zero custom compound indexes, `String` dates/times, float currency, `#100..#999` random ID collisions, and zero ACID transactions. |
| **Concurrency & Reliability** | 1 / 5 | 5 / 5 | TOCTOU double-booking on doctor slots, `countDocuments() + 1` race condition on order/booking numbers, no idempotency keys, no inventory stock deduction. |
| **Scalability & HLD** | 1.5 / 5 | 5 / 5 | Stateful local disk `/uploads`, single-node Socket.io (no Redis adapter), in-memory `.filter()` pagination in Node RAM, no Redis cache, no background job queue. |
| **Healthcare Security & Compliance** | 1 / 5 | 5 / 5 | Medical reports/prescriptions served publicly via `/uploads`, OR-bug in `multer` file filter, unauthenticated `/api/dev/emit-test` backdoor, no PHI audit trail or consent model. |
| **Testing, Observability & DevOps** | 0.5 / 5 | 5 / 5 | `morgan('dev')` and `console.log` only; zero automated tests, no structured logging/correlation IDs, no OpenAPI spec, no Docker/CI pipeline, no graceful shutdown. |

---

## 2. Part 1: Deep Research Audit — What Matches Industry Standards vs. What Lags Behind

### 2.1 What Currently Matches Good Foundational Standards

1. **Standardized Response Envelope (`src/utils/response.js`)**  
   All controllers return `{ success, message, data, errors }`, giving frontend consumers a predictable response contract.
2. **Promise Error Forwarding (`src/utils/asyncHandler.js` + `src/middleware/errorHandler.js`)**  
   Eliminates repetitive `try/catch` boilerplate and centrally translates Mongoose `CastError`, `11000` duplicate keys, `ValidationError`, and JWT errors into structured HTTP responses.
3. **Password Hashing & Field Projection Hygiene (`src/models/User.js`)**  
   Uses a Mongoose `pre('save')` hook with `bcryptjs` (`salt = 10`) and sets `select: false` on `password` so user queries do not leak password hashes by default.
4. **Authenticated, Room-Scoped WebSockets (`src/sockets/socket.js`)**  
   Verifies JWT during the Socket.io handshake (`io.use(...)`) and scopes events to `user:{userId}` and `doctor:{doctorId}` rooms rather than broadcasting globally.
5. **Frictionless Local Dev Bootstrap (`src/config/db.js` + `src/server.js`)**  
   Falls back to `mongodb-memory-server` and runs idempotent demo seeding when `User.countDocuments() === 0`, enabling instant local onboarding.
6. **Baseline HTTP Protections (`src/server.js`)**  
   Uses `helmet` security headers and `express-rate-limit` on `/api/auth/login` and `/api/auth/register`.

---

### 2.2 Critical Cross-Cutting Systemic Gaps (Security, Concurrency, Scale)

#### A. P0 Security & Healthcare PHI Flaws
1. **Client-Trusted Pricing Fraud (`src/controllers/orderController.js:40-44`)**  
   `createOrder` computes `subtotal += item.price * qty` directly from `req.body.items` **without querying `Product` prices from MongoDB**. Any user can tamper with the request payload (`price: 0`) and purchase medicines for free. Furthermore, `Product.stock` is never checked or decremented, and `Product.prescriptionRequired` is completely ignored.
2. **Broken Object-Level Authorization (BOLA / IDOR) on Patient Medical Data**  
   - `GET /api/appointments/:id` (`appointmentController.js:200-228`): No check that `req.user` owns the appointment or is the assigned doctor—returns the appointment, **all prescriptions**, and **all uploaded medical files** of that patient to any logged-in user!
   - `GET /api/prescriptions/:id` (`prescriptionController.js:119-132`): Any authenticated user can read any patient's prescription by ID.
   - `GET /api/orders/:id` (`orderController.js:165-173`): Any authenticated user can read any user's order and delivery address.
   - `PUT /api/appointments/:id/status` & `PUT /api/appointments/:id/handle-cancel` (`appointmentController.js:234, 330`): Verifies `role === 'partner'`, **not** `appointment.doctor.equals(req.doctor._id)`. Doctor A can cancel/complete Doctor B's appointments.
   - `GET /api/patients` & `GET /api/patients/:id` (`patientController.js:40, 79`): Dumps **every registered patient on the platform** and their full medical history to any `partner` account, violating minimum-necessary PHI access and patient consent.
   - `notification:markRead` Socket event (`socket.js:63-71`): Updates `Notification.findByIdAndUpdate(notificationId)` without checking `recipient: socket.user._id`.
3. **Public Unauthenticated Medical Files & Broken Upload Filter (`server.js:88`, `middleware/upload.js:28`)**  
   - `app.use('/uploads', express.static(uploadsDir))` exposes prescriptions, lab reports, and discharge summaries to the public internet without authentication.
   - `upload.js` line 28 checks `if (extname || mimetype)` (**OR** instead of **AND**) with an unanchored regex (`/jpeg|jpg|png|...|pdf/`). A file named `exploit.pdf.html` or an executable sent with `Content-Type: image/png` passes validation.
4. **Unprotected Dev Backdoor Mounted in Production (`server.js:116`, `routes/devRoutes.js`)**  
   `POST /api/dev/emit-test` has **no `protect` middleware** and **no `NODE_ENV` guard**. Anyone can create fake DB notifications and push arbitrary Socket.io events to any user or doctor.
5. **Broken CORS Whitelist (`server.js:53-61`)**  
   Both the `if` and `else` branches invoke `callback(null, true)` with `credentials: true`, effectively allowing **every malicious origin** to make credentialed cross-origin requests.
6. **Self-Service Doctor Privilege Escalation (`authController.js:28`)**  
   Passing `"role": "partner"` to `POST /api/auth/register` immediately grants full `partner` privileges—creating a verified Doctor profile, issuing prescriptions, editing global `Product`, `LabTest`, and `MedicineMaster` catalogs, and viewing all patient records.
7. **ReDoS (Regular Expression Denial of Service) (`doctorController`, `appointmentController`, `productController`, etc.)**  
   Passing raw user input into `new RegExp(req.query.search, 'i')` allows catastrophic backtracking payloads (e.g., `((((a+)+)+)+$`) to freeze the single-threaded Node.js event loop.

#### B. Concurrency, Data Integrity & Performance Anti-Patterns
1. **Doctor Slot Double-Booking (TOCTOU Race Condition) (`appointmentController.js:47-92`)**  
   `Appointment.findOne({ doctor, date, time })` followed by `Appointment.create(...)` is non-atomic. Two concurrent requests for the same slot both read `null` and both insert a booking.
2. **Guaranteed `E11000` Duplicate Key Crashes on Sequential/Random Numbers**  
   - Controllers generate `appointmentNo`, `orderNo`, and `bookingNo` via `Model.countDocuments() + 1`. Under two parallel requests—or after **any** document deletion—`count + 1` collides with an existing `unique: true` document and throws a `400 Duplicate value` error.
   - Model defaults use tiny random spaces (`Appointment.appointmentNo`: `#100..#999` = max 900 records; `User.mrn`: `#MRN-1000..#MRN-9999` without `unique: true`).
3. **Zero Custom Indexes + In-Memory Pagination (`doctorController.js:20-35`, `appointmentController.js:167-184`, `patientController.js:18-71`)**  
   None of the 15 models define compound indexes (`schema.index(...)`). Worse, several endpoints pull **entire collections into Node.js memory**, filter via JS `.filter()`, and paginate with `.slice()`.
4. **N+1 / Multi-Query Dashboard Stats (`doctorController.js:161-167`)**  
   `getMyDoctorStats` executes **7 sequential `countDocuments()` queries** per dashboard load instead of one indexed `$group` / `$facet` aggregation.
5. **Unused Validation Library (`package.json`)**  
   `express-validator` is installed in `dependencies` but imported **zero times** across all 17 route files.

---

### 2.3 API Documentation vs. Code Contract Drift

Industry-grade teams enforce **contract-first / OpenAPI specs** so docs never drift from code. Right now, `MediPulse/README.md` and `backend/src/` disagree in 7 places:

| Feature | `README.md` Documented Contract | Actual Backend Code |
| :--- | :--- | :--- |
| Change Password | `PUT /api/users/change-password` | `PUT /api/users/password` (`userRoutes.js:10`) |
| Patient Order History | `GET /api/orders/my-orders` | `GET /api/orders/my` (`orderRoutes.js:17`) |
| Upload Medical File | `POST /api/files` | `POST /api/files/upload` (`fileRoutes.js:10`) |
| Mark All Notifications Read | `PUT /api/notifications/mark-all-read` | `PUT /api/notifications/read-all` (`notificationRoutes.js:10`) |
| List Active Coupons | `GET /api/coupons/active` | `GET /api/coupons` (`couponRoutes.js:6`) |
| Validate / Apply Coupon | `POST /api/coupons/validate` | `POST /api/coupons/apply` (`couponRoutes.js:7`) |
| Prescription Socket Event | `prescription:new` | `prescription:issued` (`prescriptionController.js:72`) |

---

### 2.4 Module-by-Module Deep Audit (All 16 Backend Modules)

| # | Module | Current Strengths | What Lags Behind Industry Standards | Target Industry Upgrade |
| :- | :--- | :--- | :--- | :--- |
| **1** | **Auth (`authController`, `middleware/auth.js`)** | `bcrypt` hashing, `select: false` password, rate-limited login/register. | Single 30-day JWT; hardcoded fallback secret; open `role: 'partner'` signup; 1–2 DB queries on *every* authenticated request; no refresh token rotation, logout revocation, email/OTP verification, or password reset. | Short-lived Access Token (15m) + HttpOnly Rotating Refresh Token (7d) stored in Redis/DB with token family reuse detection; Doctor KYC onboarding state (`pending_verification`); Redis-cached session claims. |
| **2** | **Users (`userController`, `User.js`)** | Field whitelist in `updateProfile`; password verification in `changePassword`. | `joinMembership` (`POST /api/users/join-membership`) grants paid Pro membership **for free** without payment verification; changing password does not invalidate old JWTs; `dob` is unvalidated `String`; `mrn` can collide; old avatar files are orphaned on disk. | Subscription/Membership billing service + `passwordChangedAt` JWT invalidation + atomic unique MRN generator (`MRN-2026-000001`). |
| **3** | **Family (`familyController`, `FamilyMember.js`)** | Proper ownership scoping (`{ _id, user: req.user._id }`) on update & delete! | `updateFamilyMember` passes raw `req.body` into `findByIdAndUpdate` (mass-assignment risk: user can overwrite `user` field to another user's ObjectId!); stores static `age: Number` (becomes wrong next year) instead of `dob: Date`; no max family cap; family members don't get independent MRNs/allergies/blood groups. | DTO field whitelisting, `dob` instead of static `age`, clinical profile fields (`bloodGroup`, `allergies`, `chronicConditions`), soft-delete so historical appointments/lab bookings keep valid references. |
| **4** | **Doctors (`doctorController`, `Doctor.js`)** | Supports fee & consult-type toggles (`opd`, `video`, `emergency`), profile sync. | Fetches **all doctors into RAM** for search + pagination; static string `slots` array (same slots every day of the week, no holidays/leaves, no slot duration, no clinic address/geo-coordinates); `rating` & `reviewCount` are hardcoded numbers with no `Review` model; no medical registration number (`nmcRegistrationNo`). | MongoDB `$lookup`/denormalized `doctorName` + text/Atlas/Meilisearch index; structured `DoctorSchedule` + `DoctorLeave` rules engine; verified `DoctorReview` module; NMC license KYC verification. |
| **5** | **Appointments (`appointmentController`, `Appointment.js`)** | End-to-end booking, slot check, cancellation request/approval, real-time doctor/patient alerts. | **TOCTOU slot double-booking**; `count + 1` ID collision; **IDOR** on `getAppointmentById`, `updateAppointmentStatus`, `handleCancellation`; UTC `toISOString()` date bug in IST; accepts past dates & arbitrary invalid slot times; marks `invoice.status = 'Paid'` with zero payment verification; in-memory search/pagination; no finite state machine (FSM) guard. | Partial unique index `{ doctor, slotStartUtc }` + Redis slot hold lock (5-min payment TTL); strict FSM transitions; ownership ABAC policy; UTC `Date` timestamps; ACID transaction with Outbox event. |
| **6** | **Prescriptions (`prescriptionController`, `Prescription.js`)** | Supports `draft` vs `sent`, structured dosage (`1-0-1`), real-time push to patient. | **IDOR** on `GET /api/prescriptions/:id`; `draft` prescriptions cannot be updated/finalized (`PUT /api/prescriptions/:id` doesn't exist—creating again duplicates it!); any doctor can issue a prescription to any `patientId` without an active/completed consultation; sent clinical prescriptions are mutable (no digital signature or immutability lock); no PDF generation. | Draft `PUT` + immutable lock once `status === 'sent'` (amendments create versioned `supersedesPrescriptionId`); require valid doctor-patient encounter; server-side signed PDF generation; link medicines to `MedicineMaster` IDs for one-click "Add Rx to Cart". |
| **7** | **Patients Directory (`patientController`)** | Aggregates appointments, prescriptions, files, and vitals into a unified clinical view. | **Severe HIPAA/DISHA privacy violation**: loads **all users (`role: 'user'`)** on the platform for every doctor; loads entire `Appointment` and `User` collections into a JS `Map` in RAM; no pagination. | Restrict strictly to patients with an established encounter or explicit `PatientConsent` grant with `req.doctor._id`; replace JS `Map` with an indexed MongoDB aggregation pipeline + cursor pagination + PHI access audit log. |
| **8** | **Pathology Labs (`labController`, `LabTest.js`, `LabBooking.js`)** | Supports multi-test booking, home vs lab collection, popular/package filters. | `count + 1` collision on `bookingNo`; **any doctor (`partner`)** can create/edit/delete global `LabTest` items and mutate any user's `LabBooking`; no phlebotomist slot capacity check; `reportUrl` accepts raw arbitrary URL string instead of secure lab report upload; no payment flow; no cancellation endpoint for users. | Separate `lab_partner` / `phlebotomist` / `admin` roles; zone/pincode serviceability & phlebotomist slot capacity engine; secure S3 PDF lab report upload that auto-links into the patient's `MedicalFile` locker. |
| **9** | **Products (`productController`, `Product.js`)** | DB-level `.skip().limit()` pagination, sorting, and branded-vs-generic savings calculation. | Hardcoded fake counts in `getCategories` (`12, 10, 14...` instead of `$group` counts); raw `RegExp` ReDoS risk; any `partner` can delete/edit any store product (`req.body` mass assignment); no SKU, batch/expiry tracking, manufacturer, GST slab, or soft-delete (`isActive`). | Dynamic category facet counts (cached in Redis); SKU + GST + `prescriptionRequired` enforcement; `admin`/`pharmacist` role guard; full-text search with fuzzy typo tolerance. |
| **10** | **Orders (`orderController`, `Order.js`)** | Handles standard + prescription-upload orders and member discount calculation. | **P0 Price tampering** (trusts `req.body.items[i].price` & `mrp`); **IDOR** on `GET /api/orders/:id`; never checks or decrements `Product.stock`; allows buying `prescriptionRequired: true` drugs without Rx; ignores coupons; `count + 1` collision; no user order cancellation/refund flow; no FSM validation on `updateOrderStatus`. | Server-side price lookup from `Product` collection inside a MongoDB transaction with atomic stock reservation (`$inc: { stock: -qty }` where `stock >= qty`); Rx verification gate; Razorpay/Stripe payment intent + webhook verification; strict order FSM. |
| **11** | **Medicine Master (`medicineController`, `MedicineMaster.js`)** | Fast autocomplete endpoint (`limit(100)`) for the doctor's Rx builder. | Unescaped `RegExp` search; disconnected from `Product` store inventory (doctors prescribe `MedicineMaster` strings that don't link to purchasable `Product` SKUs or salt interactions); any `partner` can delete master drugs. | Link `MedicineMaster` via standardized salt/composition codes (`RxNorm`/`SNOMED`/salt ID) to `Product` SKUs + drug-interaction metadata; `admin`-only write access; prefix/trigram index for `<15ms` autocomplete. |
| **12** | **Vitals (`vitalController`, `Vital.js`)** | Parses systolic/diastolic BP and chronological sorting for Recharts. | Silent fallback defaults mask bad input (`parseInt(parts[0]) \|\| 120` stores `120/80` if user types `"abc"`!); no physiological range bounds (accepts `SpO2: 5000%` or `Heart Rate: -50`); no pagination/date-range filter (`from`, `to`); cannot record vitals for a `FamilyMember`. | Strict physiological schema validation (`SpO2: 30–100`, `BP: 40–300 / 20–200`), abnormal-reading alert thresholds, `familyMember` support, time-series compound index `{ user: 1, type: 1, recordedAt: -1 }`. |
| **13** | **Medical Files (`fileController`, `MedicalFile.js`)** | Categorized health locker (`Lab Report`, `Scan/X-Ray`, etc.) scoped per user. | Public `/uploads` URL (zero auth); `deleteFile` deletes MongoDB metadata **but leaves orphan PHI files on disk forever**; `req.protocol://req.get('host')` hardcodes `http://localhost:5000` into the DB (breaks when domain/HTTPS changes!); no `familyMember` tagging; no virus/MIME magic-byte check. | Store **object keys** (not full host URLs) in DB; private AWS S3 / Cloudflare R2 bucket with short-lived **Pre-Signed URLs** (5-min TTL) + magic-byte validation (`file-type`) + S3 object deletion/lifecycle policy. |
| **14** | **Notifications (`notificationController`, `Notification.js`)** | Persistent DB store + unread counter + Socket.io sync. | Hardcoded `.limit(50)` with no cursor pagination; Socket `notification:markRead` lacks ownership check; no TTL index or archival (table grows infinitely); tightly coupled inside business controllers; in-app only (ignores `User.notificationPreferences.email/sms/push`). | Event-driven `NotificationService` consuming domain events via `BullMQ` (In-App + Email + SMS/WhatsApp + FCM Push respecting user preferences); cursor pagination; 90-day TTL/archival index. |
| **15** | **Coupons (`couponController`, `Coupon.js`)** | Min order value & max discount cap calculation. | **Does not check `coupon.expiryDate`** in `getCoupons` or `applyCoupon`! Not integrated into `orderController.createOrder` at all! No `usageLimit`, `perUserLimit`, or atomic usage counter (`CouponRedemption` ledger). | Validate `expiryDate`, `startDate`, `usageLimit`, `perUserLimit`, `applicableCategories` inside `OrderService.createOrder` transaction and atomically record redemption. |
| **16** | **FAQs, Sockets & Dev (`faqController`, `socket.js`, `devRoutes.js`)** | Simple FAQ category query; JWT socket middleware. | `Faq` has no admin CRUD or `order`/`isPublished` fields and hits DB on every page load without caching; `socket.js` has no `@socket.io/redis-adapter` and crashes callers if `getIO()` is called in unit tests; `devRoutes.js` is an unauthenticated production security hole. | Cache FAQs in Redis (`TTL: 1h`); add `@socket.io/redis-adapter` + per-socket event rate limiting; gate `devRoutes` strictly behind `NODE_ENV === 'development'` + admin auth (or remove completely). |

---

## 3. Part 2: Low-Level Design (LLD) Blueprint

To master **Low-Level Design (LLD)**, your goal is to enforce **Single Responsibility (SRP)**, **Dependency Inversion (DIP)**, **Open/Closed Principle (OCP)**, and **Domain Boundaries** so business rules live in pure, testable classes/modules—not inside Express `(req, res)` handlers.

### 3.1 Target Modular Monolith Folder Structure

Industry teams rarely jump straight to 15 microservices. The gold standard for a growing healthcare platform is a **Modular Monolith** organized by **Domain Modules**, where each module owns its routes, controller, service, repository, validators, DTOs, policies, and domain events—making future microservice extraction a clean cut along folder boundaries.

```text
backend/
├── src/
│   ├── app.js                        # Express app setup ONLY (no server.listen -> enables Supertest!)
│   ├── server.js                     # HTTP + Socket bootstrap + Graceful Shutdown (SIGTERM/SIGINT)
│   ├── config/
│   │   ├── env.js                    # Zod-validated environment config (fail-fast on missing JWT_SECRET!)
│   │   ├── db.js                     # MongoDB replica-set connection pool & retry handling
│   │   ├── redis.js                  # Redis client (cache, distributed locks, rate-limit, BullMQ)
│   │   ├── s3.js                     # S3 / R2 client for private medical object storage
│   │   └── logger.js                 # Pino structured JSON logger with redaction of PII/passwords/tokens
│   ├── core/                         # Shared Kernel (Domain-agnostic building blocks)
│   │   ├── errors/                   # AppError, BadRequestError, UnauthorizedError, ForbiddenError, ConflictError
│   │   ├── http/                     # asyncHandler, ApiResponse, pagination helpers, correlationId middleware
│   │   ├── events/                   # DomainEventBus / Transactional Outbox publisher
│   │   ├── locks/                    # DistributedLockService (Redis SET NX PX / Redlock)
│   │   ├── audit/                    # AuditLogService (immutable HIPAA/DISHA PHI access & mutation trail)
│   │   └── storage/                  # StorageProvider interface -> S3StorageStrategy / LocalDevStorageStrategy
│   ├── middlewares/
│   │   ├── authenticate.js           # Verifies short-lived Access JWT
│   │   ├── authorize.js              # RBAC role guard + ABAC resource policy runner
│   │   ├── validate.js               # Generic Zod schema middleware (validates req.body, req.query, req.params)
│   │   ├── idempotency.js            # Enforces Idempotency-Key header on POST /orders, /appointments, /payments
│   │   ├── rateLimiter.js            # Redis-backed sliding-window limiters (auth, booking, upload, search)
│   │   └── errorHandler.js           # RFC 7807 / standardized error serializer
│   ├── modules/                      # Bounded Contexts (Modular Monolith)
│   │   ├── auth/                     # controller, service, token.service, repository, schema (RefreshToken), validator
│   │   ├── users/                    # controller, service, repository, model, dto, validator
│   │   ├── family/                   # ...
│   │   ├── doctors/                  # doctor profile, schedule rules, leaves, KYC verification, reviews
│   │   ├── appointments/             # booking engine, slot service, appointment FSM, policy, events
│   │   ├── prescriptions/            # Rx builder, immutability/versioning, PDF generator, policy
│   │   ├── labs/                     # lab catalog, phlebotomist slot capacity, bookings, report locker sync
│   │   ├── catalog/                  # products, categories, medicineMaster, drug-interaction checker
│   │   ├── orders/                   # cart pricing calculator, stock reservation, coupon engine, order FSM
│   │   ├── payments/                 # PaymentGateway interface -> RazorpayStrategy / MockStrategy + webhooks
│   │   ├── health-records/           # vitals, medicalFiles (pre-signed S3 URLs), patient consent grants
│   │   └── notifications/            # multi-channel dispatcher (Socket, Email, SMS, Push)
│   ├── jobs/                         # BullMQ Queues & Background Workers
│   │   ├── notification.worker.js
│   │   ├── pdf-generation.worker.js
│   │   ├── slot-expiry.worker.js     # Releases unpaid 5-min appointment holds
│   │   └── reminder.worker.js        # Upcoming appointment & medicine dosage reminders
│   └── sockets/
│       ├── index.js                  # Socket.io + @socket.io/redis-adapter
│       └── handlers/                 # Room auth, telemedicine signaling, notification acks
└── tests/
    ├── unit/                         # Pure service, pricing, FSM, and policy tests
    ├── integration/                  # Supertest + MongoDB Replica Set / Testcontainers API tests
    └── concurrency/                  # Parallel Promise.all() tests proving zero double-booking / overselling
```

---

### 3.2 Design Patterns to Implement & Learn

| GoF / Enterprise Pattern | Where to Apply It in MediPulse | Why Industry Systems Use It |
| :--- | :--- | :--- |
| **Controller → Service → Repository** | Every module (`appointments`, `orders`, `prescriptions`, etc.) | Controllers only parse HTTP & return status codes; Services orchestrate transactions & business rules; Repositories encapsulate Mongoose queries & indexes. |
| **State Machine Pattern (FSM)** | `Appointment.status`, `Order.status`, `LabBooking.status`, `Prescription.status` | Prevents illegal state jumps (e.g., `cancelled → completed` or editing a `sent` prescription) and centralizes side effects per transition. |
| **Strategy Pattern** | `PaymentProvider` (`RazorpayStrategy`, `StripeStrategy`, `CodStrategy`), `StorageProvider` (`S3Strategy`, `LocalDiskStrategy`), `NotificationChannel` (`Email`, `SMS`, `Socket`, `Push`) | Lets you swap mock payments or local uploads for Razorpay and AWS S3 without changing a single line in `OrderService` or `MedicalFileService`. |
| **Transactional Outbox + Observer / Pub-Sub** | Emitting `APPOINTMENT_BOOKED`, `PRESCRIPTION_ISSUED`, `ORDER_PLACED` | Writes domain data + `OutboxEvent` in **one MongoDB transaction**, then a worker reliably dispatches Socket.io/Email/SMS so notifications are never lost if Redis/Socket blips. |
| **Policy / Specification Pattern (ABAC)** | `AppointmentPolicy.canView(user, apt)`, `PatientRecordPolicy.canAccess(doctor, patientId)` | Eliminates all IDOR/BOLA bugs by enforcing ownership and doctor-patient consent rules in one reusable policy layer. |
| **Idempotency Key Pattern** | `POST /api/v1/orders`, `POST /api/v1/appointments`, `POST /api/v1/payments/webhook` | Guarantees that if a user double-clicks "Pay / Book" on a flaky mobile network, they are never charged or booked twice. |

#### Request Flow Across LLD Layers (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    participant Client
    participant MW as Middleware (Auth + Zod + Idempotency)
    participant Ctrl as AppointmentController
    participant Svc as AppointmentService
    participant Lock as RedisLockService
    participant Repo as AppointmentRepository (Mongo Tx)
    participant Outbox as Outbox / BullMQ Worker
    participant WS as Socket.io (Redis Adapter)

    Client->>MW: POST /api/v1/appointments (Idempotency-Key)
    MW->>Ctrl: Validated BookAppointmentDTO + req.user
    Ctrl->>Svc: bookAppointment(user, dto)
    Svc->>Lock: acquireLock("slot:{doctorId}:{slotStartUtc}", TTL=10s)
    Lock-->>Svc: Lock Acquired
    Svc->>Repo: startTransaction() -> verify doctor & slot -> insert Appointment + OutboxEvent -> commit()
    Repo-->>Svc: Committed Appointment Entity
    Svc->>Lock: releaseLock()
    Svc-->>Ctrl: AppointmentResponseDTO
    Ctrl-->>Client: 201 Created
    Outbox->>WS: Consume OutboxEvent -> emit("appointment:new") + Send SMS/Email
```

---

### 3.3 State Machines (FSM) for Core Workflows

Never allow `appointment.status = req.body.status` directly. Define explicit transition tables:

```javascript
// Example LLD: Explicit Finite State Machine for Appointments
const APPOINTMENT_TRANSITIONS = {
  pending_payment: ['pending_confirmation', 'expired', 'cancelled'],
  pending_confirmation: ['confirmed', 'rejected', 'cancelled'],
  confirmed: ['in_progress', 'completed', 'cancelled', 'no_show'],
  in_progress: ['completed'],
  completed: [],   // Terminal state
  rejected: [],    // Terminal state
  cancelled: [],   // Terminal state
  expired: [],     // Terminal state
  no_show: []      // Terminal state
};

function assertValidTransition(currentStatus, nextStatus) {
  const allowed = APPOINTMENT_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw new ConflictError(`Illegal status transition from '${currentStatus}' to '${nextStatus}'`);
  }
}
```

Apply the same FSM pattern to:
- **Order Lifecycle**: `pending_payment → placed → rx_verification_pending → confirmed → packed → shipped → out_for_delivery → delivered` (with `cancelled` allowed only before `shipped`, and `return_requested → returned → refunded` after `delivered`).
- **Lab Booking Lifecycle**: `pending → confirmed → phlebotomist_assigned → sample_collected → processing_at_lab → report_ready → completed`.
- **Prescription Lifecycle**: `draft → sent → superseded` (once `sent`, document fields are **frozen**).

---

### 3.4 Database Schema Redesign, Indexing & Concurrency Control

#### 1. Eliminating Slot Double-Booking (3 Layers of Defense)
- **Layer 1 (Fast UX Hold)**: Acquire a short Redis lock `SET lock:slot:{doctorId}:{slotStartIso} {userId} NX EX 300` while the user completes payment.
- **Layer 2 (Database Guarantee — Source of Truth)**: Store `slotStartUtc: Date` and `slotEndUtc: Date` (instead of strings) on `Appointment` and enforce a **MongoDB Partial Unique Index**:
  ```javascript
  appointmentSchema.index(
    { doctor: 1, slotStartUtc: 1 },
    {
      unique: true,
      partialFilterExpression: {
        status: { $in: ['pending_payment', 'pending_confirmation', 'confirmed', 'in_progress'] }
      }
    }
  );
  ```
  Even if two requests bypass Redis simultaneously, MongoDB's wiredTiger storage engine atomically rejects the second insert with `11000`, which your error layer maps to `409 Conflict ("Slot just taken")`.

#### 2. Eliminating `countDocuments() + 1` Collisions
Replace `count + 1` and 3-digit `Math.random()` with an **Atomic Counter Collection** (or time-sortable `ULID` / `NanoID`):
```javascript
// Atomic sequence generator — 100% concurrency-safe
async function nextSequence(prefix, sequenceName) {
  const year = new Date().getUTCFullYear();
  const counter = await Counter.findOneAndUpdate(
    { _id: `${sequenceName}:${year}` },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${prefix}-${year}-${String(counter.seq).padStart(6, '0')}`; // e.g., APT-2026-000042
}
```

#### 3. Eliminating Overselling & Price Fraud in `OrderService`
- Store all money as **integer paise** (`pricePaise: 19900` = ₹199.00) so floating-point math (`0.1 + 0.2 = 0.30000000000000004`) never corrupts invoices or GST calculations.
- Inside a MongoDB transaction (`session.withTransaction`), fetch products from DB and decrement stock atomically using a conditional filter:
  ```javascript
  const updated = await Product.findOneAndUpdate(
    { _id: item.productId, isActive: true, stock: { $gte: item.quantity } },
    { $inc: { stock: -item.quantity } },
    { new: true, session }
  );
  if (!updated) throw new ConflictError(`Insufficient stock for product ${item.productId}`);
  ```

#### 4. Essential Compound Indexes to Add Across Models

| Collection | Compound / Special Index | Query It Accelerates |
| :--- | :--- | :--- |
| `appointments` | `{ doctor: 1, slotStartUtc: 1 }` (Partial Unique) | Prevents double-booking + powers `GET /slots/:doctorId` |
| `appointments` | `{ doctor: 1, status: 1, slotStartUtc: -1 }` | Doctor dashboard filters & `$facet` stats |
| `appointments` | `{ user: 1, createdAt: -1 }` | Patient appointment history |
| `prescriptions` | `{ patient: 1, status: 1, createdAt: -1 }` | Patient Rx tab |
| `prescriptions` | `{ doctor: 1, createdAt: -1 }` | Doctor issued Rx history |
| `orders` | `{ user: 1, createdAt: -1 }` | Patient order history |
| `vitals` | `{ user: 1, familyMember: 1, type: 1, recordedAt: -1 }` | Time-series Recharts queries |
| `medicalfiles` | `{ user: 1, category: 1, recordDate: -1 }` | Health locker filtering |
| `notifications` | `{ recipient: 1, isRead: 1, createdAt: -1 }` + TTL `{ createdAt: 1 }` (90d) | Unread badge count + recent feed + auto-cleanup |
| `products` | `{ category: 1, isActive: 1, pricePaise: 1 }` + Text/Search Index | E-pharmacy catalog browse & sort |
| `medicinemasters` | `{ name: 1 }` + `{ genericName: 1 }` | Prefix autocomplete (`^parac`) |

---

### 3.5 Security, RBAC + ABAC & Validation Architecture

1. **Split Overloaded Roles (True RBAC)**  
   Replace the binary `['user', 'partner']` enum with granular roles:
   - `patient` — books appointments/labs, orders medicines, manages family & own health locker.
   - `doctor` — manages own schedule/fees, conducts consultations, issues Rx for **consented/assigned patients only**.
   - `pharmacist` — verifies `prescriptionRequired` orders & uploaded Rx images, packs medicine orders.
   - `lab_technician` / `phlebotomist` — updates sample collection status & uploads certified NABL lab reports.
   - `admin` — verifies doctor NMC licenses, manages `Product`, `LabTest`, `MedicineMaster`, `Coupon`, and `Faq` catalogs.
2. **Add Resource Ownership Policies (ABAC)**  
   Every `:id` route (`appointments/:id`, `prescriptions/:id`, `orders/:id`, `patients/:id`, `files/:id`) must pass an **ABAC check** verifying ownership or an active `PatientConsent` grant—and write an entry to `AuditLog` whenever a doctor views a patient's clinical history.
3. **Schema Validation at the Edge (`Zod`)**  
   Validate `req.body`, `req.query`, and `req.params` before any controller runs, stripping unknown fields (`.strict()` / `.strip()`) to eliminate mass-assignment and NoSQL operator injection (`{ "$gt": "" }`). Escape all regex inputs or use MongoDB `$text` / Atlas Search / Meilisearch.

---

## 4. Part 3: High-Level Design (HLD) Blueprint

To learn **High-Level Design (HLD)**, think about what breaks when MediPulse grows from **1 server & 50 users** to **10 stateless app instances, 1,000,000 patients, 10,000 doctors, and 500 requests/sec**.

### 4.1 Production HLD Architecture Diagram

```mermaid
flowchart TB
    subgraph Clients["Client Layer"]
        Web["React Web Portal (Patient & Doctor)"]
        Mobile["Future Mobile Apps (iOS / Android)"]
    end

    subgraph Edge["Edge & Ingress Layer"]
        CDN["CloudFront / Cloudflare CDN + WAF + DDoS"]
        LB["API Gateway / Nginx Load Balancer (TLS, Rate Limit)"]
    end

    subgraph Compute["Stateless Application Tier (Horizontally Scaled)"]
        API1["Node.js Express API Instance 1"]
        API2["Node.js Express API Instance N"]
        WS1["Socket.io Realtime Node 1"]
        WS2["Socket.io Realtime Node N"]
        Workers["BullMQ Background Worker Fleet\n(Notifications, Rx PDFs, Reminders, Slot Expiry)"]
    end

    subgraph Data["Data, Cache, Search & Storage Tier"]
        Redis[("Redis Cluster\n• Cache-Aside\n• Socket.io Pub/Sub Adapter\n• Slot Distributed Locks\n• BullMQ Job Queues\n• Rate-Limit & Refresh Blacklist")]
        Mongo[("MongoDB Replica Set\n(Primary + Secondaries)\n• ACID Transactions\n• Outbox & AuditLog")]
        Search[("Meilisearch / OpenSearch\n• Typo-Tolerant Medicine,\n  Doctor & Lab Search")]
        S3[("AWS S3 / Cloudflare R2 (Private)\n• Encrypted Medical Files, Rx PDFs\n• Short-Lived Pre-Signed URLs")]
    end

    subgraph External["External Integrations"]
        Pay["Razorpay / Stripe\n(Payments + HMAC Webhooks)"]
        RTC["LiveKit / Agora / Twilio\n(WebRTC Video Consultations)"]
        Comms["AWS SES / Twilio / FCM\n(Email, SMS/WhatsApp, Push)"]
    end

    subgraph Obs["Observability & SRE"]
        Logs["Pino Logs + OpenTelemetry\n-> Grafana / Loki / Prometheus + Sentry"]
    end

    Web & Mobile --> CDN --> LB
    LB --> API1 & API2
    LB --> WS1 & WS2

    API1 & API2 <--> Redis
    API1 & API2 <--> Mongo
    API1 & API2 <--> Search
    API1 & API2 <--> S3
    API1 & API2 <--> Pay
    API1 & API2 <--> RTC

    WS1 & WS2 <--> Redis
    Workers <--> Redis
    Workers <--> Mongo
    Workers <--> S3
    Workers --> Comms

    API1 & API2 & WS1 & WS2 & Workers -.-> Obs
```

---

### 4.2 Deep Dive into Core Distributed Subsystems

#### 1. Stateless Horizontal Scaling & Real-Time Socket.io
- **Problem Today**: `socket.js` keeps rooms in single-process memory, and `upload.js` saves files to `backend/uploads/`. With 2 servers behind a Load Balancer, a prescription uploaded on Server 1 returns `404` on Server 2, and a doctor connected to Server 1 never receives `appointment:new` emitted from Server 2.
- **HLD Solution**:
  - Move all file storage to **S3 / Cloudflare R2**.
  - Attach `@socket.io/redis-adapter` to `io` so `io.to("doctor:123").emit(...)` publishes over **Redis Pub/Sub** to whichever Socket node holds that doctor's TCP connection.

#### 2. Secure Medical File Upload & Access Flow (Zero Backend Bandwidth Bottleneck)
- **Problem Today**: Sending 10MB PDFs through Express (`express.json({ limit: '15mb' })` + `multer`) ties up Node workers, and static `/uploads` leaks PHI publicly.
- **HLD Solution (Pre-Signed URL Pattern)**:
  1. Client calls `POST /api/v1/files/upload-url` (`{ fileName, contentType, sizeBytes, category }`).
  2. API validates MIME/size, generates an S3 object key (`records/{userId}/{uuid}.pdf`), and returns a **60-second Pre-Signed `PUT` URL**.
  3. Browser uploads the encrypted file **directly to S3** (server-side encryption `SSE-KMS`).
  4. Client calls `POST /api/v1/files/confirm` (or S3 triggers an event) to persist `MedicalFile` metadata (`objectKey`, not public URL!).
  5. When the patient or an authorized doctor opens the record, API verifies **ABAC policy**, logs an `AuditLog` read event, and returns a **5-minute Pre-Signed `GET` URL**.

#### 3. Payment & Booking Reliability (Razorpay + Webhooks + Idempotency)
- **Flow**:
  1. User books a slot or places an order → API acquires lock / reserves stock → creates record in `pending_payment` state (5-min expiry) → creates Razorpay `order_id` → returns `order_id` to client.
  2. Client completes UPI/Card checkout → Razorpay sends an asynchronous `POST /api/v1/payments/webhook` signed with `X-Razorpay-Signature` (HMAC-SHA256).
  3. Webhook handler verifies HMAC signature, checks `ProcessedWebhookEvent` table for **idempotency** (`event.id`), marks `Appointment`/`Order` as `confirmed`/`placed`, and emits Outbox event.
  4. If the user abandons checkout, a delayed **BullMQ job (`slot-expiry.worker.js`)** fires at `t + 5 min`, sees status is still `pending_payment`, cancels the hold, and restores product stock / frees the doctor slot!

#### 4. Caching Strategy (Redis Cache-Aside)
- **High Read / Low Write Data**:
  - Popular lab tests & packages (`cache:labs:popular`, TTL 15m)
  - Product categories & active coupons (`cache:catalog:categories`, TTL 30m)
  - FAQs (`cache:faqs:{category}`, TTL 1h)
  - Doctor public profile (`cache:doctor:{id}`, TTL 10m — explicitly invalidated on `updateMyDoctorProfile`, `updateFees`, `updateToggles`!)
- **High Contention Data**:
  - Doctor slot availability (`cache:slots:{doctorId}:{date}`, TTL 60s — invalidated immediately on booking/cancellation).

#### 5. Video Consultation Subsystem (`Video` Appointment Type)
- Currently `Video` is just an enum label on `Appointment.type`. To make it real:
  - Integrate **LiveKit** or **Agora** / **Twilio Video**.
  - Add `GET /api/v1/appointments/:id/video-token`: verifies `appointment.type === 'Video'`, `appointment.status === 'confirmed'`, `req.user` is either the patient or assigned doctor, and current time is within `[slotStart - 10m, slotEnd + 15m]`, then mints a short-lived signed WebRTC room token (`room: apt_{appointmentId}`).

---

## 5. Part 4: Phased Engineering Roadmap (Phase 0 to Phase 6)

Follow these **7 structured phases** sequentially. Each phase fixes real gaps in your codebase while teaching core **LLD + HLD System Design** principles hands-on.

---

### Phase 0: Emergency Security & Data Integrity Hotfixes (Week 1 — P0)
> **Goal:** Eliminate all critical exploits, PHI leaks, and ID collision bugs before adding new features.

- [ ] **Fix Order Price Tampering**: In `orderController.createOrder`, ignore client `price`/`mrp`; query `Product.find({ _id: { $in: productIds } })` from DB and compute totals server-side. Enforce `prescriptionRequired` check.
- [ ] **Close All BOLA / IDOR Holes**: Add ownership checks to `getAppointmentById`, `updateAppointmentStatus`, `handleCancellation`, `getPrescriptionById`, `getOrderById`, and `socket.js` (`notification:markRead`). Restrict `patientController` strictly to patients who booked with `req.doctor._id`.
- [ ] **Remove / Lock Down `/api/dev`**: Mount `devRoutes` only when `process.env.NODE_ENV === 'development'` and protect with admin auth.
- [ ] **Fix CORS & Secrets**: Remove the `else { callback(null, true) }` bypass in `server.js`; fail startup if `process.env.JWT_SECRET` is missing (`config/env.js`); sanitize all `RegExp` inputs with an `escapeRegex()` helper.
- [ ] **Fix Upload Validation & Lock `/uploads`**: Change `extname || mimetype` to `extname && mimetype` + strict whitelist map in `upload.js`; replace public `express.static('/uploads')` with an authenticated file-serving route (`GET /api/v1/files/:id/download`) and `fs.unlink` on delete.
- [ ] **Fix `count + 1` & Random ID Collisions**: Create a `Counter` model (`findOneAndUpdate` with `$inc`) for `appointmentNo`, `orderNo`, `bookingNo`, and `mrn`.
- [ ] **Reconcile API Contract Drift**: Align the 7 mismatched routes/events between `README.md`, backend routes, and frontend Axios calls; resolve the git merge conflict in `MediPulse/README.md`.

**System Design Concepts Learned:** *OWASP API Top 10 (API1:BOLA, API3:BOPLA, API8:Security Misconfiguration), Server-Side Authority, Atomic Counters, ReDoS Prevention.*

---

### Phase 1: Clean LLD Refactoring, Validation, RBAC/ABAC & API Versioning (Weeks 2–3)
> **Goal:** Transform fat controllers into a clean, testable **Modular Monolith** under `/api/v1/...`.

- [ ] **Split `app.js` and `server.js`** and mount routes under `/api/v1/...` (keeping `/api/...` alias temporarily for frontend migration).
- [ ] **Introduce `Zod` Request Validation Middleware**: Add request schemas for every endpoint (`register`, `createAppointment`, `createOrder`, `addVital` physiological bounds, `updateFamilyMember` DTO whitelist). Uninstall unused `express-validator` or standardize completely on `Zod`.
- [ ] **Refactor into `Controller → Service → Repository` Layers**: Start with the 4 highest-complexity domains (`appointments`, `orders`, `prescriptions`, `auth`).
- [ ] **Implement Explicit Finite State Machines (FSM)**: Add transition validators for `Appointment`, `Order`, `LabBooking`, and `Prescription` (`draft → sent` immutability + `PUT /api/v1/prescriptions/:id` for drafts).
- [ ] **Upgrade Auth & RBAC**:
  - Split roles into `patient`, `doctor`, `pharmacist`, `lab_technician`, `admin`.
  - Require `admin` approval (`doctor.verificationStatus = 'pending' | 'verified' | 'rejected'`) before a newly registered doctor appears in public search or can issue prescriptions.
  - Implement **15-min Access JWT + 7-day HttpOnly Refresh Token Rotation** with logout & password-change revocation.

**System Design Concepts Learned:** *Clean/Hexagonal Architecture, SOLID Principles, DTOs, Finite State Machines, RBAC vs. ABAC, Refresh Token Rotation.*

---

### Phase 2: Database Engineering, Indexing, Concurrency & ACID Transactions (Weeks 4–5)
> **Goal:** Make data operations concurrency-safe, fast at 1M+ rows, and timezone/currency accurate.

- [ ] **Convert String Dates & Float Money**: Migrate `Appointment` (`slotStartUtc: Date`, `slotEndUtc: Date`), `FamilyMember` (`dob: Date`), and monetary fields (`amountPaise: Number`) with clean migration scripts.
- [ ] **Solve Slot Double-Booking Permanently**: Add the MongoDB **Partial Unique Index** on `{ doctor: 1, slotStartUtc: 1 }` + validate that the requested slot actually belongs to the doctor's active schedule and is in the future.
- [ ] **Add All Compound Indexes & Eliminate In-Memory Pagination**:
  - Replace JS `.filter()` + `.slice()` in `doctorController`, `appointmentController`, and `patientController` with indexed MongoDB queries / `$lookup` / cursor or `.skip().limit()` pagination.
  - Replace the 7 `countDocuments()` calls in `getMyDoctorStats` with a **single `$facet` / `$group` aggregation**.
  - Replace hardcoded category counts in `productController.getCategories` with `$group` aggregation.
- [ ] **Wrap Multi-Write Flows in MongoDB ACID Transactions (`session.withTransaction`)**:
  - `OrderService.createOrder`: verify products → validate & redeem `Coupon` (`expiryDate`, `minOrderValue`, `perUserLimit`) → atomically decrement `Product.stock` → create `Order` → write `OutboxEvent`.
  - `AuthService.registerDoctor`: create `User` + `Doctor` atomically.

**System Design Concepts Learned:** *ACID Transactions, Optimistic vs. Pessimistic Concurrency, Partial Unique Indexes, Query Execution Plans (`explain("executionStats")`), Aggregation Pipelines.*

---

### Phase 3: Redis Caching, Distributed Socket.io & Async BullMQ Workers (Weeks 6–7)
> **Goal:** Decouple slow side effects from HTTP latency and make the backend horizontally scalable across multiple Node instances.

- [ ] **Integrate Redis (`ioredis`)**:
  - Implement a reusable `CacheService` (`getOrSet`, pattern/tag invalidation) for doctors, lab packages, categories, coupons, and FAQs.
  - Move `express-rate-limit` store from process memory to `rate-limit-redis`.
  - Add **Idempotency Middleware** (`Idempotency-Key` cached in Redis for 24h) on booking, order, and payment endpoints.
- [ ] **Horizontal WebSockets**: Attach `@socket.io/redis-adapter` to `socket.js` and add per-socket event validation & rate limiting.
- [ ] **Background Job Processing (`BullMQ` + Transactional Outbox)**:
  - Move notification creation, email/SMS delivery, Rx/Invoice PDF generation, and 5-minute unpaid booking expiration out of HTTP controllers into resilient background workers with exponential backoff retries and Dead-Letter Queues (DLQ).

**System Design Concepts Learned:** *Cache-Aside & Cache Invalidation, Horizontal Scaling, Pub/Sub Fan-Out, Message Queues, Retries & Dead-Letter Queues, Transactional Outbox, Idempotency.*

---

### Phase 4: Cloud Object Storage (S3 Signed URLs), Real Payments & Pharmacy Engine (Weeks 8–9)
> **Goal:** Replace mock flows (local disk uploads, mock online payments, free Pro membership) with real cloud & fintech workflows.

- [ ] **Private S3 / Cloudflare R2 Storage**: Implement `StorageProvider` Strategy (`S3StorageStrategy` for prod, `MinIO`/`LocalStrategy` for offline dev) using **Pre-Signed Upload & Download URLs** + magic-byte file verification (`file-type`).
- [ ] **Payment Gateway Lifecycle (Razorpay Test Mode / Stripe)**:
  - Integrate payment intents for **Appointments**, **Medicine Orders**, **Lab Bookings**, and **Nirog Care Pro Membership Subscriptions**.
  - Build `POST /api/v1/payments/webhook` with raw-body **HMAC-SHA256 signature verification**, idempotent event ledger, and automated refund workflows when a paid appointment/order is cancelled.
- [ ] **Pharmacist Rx Verification Queue**: When an order contains `prescriptionRequired: true` items (or is an uploaded-Rx order), route it to `rx_verification_pending` where a `pharmacist` links/approves items before dispatch.

**System Design Concepts Learned:** *Pre-Signed URL Offloading, Webhook Security (HMAC), Distributed Saga / Payment Reconciliation, Escrow & Refund Lifecycles.*

---

### Phase 5: Industry Healthcare Features — WebRTC, Search Engine, Audit Logs & Scheduling (Weeks 10–11)
> **Goal:** Elevate MediPulse from a generic CRUD/e-commerce app into a domain-authentic **Digital Health Platform**.

- [ ] **Dynamic Doctor Scheduling Engine**: Replace `Doctor.slots: [String]` with `DoctorAvailabilityRule` (day-of-week, startTime, endTime, slotDurationMins, consultTypes, bufferMins) + `DoctorTimeOff` (holidays/emergency blocks) to dynamically compute slots per date.
- [ ] **Live Video Consultation (`LiveKit` / `Agora`)**: Issue scoped WebRTC room tokens (`GET /api/v1/appointments/:id/video-token`), track call join/leave timestamps, and enable in-consultation live Rx drafting.
- [ ] **Immutable PHI Audit Log & Patient Consent Engine**:
  - Record an append-only `AuditLog` (`actorId`, `actorRole`, `patientId`, `resourceType`, `resourceId`, `action: READ|WRITE|DOWNLOAD`, `ip`, `userAgent`, `timestamp`) on every PHI access.
  - Let patients grant/revoke record access to doctors (`PatientConsent` with automatic expiry after consultation + 7 days).
- [ ] **Dedicated Search Engine (`Meilisearch` or MongoDB Atlas Search)**: Sync `Product`, `MedicineMaster`, `Doctor`, and `LabTest` for `<20ms` typo-tolerant search (e.g., `"paracetmol"` → `"Paracetamol"`, `"cardio"` → `"Cardiologist"`).

**System Design Concepts Learned:** *Calendar/Slot Generation Algorithms, WebRTC Signaling & Token Security, HIPAA/DISHA Audit Trails, CQRS Read-Optimized Search Indexing.*

---

### Phase 6: Testing Pyramid, Observability, Docker, CI/CD & Load Testing (Week 12)
> **Goal:** Prove production readiness with automated tests, metrics, tracing, and load benchmarks.

- [ ] **Automated Testing Pyramid (`Vitest` / `Jest` + `Supertest`)**:
  - **Unit Tests**: Pricing/coupon math, FSM transitions, schedule slot generator, ABAC policies (80%+ coverage on `services/`).
  - **Integration Tests**: Full HTTP + Socket flows against ephemeral MongoDB Replica Set + Redis.
  - **Concurrency Tests**: Fire `50` simultaneous `Promise.all()` requests at the **exact same doctor slot** and **last 1 item in stock**—asserting exactly `1` `201 Created` and `49` `409 Conflict` responses!
- [ ] **Observability Stack**:
  - Replace `console.log`/`morgan` with `pino` structured JSON logs + `X-Correlation-ID` propagation across HTTP, Socket.io, and BullMQ jobs.
  - Add `/api/v1/health/live` (liveness) and `/api/v1/health/ready` (checks Mongo + Redis ping) + `/metrics` (`prom-client` request latency histograms `p50/p95/p99`, error rates, queue depth) + **Graceful Shutdown** (`SIGTERM` handler).
- [ ] **OpenAPI 3.1 / Swagger UI (`/api/docs`)**: Auto-generate interactive API docs directly from your `Zod` schemas (`zod-to-openapi`) so docs never drift again.
- [ ] **Containerization & CI/CD**: Add multi-stage `Dockerfile`, `docker-compose.yml` (`api`, `worker`, `mongo-rs`, `redis`, `meilisearch`, `minio`), GitHub Actions CI (lint + typecheck + test + build), and `k6` load-test scripts benchmarking throughput before and after caching/indexing!

**System Design Concepts Learned:** *Testing Pyramid, Tail Latency (`p95`/`p99`), Structured Logging & Distributed Tracing, Liveness vs. Readiness Probes, Graceful Drain, Load Testing (`k6`).*

---

## 6. Part 5: High-Impact Industry Features to Add (System Design Portfolio Boosters)

Once Phases 0–4 are solid, implementing even **2 or 3** of the features below will make this project stand out dramatically in backend & system design interviews:

1. **One-Click "Prescription → Smart Cart" Fulfillment Engine**  
   Link `Prescription.medicines` to `MedicineMaster` composition IDs (`saltId`, `strength`, `form`). When a doctor sends a prescription (`1-0-1` for `5 days` = `10 tablets`), automatically calculate required strip quantities, check real-time `Product` stock, suggest verified cheaper **Generic Alternatives** with the exact same salt/strength, and let the patient checkout in one click.
2. **Clinical Drug-to-Drug Interaction & Patient Allergy Guardrail**  
   Maintain a `DrugInteraction` graph/table (`saltA`, `saltB`, `severity: minor|moderate|contraindicated`, `clinicalWarning`) and `PatientAllergy` profile. When a doctor adds medicines in the Rx Builder, run a `<10ms` check and surface real-time clinical warnings if two prescribed salts conflict or match a known patient allergy.
3. **Pharmacy FEFO Batch & Expiry Inventory Management**  
   Real e-pharmacies (1mg, PharmEasy, Apollo) cannot track `Product.stock: 100` as a single number because medicines expire! Model `InventoryBatch` (`productId`, `batchNo`, `expiryDate`, `quantityAvailable`, `warehouseId`) and allocate orders using **FEFO (First-Expired, First-Out)** while automatically blocking batches expiring within 60 days.
4. **Real-Time Home Sample Collection & Medicine Delivery Geo-Tracking (`Redis GEO`)**  
   Use Redis Geospatial indexes (`GEOADD`, `GEOSEARCH`) to assign the nearest available phlebotomist or delivery partner within a 5km radius and stream live location updates over a scoped Socket.io room (`tracking:{orderOrBookingId}`).
5. **Smart Medication Adherence & Vitals Anomaly Alert Pipeline**  
   When a prescription is issued (`1-0-1` for 7 days), schedule recurring BullMQ jobs that push timely reminders (`8:00 AM`, `9:00 PM`). Pair this with a rule evaluator on `VitalService.addVital`: if a patient logs critical readings (e.g., `SpO2 < 92%` or `Systolic BP >= 180`), trigger an immediate alert and fast-track an `Emergency` consultation prompt.
6. **ABDM / FHIR-Aligned Health Record Export**  
   Add an export adapter (`GET /api/v1/patients/me/fhir-bundle`) that serializes `User` (`Patient`), `Doctor` (`Practitioner`), `Appointment` (`Encounter`), `Vital` (`Observation`), and `Prescription` (`MedicationRequest`) into standard **HL7 FHIR R4 JSON**—demonstrating real healthcare interoperability knowledge.
