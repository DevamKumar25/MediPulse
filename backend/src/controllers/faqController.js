const Faq = require('../models/Faq');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse } = require('../utils/response');

// @desc    Get all FAQs
// @route   GET /api/faqs
// @access  Public
exports.getFaqs = asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = {};
  if (category && category !== 'All') {
    filter.category = category;
  }

  const faqs = await Faq.find(filter);
  return successResponse(res, faqs);
});
