const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');

// @desc    Get all products with search, category, and sorting
// @route   GET /api/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res) => {
  const { search, category, sort, page = 1, limit = 40 } = req.query;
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

  return successResponse(res, {
    products,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / Number(limit))
    }
  });
});

// @desc    Get list of product categories
// @route   GET /api/products/categories
// @access  Public
exports.getCategories = asyncHandler(async (req, res) => {
  const categories = [
    { name: 'Health Supplements', count: 12, icon: 'Pill', color: 'bg-emerald-50 text-emerald-700' },
    { name: 'Personal Care', count: 10, icon: 'Sparkles', color: 'bg-blue-50 text-blue-700' },
    { name: 'Ayurvedic Products', count: 14, icon: 'Leaf', color: 'bg-teal-50 text-teal-700' },
    { name: 'Health Devices', count: 8, icon: 'Activity', color: 'bg-amber-50 text-amber-700' },
    { name: 'Medicines', count: 18, icon: 'HeartPulse', color: 'bg-rose-50 text-rose-700' }
  ];
  return successResponse(res, categories);
});

// @desc    Get product details by ID
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return errorResponse(res, 'Product not found', 404);
  }

  // Calculate saving comparison if generic exists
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

  return successResponse(res, {
    product,
    comparison
  });
});

// Partner/Admin CRUD for products
exports.createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create(req.body);
  return successResponse(res, product, 'Product created successfully', 201);
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) return errorResponse(res, 'Product not found', 404);
  return successResponse(res, product, 'Product updated successfully');
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return errorResponse(res, 'Product not found', 404);
  return successResponse(res, null, 'Product deleted successfully');
});
