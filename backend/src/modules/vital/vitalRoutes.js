const express = require('express');
const router = express.Router();
const { getVitals, addVital, deleteVital } = require('./vitalController');
const { protect } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');

router.use(protect);

router.route('/')
  .get(getVitals)
  .post(idempotency(), addVital);

router.route('/:id')
  .delete(deleteVital);

module.exports = router;
