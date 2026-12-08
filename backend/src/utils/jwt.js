const jwt = require('jsonwebtoken');

const ACCESS_FALLBACK = '15m';
const REFRESH_FALLBACK = '5d';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is required');
  }
  return secret;
};

const expiryToMs = (value, fallbackMs) => {
  if (!value || typeof value !== 'string') return fallbackMs;
  const match = /^(\d+)([smhd])$/.exec(value.trim());
  if (!match) return fallbackMs;
  const amount = Number(match[1]);
  const unitMs = { s: 1000, m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 }[match[2]];
  return amount * unitMs;
};

const accessTokenTtl = () => process.env.ACCESS_TOKEN_EXPIRY || ACCESS_FALLBACK;
const refreshTokenTtl = () => process.env.REFRESH_TOKEN_EXPIRY || REFRESH_FALLBACK;

const signAccessToken = (payload) => jwt.sign(
  { ...payload, typ: 'access' },
  getJwtSecret(),
  { expiresIn: accessTokenTtl() }
);

const signRefreshToken = (payload) => jwt.sign(
  { ...payload, typ: 'refresh' },
  getJwtSecret(),
  { expiresIn: refreshTokenTtl() }
);

const verifyToken = (token, options = {}) => jwt.verify(token, getJwtSecret(), options);

const refreshTokenMs = () => expiryToMs(refreshTokenTtl(), 5 * 24 * 60 * 60 * 1000);

module.exports = {
  getJwtSecret,
  signAccessToken,
  signRefreshToken,
  verifyToken,
  refreshTokenMs
};
