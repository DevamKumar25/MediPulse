const express = require('express');
const router = express.Router();

const authRoutes = require('../modules/auth/authRoutes');
const userRoutes = require('../modules/user/userRoutes');
const familyRoutes = require('../modules/family/familyRoutes');
const doctorRoutes = require('../modules/doctor/doctorRoutes');
const appointmentRoutes = require('../modules/appointment/appointmentRoutes');
const prescriptionRoutes = require('../modules/prescription/prescriptionRoutes');
const labRoutes = require('../modules/lab/labRoutes');
const productRoutes = require('../modules/product/productRoutes');
const orderRoutes = require('../modules/order/orderRoutes');
const vitalRoutes = require('../modules/vital/vitalRoutes');
const fileRoutes = require('../modules/file/fileRoutes');
const notificationRoutes = require('../modules/notification/notificationRoutes');
const medicineRoutes = require('../modules/medicine/medicineRoutes');
const couponRoutes = require('../modules/coupon/couponRoutes');
const faqRoutes = require('../modules/faq/faqRoutes');
const patientRoutes = require('../modules/patient/patientRoutes');

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'Nirog Care Backend API',
    version: '1.0.0',
    time: new Date().toISOString()
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/family', familyRoutes);
router.use('/doctors', doctorRoutes);
router.use('/appointments', appointmentRoutes);
router.use('/prescriptions', prescriptionRoutes);
router.use('/labs', labRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/vitals', vitalRoutes);
router.use('/files', fileRoutes);
router.use('/notifications', notificationRoutes);
router.use('/medicines', medicineRoutes);
router.use('/coupons', couponRoutes);
router.use('/faqs', faqRoutes);
router.use('/patients', patientRoutes);

if (process.env.NODE_ENV !== 'production') {
  const devRoutes = require('../modules/dev/devRoutes');
  router.use('/dev', devRoutes);
}

module.exports = router;
