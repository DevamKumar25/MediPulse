const express = require('express');
const router = express.Router();
const {
  getProducts,
  getCategories,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} = require('./productController');
const { protect, authorize } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', getProductById);

router.post('/', protect, authorize('partner'), idempotency(), createProduct);
router.put('/:id', protect, authorize('partner'), updateProduct);
router.delete('/:id', protect, authorize('partner'), deleteProduct);

module.exports = router;
