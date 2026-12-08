const mongoose = require('mongoose');
const Product = require('../../models/Product');
const Coupon = require('../../models/Coupon');
const CouponRedemption = require('../../models/CouponRedemption');
const Order = require('../../models/Order');
const Notification = require('../../models/Notification');
const { emitToUser } = require('../../sockets/socket');
const ServiceError = require('../../utils/serviceError');

const MAX_QTY_PER_ITEM = 20;
const MAX_DISTINCT_LINES = 50;
const ALLOWED_PAYMENT_METHODS = ['COD', 'Online Mock'];
const ORDER_STATUSES = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];

class OrderValidationError extends ServiceError {
  constructor(message, statusCode = 400) {
    super(message, statusCode);
    this.name = 'OrderValidationError';
  }
}

/**
 * Cart lines arrive from the client as { product, quantity, isGeneric }.
 * The synthetic "<id>-generic" suffix used by the UI is normalised here.
 * Everything else the client sends (price, mrp, name, image) is IGNORED.
 */
const normalizeRequestedLines = (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new OrderValidationError('Cart is empty');
  }
  if (rawItems.length > MAX_DISTINCT_LINES) {
    throw new OrderValidationError(`Too many items in one order (max ${MAX_DISTINCT_LINES})`);
  }

  // Merge duplicates so stock is reserved once per (product, variant)
  const merged = new Map();

  for (const raw of rawItems) {
    let productId = raw && raw.product;
    let isGeneric = Boolean(raw && raw.isGeneric);

    if (typeof productId === 'string' && productId.endsWith('-generic')) {
      productId = productId.slice(0, -'-generic'.length);
      isGeneric = true;
    }

    if (!productId || !mongoose.Types.ObjectId.isValid(String(productId))) {
      throw new OrderValidationError('Cart contains an invalid product');
    }

    const quantity = Number(raw.quantity === undefined ? 1 : raw.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new OrderValidationError('Item quantity must be a whole number of at least 1');
    }

    const key = `${productId}:${isGeneric ? 'g' : 'b'}`;
    const existing = merged.get(key);
    if (existing) {
      existing.quantity += quantity;
    } else {
      merged.set(key, { productId: String(productId), isGeneric, quantity });
    }
  }

  const lines = Array.from(merged.values());
  for (const line of lines) {
    if (line.quantity > MAX_QTY_PER_ITEM) {
      throw new OrderValidationError(`You can order at most ${MAX_QTY_PER_ITEM} units of a single item`);
    }
  }
  return lines;
};

/**
 * Loads authoritative product data from MongoDB and builds priced order items.
 * Enforces: product exists, prescription gate, generic availability.
 */
const buildPricedItems = async (rawItems) => {
  const lines = normalizeRequestedLines(rawItems);

  const ids = [...new Set(lines.map((l) => l.productId))];
  const products = await Product.find({ _id: { $in: ids } });
  const productById = new Map(products.map((p) => [p._id.toString(), p]));

  const rxBlocked = [];
  const items = [];
  let mrpTotal = 0;
  let subtotal = 0;

  for (const line of lines) {
    const product = productById.get(line.productId);
    if (!product) {
      throw new OrderValidationError('One or more products in your cart are no longer available', 404);
    }

    if (product.prescriptionRequired) {
      rxBlocked.push(product.name);
      continue;
    }

    let unitPrice;
    let unitMrp;
    let name;

    if (line.isGeneric) {
      if (!product.generic || !product.generic.name || !(product.generic.price > 0)) {
        throw new OrderValidationError(`No generic alternative is available for "${product.name}"`);
      }
      unitPrice = product.generic.price;
      unitMrp = product.price; // generic is compared against the branded selling price
      name = product.generic.name;
    } else {
      unitPrice = product.price;
      unitMrp = product.mrp || product.price;
      name = product.name;
    }

    subtotal += unitPrice * line.quantity;
    mrpTotal += Math.max(unitMrp, unitPrice) * line.quantity;

    items.push({
      product: product._id,
      name,
      price: unitPrice,
      quantity: line.quantity,
      image: product.image,
      isGeneric: line.isGeneric
    });
  }

  if (rxBlocked.length > 0) {
    throw new OrderValidationError(
      `Prescription required for: ${rxBlocked.join(', ')}. ` +
        'Please remove these items and use "Order with Prescription" to upload a valid prescription.',
      403
    );
  }

  return { items, subtotal, mrpTotal };
};

/**
 * Atomically reserves stock. Each decrement is a single conditional update
 * ({ stock >= qty } + $inc), so two concurrent buyers can never oversell.
 * Stock is aggregated per product (branded + generic variants share stock).
 * If any line fails, everything reserved so far is rolled back.
 */
