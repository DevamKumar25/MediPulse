const express = require('express');
const router = express.Router();
const { updateProfile, changePassword, uploadAvatar, joinMembership } = require('./userController');
const { protect } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');
const upload = require('../../middleware/upload');

router.use(protect);

router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.post('/avatar', idempotency(), upload.single('avatar'), uploadAvatar);
router.post('/join-membership', idempotency(), joinMembership);

module.exports = router;
