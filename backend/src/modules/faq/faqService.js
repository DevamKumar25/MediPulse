const Faq = require('../../models/Faq');

const getFaqs = async ({ category } = {}) => {
  const filter = {};
  if (category && category !== 'All') {
    filter.category = category;
  }
  return Faq.find(filter);
};

module.exports = { getFaqs };
