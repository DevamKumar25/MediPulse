const faqService = require('./faqService');
const { send } = require('../../utils/controller');

// @desc    Get all FAQs
// @route   GET /api/faqs
// @access  Public
exports.getFaqs = send(async (req) => {
  const data = await faqService.getFaqs(req.query);
  return { data };
});
