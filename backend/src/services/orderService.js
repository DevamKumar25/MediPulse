const mongoose = require('mongoose');
const Product = require('../models/Product');

const MAX_QTY_PER_ITEM = 20;
const MAX_DISTINCT_LINES = 50;

class OrderValidationError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.name = 'OrderValidationError';
    this.statusCode = statusCode;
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

module.exports = {
  OrderValidationError,
  buildPricedItems,
  reserveStock,
  releaseReserved,
  restoreStockForOrder
};
