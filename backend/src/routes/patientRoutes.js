const express = require('express');
const router = express.Router();
const { getDoctorPatients, getPatientDetail } = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('partner'));

router.get('/', getDoctorPatients);
router.get('/:id', getPatientDetail);

module.exports = router;