const reserveStock = async (items) => {
  const qtyByProduct = new Map();
  for (const item of items) {
    const key = item.product.toString();
    qtyByProduct.set(key, (qtyByProduct.get(key) || 0) + item.quantity);
  }

  const reserved = [];
  try {
    for (const [productId, qty] of qtyByProduct) {
      const updated = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );

      if (!updated) {
        const current = await Product.findById(productId).select('name stock');
        const label = current ? current.name : 'an item';
        const available = current ? Math.max(0, current.stock) : 0;
        throw new OrderValidationError(
          available === 0
            ? `"${label}" is out of stock`
            : `Only ${available} unit(s) of "${label}" left in stock`,
          409
        );
      }
      reserved.push({ productId, qty });
    }
  } catch (err) {
    await releaseReserved(reserved);
    throw err;
  }

  return reserved;
};

const releaseReserved = async (reserved) => {
  await Promise.all(
    reserved.map(({ productId, qty }) =>
      Product.updateOne({ _id: productId }, { $inc: { stock: qty } }).catch((e) =>
        console.error(`[OrderService] Failed to restore stock for ${productId}:`, e.message)
      )
    )
  );
};

/** Restore stock for the product lines of an existing order (used on cancellation). */
const restoreStockForOrder = async (order) => {
  const qtyByProduct = new Map();
  for (const item of order.items || []) {
    if (!item.product) continue;
    const key = item.product.toString();
    qtyByProduct.set(key, (qtyByProduct.get(key) || 0) + (item.quantity || 0));
  }
  await releaseReserved(
    Array.from(qtyByProduct, ([productId, qty]) => ({ productId, qty })).filter((r) => r.qty > 0)
  );
};

/**
 * Loads a coupon from the DB and computes the discount against a trusted amount.
 * Client-supplied discountPercent / discountAmount are never trusted.
 * @param {string|null} code
 * @param {number} orderAmount - server subtotal (before member/coupon)
 * @param {string|ObjectId} userId - for per-user redemption limits
 * @param {{ recordUsage?: boolean, orderId?: ObjectId }} options
 *   When recordUsage=true (checkout), increments usedCount and writes CouponRedemption.
 *   When false (preview via /coupons/apply), only validates.
 */
const resolveCouponDiscount = async (code, orderAmount, userId, options = {}) => {
  const { recordUsage = false, orderId = null } = options;

  if (!code || !String(code).trim()) {
    return { couponDiscount: 0, couponSnapshot: null, couponDoc: null };
  }

  const normalized = String(code).trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalized, isActive: true });
  if (!coupon) {
    throw new OrderValidationError('Invalid or inactive coupon code');
  }

  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    throw new OrderValidationError('This coupon has expired');
  }

  const amount = Number(orderAmount) || 0;
  if (amount < (coupon.minOrderValue || 0)) {
    throw new OrderValidationError(
      `This coupon requires a minimum order value of ₹${coupon.minOrderValue}`
    );
  }

  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    throw new OrderValidationError('This coupon has reached its usage limit');
  }

  if (userId && coupon.perUserLimit != null) {
    const userUses = await CouponRedemption.countDocuments({
      coupon: coupon._id,
      user: userId
    });
    if (userUses >= coupon.perUserLimit) {
      throw new OrderValidationError(
        `You have already used coupon ${coupon.code} the maximum number of times`
      );
    }
  }

  let couponDiscount = Math.round((amount * coupon.discountPercent) / 100);
  if (coupon.maxDiscount != null && couponDiscount > coupon.maxDiscount) {
    couponDiscount = coupon.maxDiscount;
  }
  couponDiscount = Math.max(0, Math.min(couponDiscount, amount));

  const couponSnapshot = {
    code: coupon.code,
    discountPercent: coupon.discountPercent,
    discountAmount: couponDiscount
  };

  if (recordUsage) {
    if (!orderId) {
      throw new Error('orderId is required when recording coupon usage');
    }

    const bumpFilter = { _id: coupon._id, isActive: true };
    if (coupon.usageLimit != null) {
      bumpFilter.usedCount = { $lt: coupon.usageLimit };
    }

    const bumped = await Coupon.findOneAndUpdate(
      bumpFilter,
      { $inc: { usedCount: 1 } },
      { new: true }
    );
    if (!bumped) {
      throw new OrderValidationError('This coupon has reached its usage limit', 409);
    }

    try {
      await CouponRedemption.create({
        coupon: coupon._id,
        code: coupon.code,
        user: userId,
        order: orderId,
        discountAmount: couponDiscount
      });
    } catch (err) {
      await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: -1 } }).catch(() => {});
      if (err && err.code === 11000) {
        throw new OrderValidationError('Coupon already applied to this order', 409);
      }
      throw err;
    }
  }

  return { couponDiscount, couponSnapshot, couponDoc: coupon };
};

