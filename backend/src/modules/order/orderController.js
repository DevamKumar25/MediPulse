const orderService = require('./orderService');
const ServiceError = require('../../utils/serviceError');
const { send } = require('../../utils/controller');

// @desc    Create a new order from cart
// @route   POST /api/orders
// @access  Private (User)
exports.createOrder = send(async (req) => {
  const { items, address, paymentMethod = 'COD', couponCode } = req.body;
  const data = await orderService.createOrder({
    user: req.user,
    items,
    address,
    paymentMethod,
    couponCode
  });
  return { data, message: 'Order placed successfully', statusCode: 201 };
});

// @desc    Upload prescription to create prescription order
// @route   POST /api/orders/upload-prescription
// @access  Private (User)
exports.uploadPrescriptionOrder = send(async (req) => {
  if (!req.file) {
    throw new ServiceError('Please upload a prescription image or document', 400);
  }

  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  const data = await orderService.uploadPrescriptionOrder({
    user: req.user,
    fileUrl,
    address: req.body.address
  });
  return { data, message: 'Prescription uploaded and order created successfully', statusCode: 201 };
});

// @desc    Get current user's orders
// @route   GET /api/orders/my
// @access  Private (User)
exports.getMyOrders = send(async (req) => {
  const data = await orderService.getMyOrders(req.user._id);
  return { data };
});

// @desc    Get order details by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = send(async (req) => {
  const data = await orderService.getOrderById(req.params.id);
  return { data };
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private (Partner)
exports.updateOrderStatus = send(async (req) => {
  const data = await orderService.updateOrderStatus(req.params.id, req.body.status);
  return { data, message: 'Order status updated successfully' };
});
