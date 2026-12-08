const Product = require('../../models/Product');
const ServiceError = require('../../utils/serviceError');

const getProducts = async ({ search, category, sort, page = 1, limit = 40 }) => {
  const filter = {};

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (search) {
    const regex = new RegExp(search, 'i');
    filter.$or = [
      { name: regex },
      { brand: regex },
      { salt: regex },
      { 'generic.name': regex }
    ];
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1 };
  if (sort === 'price_desc') sortOption = { price: -1 };
  if (sort === 'rating') sortOption = { rating: -1 };
  if (sort === 'discount') sortOption = { discountPercent: -1 };

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .sort(sortOption)
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  return {
    products,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit))
    }
  };
};

const getCategories = () => {
  return [
    { name: 'Health Supplements', count: 12, icon: 'Pill', color: 'bg-emerald-50 text-emerald-700' },
    { name: 'Personal Care', count: 10, icon: 'Sparkles', color: 'bg-blue-50 text-blue-700' },
    { name: 'Ayurvedic Products', count: 14, icon: 'Leaf', color: 'bg-teal-50 text-teal-700' },
    { name: 'Health Devices', count: 8, icon: 'Activity', color: 'bg-amber-50 text-amber-700' },
    { name: 'Medicines', count: 18, icon: 'HeartPulse', color: 'bg-rose-50 text-rose-700' }
  ];
};

const getProductById = async (id) => {
  const product = await Product.findById(id);
  if (!product) {
    throw new ServiceError('Product not found', 404);
  }

  let comparison = null;
  if (product.generic && product.generic.price && product.generic.price < product.price) {
    const savings = product.price - product.generic.price;
    const savingsPercent = Math.round((savings / product.price) * 100);
    comparison = {
      brandedName: product.name,
      brandedPrice: product.price,
      genericName: product.generic.name,
      genericPrice: product.generic.price,
      savings,
      savingsPercent
    };
  }

  return { product, comparison };
};

const createProduct = async (body) => {
  return Product.create(body);
};

const updateProduct = async (id, body) => {
  const product = await Product.findByIdAndUpdate(id, body, { new: true, runValidators: true });
  if (!product) {
    throw new ServiceError('Product not found', 404);
  }
  return product;
};

const deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    throw new ServiceError('Product not found', 404);
  }
};

module.exports = {
  getProducts,
  getCategories,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
