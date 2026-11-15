const mongoose = require('mongoose');
const Order = require('../models/Order');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');
const { successResponse, errorResponse } = require('../utils/response');
const { emitToUser } = require('../sockets/socket');

// @desc    Create a new order from cart
// @route   POST /api/orders
// @access  Private (User)
exports.createOrder = asyncHandler(async (req, res) => {
  const { items, address, paymentMethod = 'COD' } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return errorResponse(res, 'Cart is empty', 400);
  }

  if (!address || !address.fullName || !address.street || !address.pincode) {
    return errorResponse(res, 'Please provide complete delivery address', 400);
  }

  // Sanitize items (clean synthetic generic product IDs to prevent BSON ObjectId casting errors)
  const sanitizedItems = items.map(item => {
    let prodId = item.product;
    const isGeneric = Boolean(item.isGeneric || (typeof prodId === 'string' && prodId.endsWith('-generic')));
    if (typeof prodId === 'string' && prodId.endsWith('-generic')) {
      prodId = prodId.replace('-generic', '');
    }
    const isValid = prodId && mongoose.Types.ObjectId.isValid(prodId);
    return {
      ...item,
      product: isValid ? new mongoose.Types.ObjectId(prodId) : undefined,
      isGeneric
    };
  });

  let mrpTotal = 0;
  let subtotal = 0;

    sanitizedItems.forEach(item => {
      const qty = item.quantity || 1;
      subtotal += item.price * qty;
      mrpTotal += (item.mrp || Math.round(item.price * 1.22)) * qty;
    });

    const discount = Math.max(0, mrpTotal - subtotal);
    // Member benefit: extra 5% discount
    const isMember = Boolean(req.user.isMember);
    const memberDiscount = isMember ? Math.round(subtotal * 0.05) : 0;
    const delivery = 0; // Free Delivery for all!
    const total = Math.max(0, subtotal - memberDiscount + delivery);

    const count = await Order.countDocuments();
    const orderNo = 'ORD-' + (10001 + count);

    const order = await Order.create({
      orderNo,
      user: req.user._id,
      items: sanitizedItems,
      address,
      totals: {
        mrp: mrpTotal,
        discount,
        memberDiscount,
        delivery,
        total
      },
      status: 'placed',
      paymentMethod,
      isPaid: paymentMethod === 'Online Mock',
      orderType: 'standard'
    });

    // Notify user
    const notification = await Notification.create({
      recipient: req.user._id,
      type: 'order',
      title: 'Order Placed Successfully',
      message: `Your order #${order.orderNo} for ₹${total} has been placed. We're preparing your package!`,
      link: `/app/orders`
    });

    emitToUser(req.user._id.toString(), 'order:statusChanged', { order, notification });

    return successResponse(res, order, 'Order placed successfully', 201);
  });

  // @desc    Upload prescription to create prescription order
  // @route   POST /api/orders/upload-prescription
  // @access  Private (User)
  exports.uploadPrescriptionOrder = asyncHandler(async (req, res) => {
    if (!req.file) {
      return errorResponse(res, 'Please upload a prescription image or document', 400);
    }

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    const { notes, address } = req.body;

    const count = await Order.countDocuments();
    const orderNo = 'RX-ORD-' + (10001 + count);

    let parsedAddress = {
      fullName: req.user.name,
      phone: req.user.phone || '+91 98765 43210',
      street: '',
      city: req.user.city || 'New Delhi',
      pincode: '110001'
    };

    if (address) {
      try {
        parsedAddress = typeof address === 'string' ? JSON.parse(address) : address;
      } catch {
        // keep default
      }
    }

    const order = await Order.create({
      orderNo,
      user: req.user._id,
      items: [{
        name: 'Prescription Order (Medicines to be verified by Pharmacist)',
        price: 0,
        quantity: 1,
        image: fileUrl
      }],
      address: parsedAddress,
      totals: {
        mrp: 0,
        discount: 0,
        memberDiscount: 0,
        delivery: 0,
        total: 0
      },
      status: 'placed',
      paymentMethod: 'COD',
      isPaid: false,
      prescriptionFile: fileUrl,
      orderType: 'prescription_order'
    });

    const notification = await Notification.create({
      recipient: req.user._id,
      type: 'order',
      title: 'Prescription Uploaded',
      message: `Your prescription order #${order.orderNo} is received. Our registered pharmacist will review it and call you shortly.`,
      link: `/app/orders`
    });

    emitToUser(req.user._id.toString(), 'order:statusChanged', { order, notification });

    return successResponse(res, order, 'Prescription uploaded and order created successfully', 201);
  });

  // @desc    Get current user's orders
  // @route   GET /api/orders/my
  // @access  Private (User)
  exports.getMyOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return successResponse(res, orders);
  });

  // @desc    Get order details by ID
  // @route   GET /api/orders/:id
  // @access  Private
  exports.getOrderById = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return errorResponse(res, 'Order not found', 404);
    }

    return successResponse(res, order);
  });

  // @desc    Update order status
  // @route   PUT /api/orders/:id/status
  // @access  Private (Partner)
  exports.updateOrderStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) {
      return errorResponse(res, 'Order not found', 404);
    }

    order.status = status;
    if (status === 'delivered') {
      order.isPaid = true;
    }
    await order.save();

    const notification = await Notification.create({
      recipient: order.user,
      type: 'order',
      title: `Order Update: ${status.toUpperCase()}`,
      message: `Your order #${order.orderNo} is now ${status}.`,
      link: `/app/orders`
    });

    emitToUser(order.user.toString(), 'order:statusChanged', { order, notification });
    emitToUser(order.user.toString(), 'notification:new', notification);

    return successResponse(res, order, 'Order status updated successfully');
  });
