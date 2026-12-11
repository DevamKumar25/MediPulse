const mongoose = require('mongoose');

const idempotencyKeySchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255
    },
    userScope: {
      type: String,
      required: true,
      trim: true
    },
    route: {
      type: String,
      required: true,
      trim: true
    },
    requestHash: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['in_progress', 'completed'],
      default: 'in_progress',
      required: true
    },
    responseStatus: {
      type: Number,
      default: null
    },
    responseBody: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    expiresAt: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

idempotencyKeySchema.index(
  { userScope: 1, route: 1, key: 1 },
  { unique: true, name: 'idx_idempotency_user_route_key' }
);

idempotencyKeySchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, name: 'idx_idempotency_ttl' }
);

module.exports = mongoose.model('IdempotencyKey', idempotencyKeySchema);
