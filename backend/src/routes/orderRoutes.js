const express = require('express');
const router = express.Router();
const {
  createOrder,
  uploadPrescriptionOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.post('/', createOrder);
router.post('/upload-prescription', upload.single('prescription'), uploadPrescriptionOrder);
router.get('/my', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', authorize('partner'), updateOrderStatus);

module.exports = router;
