const express = require('express');
const router = express.Router();
const { getFamilyMembers, addFamilyMember, updateFamilyMember, deleteFamilyMember } = require('./familyController');
const { protect } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');

router.use(protect);

router.route('/')
  .get(getFamilyMembers)
  .post(idempotency(), addFamilyMember);

router.route('/:id')
  .put(updateFamilyMember)
  .delete(deleteFamilyMember);

module.exports = router;
