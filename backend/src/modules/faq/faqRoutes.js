const express = require('express');
const router = express.Router();
const { getFaqs } = require('./faqController');

router.get('/', getFaqs);

module.exports = router;
