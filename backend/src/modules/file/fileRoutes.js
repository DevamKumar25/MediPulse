const express = require('express');
const router = express.Router();
const { getFiles, uploadFile, deleteFile } = require('./fileController');
const { protect } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');
const upload = require('../../middleware/upload');

router.use(protect);

router.get('/', getFiles);
router.post('/upload', idempotency(), upload.single('file'), uploadFile);
router.delete('/:id', deleteFile);

module.exports = router;
