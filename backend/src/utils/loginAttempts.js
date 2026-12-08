const ServiceError = require('./serviceError');

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;
const attempts = new Map();

const bucket = (email) => {
  const key = String(email || '').toLowerCase().trim();
  if (!key) return null;

  const now = Date.now();
  let row = attempts.get(key);
  if (!row || row.resetAt <= now) {
    row = { count: 0, resetAt: now + WINDOW_MS };
    attempts.set(key, row);
  }
  return row;
};

const assertLoginAllowed = (email) => {
  const row = bucket(email);
  if (row && row.count >= MAX_FAILURES) {
    throw new ServiceError(
      'Too many failed attempts for this account. Try again after 15 minutes.',
      429,
      'LOGIN_LOCKED'
    );
  }
};

const recordLoginFailure = (email) => {
  const row = bucket(email);
  if (row) row.count += 1;
};

const clearLoginFailures = (email) => {
  const key = String(email || '').toLowerCase().trim();
  if (key) attempts.delete(key);
};

module.exports = { assertLoginAllowed, recordLoginFailure, clearLoginFailures };
