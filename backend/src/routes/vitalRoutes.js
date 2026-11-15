const express = require('express');
const router = express.Router();
const { getVitals, addVital, deleteVital } = require('../controllers/vitalController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getVitals)
  .post(addVital);

router.route('/:id')
  .delete(deleteVital);

module.exports = router;
