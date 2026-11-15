const express = require('express');
const router = express.Router();
const { updateProfile, changePassword, uploadAvatar, joinMembership } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.post('/avatar', upload.single('avatar'), uploadAvatar);
router.post('/join-membership', joinMembership);

module.exports = router;
