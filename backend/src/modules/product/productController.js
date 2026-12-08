const productService = require('./productService');
const { send } = require('../../utils/controller');

// @desc    Get all products with search, category, and sorting
// @route   GET /api/products
// @access  Public
exports.getProducts = send(async (req) => {
  const data = await productService.getProducts(req.query);
  return { data };
});

// @desc    Get list of product categories
// @route   GET /api/products/categories
// @access  Public
exports.getCategories = send(async () => {
  const data = await productService.getCategories();
  return { data };
});

// @desc    Get product details by ID
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = send(async (req) => {
  const data = await productService.getProductById(req.params.id);
  return { data };
});

// Partner/Admin CRUD for products
exports.createProduct = send(async (req) => {
  const data = await productService.createProduct(req.body);
  return { data, message: 'Product created successfully', statusCode: 201 };
});

exports.updateProduct = send(async (req) => {
  const data = await productService.updateProduct(req.params.id, req.body);
  return { data, message: 'Product updated successfully' };
});

exports.deleteProduct = send(async (req) => {
  await productService.deleteProduct(req.params.id);
  return { data: null, message: 'Product deleted successfully' };
});
