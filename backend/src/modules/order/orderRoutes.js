const express = require('express');
const router = express.Router();
const {
  createOrder,
  uploadPrescriptionOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus
} = require('./orderController');
const { protect, authorize } = require('../../middleware/auth');
const { idempotency } = require('../../middleware/idempotency');
const upload = require('../../middleware/upload');

router.use(protect);

router.post('/', idempotency(), createOrder);
router.post('/upload-prescription', idempotency(), upload.single('prescription'), uploadPrescriptionOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', authorize('partner'), updateOrderStatus);

module.exports = router;