const createOrder = async ({ user, items, address, paymentMethod = 'COD', couponCode }) => {
  if (!address || !address.fullName || !address.street || !address.pincode) {
    throw new ServiceError('Please provide complete delivery address', 400);
  }

  if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
    throw new ServiceError('Unsupported payment method', 400);
  }

  const safeAddress = {
    fullName: String(address.fullName).trim(),
    phone: String(address.phone || '').trim(),
    street: String(address.street).trim(),
    city: String(address.city || 'New Delhi').trim(),
    pincode: String(address.pincode).trim()
  };

  let pricedItems;
  let reserved = [];
  let order;
  let total;

  try {
    const priced = await buildPricedItems(items);
    pricedItems = priced.items;

    const { subtotal, mrpTotal } = priced;
    const discount = Math.max(0, mrpTotal - subtotal);
    const memberDiscount = user.isMember ? Math.round(subtotal * 0.05) : 0;
    const delivery = 0;

    const { couponDiscount, couponSnapshot } = await resolveCouponDiscount(
      couponCode,
      subtotal,
      user._id,
      { recordUsage: false }
    );

    total = Math.max(0, subtotal - memberDiscount - couponDiscount + delivery);

    reserved = await reserveStock(pricedItems);

    const count = await Order.countDocuments();
    const orderNo = 'ORD-' + (10001 + count);

    order = await Order.create({
      orderNo,
      user: user._id,
      items: pricedItems,
      address: safeAddress,
      totals: {
        mrp: mrpTotal,
        discount,
        memberDiscount,
        couponDiscount,
        delivery,
        total
      },
      coupon: couponSnapshot || { code: '', discountPercent: 0, discountAmount: 0 },
      status: 'placed',
      paymentMethod,
      isPaid: paymentMethod === 'Online Mock',
      orderType: 'standard'
    });

    if (couponSnapshot) {
      await resolveCouponDiscount(couponCode, subtotal, user._id, {
        recordUsage: true,
        orderId: order._id
      });
    }
  } catch (err) {
    if (reserved.length > 0) {
      await releaseReserved(reserved);
    }
    if (order && order._id) {
      try {
        await Order.findByIdAndDelete(order._id);
      } catch (_) { /* ignore */ }
    }
    throw err;
  }

  const notification = await Notification.create({
    recipient: user._id,
    type: 'order',
    title: 'Order Placed Successfully',
    message: `Your order #${order.orderNo} for ₹${total} has been placed. We're preparing your package!`,
    link: `/app/orders`
  });

  emitToUser(user._id.toString(), 'order:statusChanged', { order, notification });

  return order;
};

const uploadPrescriptionOrder = async ({ user, fileUrl, address }) => {
  const count = await Order.countDocuments();
  const orderNo = 'RX-ORD-' + (10001 + count);

  let parsedAddress = {
    fullName: user.name,
    phone: user.phone || '+91 98765 43210',
    street: '',
    city: user.city || 'New Delhi',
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
    user: user._id,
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
    recipient: user._id,
    type: 'order',
    title: 'Prescription Uploaded',
    message: `Your prescription order #${order.orderNo} is received. Our registered pharmacist will review it and call you shortly.`,
    link: `/app/orders`
  });

  emitToUser(user._id.toString(), 'order:statusChanged', { order, notification });

  return order;
};

const getMyOrders = async (userId) => {
  return Order.find({ user: userId }).sort({ createdAt: -1 });
};

const getOrderById = async (id) => {
  const order = await Order.findById(id);
  if (!order) {
    throw new ServiceError('Order not found', 404);
  }
  return order;
};

const updateOrderStatus = async (id, status) => {
  const order = await Order.findById(id);
  if (!order) {
    throw new ServiceError('Order not found', 404);
  }

  if (!ORDER_STATUSES.includes(status)) {
    throw new ServiceError('Invalid order status', 400);
  }

  if (order.status === 'cancelled' && status !== 'cancelled') {
    throw new ServiceError('A cancelled order cannot be reopened', 409);
  }
  if (order.status === 'delivered' && status === 'cancelled') {
    throw new ServiceError('A delivered order cannot be cancelled', 409);
  }

  const becomingCancelled = status === 'cancelled' && order.status !== 'cancelled';

  order.status = status;
  if (status === 'delivered') {
    order.isPaid = true;
  }
  await order.save();

  if (becomingCancelled) {
    await restoreStockForOrder(order);
  }

  const notification = await Notification.create({
    recipient: order.user,
    type: 'order',
    title: `Order Update: ${status.toUpperCase()}`,
    message: `Your order #${order.orderNo} is now ${status}.`,
    link: `/app/orders`
  });

  emitToUser(order.user.toString(), 'order:statusChanged', { order, notification });
  emitToUser(order.user.toString(), 'notification:new', notification);

  return order;
};

module.exports = {
  OrderValidationError,
  buildPricedItems,
  reserveStock,
  releaseReserved,
  restoreStockForOrder,
  resolveCouponDiscount,
  createOrder,
  uploadPrescriptionOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus
};
