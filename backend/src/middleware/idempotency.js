const crypto = require('crypto');
const IdempotencyKey = require('../models/IdempotencyKey');
const { errorResponse } = require('../utils/response');

const DEFAULT_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_STALE_LOCK_MS = 2 * 60 * 1000;
const MAX_KEY_LENGTH = 255;

/**
 * Deterministic JSON serialization so equivalent payloads with different key
 * insertion orders produce the same SHA-256 hash.
 */
const canonicalStringify = (value) => {
  if (value === null || value === undefined) {
    return 'null';
  }
  if (typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (typeof value.toJSON === 'function') {
    return canonicalStringify(value.toJSON());
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(',')}]`;
  }
  const keys = Object.keys(value)
    .filter((k) => value[k] !== undefined)
    .sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`)
    .join(',')}}`;
};

const hashRequest = (req) => {
  const payload = {
    body: req.body ?? null,
    query: req.query ?? null
  };
  return crypto
    .createHash('sha256')
    .update(canonicalStringify(payload))
    .digest('hex');
};

const buildRouteScope = (req) => {
  const rawPath = `${req.baseUrl || ''}${req.path || ''}` || '/';
  const normalizedPath = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath;
  return `${req.method.toUpperCase()}:${normalizedPath}`;
};

const buildUserScope = (req) => {
  if (req.user && req.user._id) {
    return `user:${req.user._id.toString()}`;
  }
  return `anon:${req.ip || 'unknown'}`;
};

const acquireOrReplay = async ({ key, userScope, route, requestHash, ttlMs, staleLockMs }) => {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const expiresAt = new Date(Date.now() + ttlMs);
    try {
      const record = await IdempotencyKey.create({
        key,
        userScope,
        route,
        requestHash,
        status: 'in_progress',
        expiresAt
      });
      return { action: 'execute', record };
    } catch (err) {
      if (err?.code !== 11000) {
        throw err;
      }

      const existing = await IdempotencyKey.findOne({ userScope, route, key });
      if (!existing) {
        continue;
      }

      const now = Date.now();
      const isExpired = existing.expiresAt && existing.expiresAt.getTime() <= now;
      const isStaleInProgress =
        existing.status === 'in_progress' &&
        existing.updatedAt &&
        now - existing.updatedAt.getTime() > staleLockMs;

      if (isExpired || isStaleInProgress) {
        await IdempotencyKey.deleteOne({ _id: existing._id });
        continue;
      }

      if (existing.requestHash !== requestHash) {
        return { action: 'mismatch' };
      }

      if (existing.status === 'in_progress') {
        return { action: 'in_progress' };
      }

      return { action: 'replay', record: existing };
    }
  }

  return { action: 'in_progress' };
};

/**
 * Express middleware enforcing idempotency via the `Idempotency-Key` header,
 * scoped to (user, HTTP method + route) and backed by MongoDB.
 */
const idempotency = ({
  required = false,
  ttlMs = DEFAULT_TTL_MS,
  staleLockMs = DEFAULT_STALE_LOCK_MS,
  methods = ['POST']
} = {}) => {
  const allowedMethods = new Set(methods.map((m) => m.toUpperCase()));

  return async (req, res, next) => {
    if (!allowedMethods.has(req.method.toUpperCase())) {
      return next();
    }

    const rawKey = req.get('Idempotency-Key');
    if (rawKey === undefined) {
      if (required) {
        return errorResponse(
          res,
          'Idempotency-Key header is required for this request.',
          400,
          null,
          'IDEMPOTENCY_KEY_REQUIRED'
        );
      }
      return next();
    }

    const key = String(rawKey).trim();
    if (!key || key.length > MAX_KEY_LENGTH) {
      return errorResponse(
        res,
        `Idempotency-Key header must be a non-empty string of at most ${MAX_KEY_LENGTH} characters.`,
        400,
        null,
        'INVALID_IDEMPOTENCY_KEY'
      );
    }

    const userScope = buildUserScope(req);
    const route = buildRouteScope(req);
    const requestHash = hashRequest(req);

    try {
      const outcome = await acquireOrReplay({
        key,
        userScope,
        route,
        requestHash,
        ttlMs,
        staleLockMs
      });

      if (outcome.action === 'mismatch') {
        return errorResponse(
          res,
          'Idempotency-Key cannot be reused with a different request payload.',
          422,
          null,
          'IDEMPOTENCY_KEY_REUSED'
        );
      }

      if (outcome.action === 'in_progress') {
        res.set('Retry-After', '2');
        return errorResponse(
          res,
          'A request with this Idempotency-Key is currently being processed. Please retry shortly.',
          409,
          null,
          'IDEMPOTENCY_IN_PROGRESS'
        );
      }

      if (outcome.action === 'replay') {
        res.set('Idempotency-Key', key);
        res.set('X-Idempotent-Replayed', 'true');
        return res.status(outcome.record.responseStatus || 200).json(outcome.record.responseBody);
      }

      const recordId = outcome.record._id;
      const originalJson = res.json.bind(res);
      let settled = false;

      res.on('close', () => {
        if (!settled && !res.writableEnded) {
          settled = true;
          IdempotencyKey.deleteOne({ _id: recordId }).catch(() => {});
        }
      });

      res.json = (body) => {
        if (settled) {
          return originalJson(body);
        }
        settled = true;

        const statusCode = res.statusCode || 200;
        const persistPromise =
          statusCode >= 200 && statusCode < 300
            ? IdempotencyKey.updateOne(
                { _id: recordId },
                {
                  $set: {
                    status: 'completed',
                    responseStatus: statusCode,
                    responseBody: body
                  }
                }
              )
            : IdempotencyKey.deleteOne({ _id: recordId });

        persistPromise
          .catch((err) => {
            console.error('[Idempotency] Failed to persist response:', err.message);
          })
          .finally(() => {
            res.set('Idempotency-Key', key);
            originalJson(body);
          });

        return res;
      };

      return next();
    } catch (err) {
      return next(err);
    }
  };
};

module.exports = { idempotency, canonicalStringify };
