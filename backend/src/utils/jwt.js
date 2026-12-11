const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const ALGORITHM = 'RS256';
const ACCESS_FALLBACK = '15m';
const REFRESH_FALLBACK = '5d';
const ISSUER_FALLBACK = 'nirog-care-api';
const AUDIENCE_FALLBACK = 'nirog-care-clients';

let cachedKeySource = null;
let cachedKeys = null;
let devFallbackPair = null;
let warnedDevKeys = false;

const normalizePem = (value) => (
  typeof value === 'string' ? value.replace(/\\n/g, '\n').trim() : ''
);

const computeKeyId = (publicKeyPem) => {
  const der = crypto.createPublicKey(publicKeyPem).export({ type: 'spki', format: 'der' });
  return crypto.createHash('sha256').update(der).digest('base64url').slice(0, 16);
};

const getDevFallbackPair = () => {
  if (!devFallbackPair) {
    devFallbackPair = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
    });
  }
  if (!warnedDevKeys && process.env.NODE_ENV !== 'test') {
    warnedDevKeys = true;
    console.warn('[JWT] JWT_PRIVATE_KEY/JWT_PUBLIC_KEY not set; using ephemeral development RS256 keypair.');
  }
  return devFallbackPair;
};

const getJwtKeys = () => {
  const rawPrivate = normalizePem(process.env.JWT_PRIVATE_KEY);
  const rawPublic = normalizePem(process.env.JWT_PUBLIC_KEY);
  const rawKid = process.env.JWT_KEY_ID || '';
  const sourceSignature = `${rawPrivate}|${rawPublic}|${rawKid}`;

  if (cachedKeys && cachedKeySource === sourceSignature) {
    return cachedKeys;
  }

  let privateKey = rawPrivate;
  let publicKey = rawPublic;

  if (process.env.NODE_ENV === 'production') {
    if (!privateKey || !publicKey) {
      throw new Error('JWT_PRIVATE_KEY and JWT_PUBLIC_KEY are required in production');
    }
  } else if (!privateKey && !publicKey) {
    const pair = getDevFallbackPair();
    privateKey = pair.privateKey;
    publicKey = pair.publicKey;
  } else if (privateKey && !publicKey) {
    publicKey = crypto.createPublicKey(privateKey).export({ type: 'spki', format: 'pem' });
  } else if (!privateKey && publicKey) {
    throw new Error('JWT_PRIVATE_KEY is required when JWT_PUBLIC_KEY is set');
  }

  const kid = rawKid || computeKeyId(publicKey);
  cachedKeySource = sourceSignature;
  cachedKeys = { privateKey, publicKey, kid };
  return cachedKeys;
};

const getJwtIssuer = () => process.env.JWT_ISSUER || ISSUER_FALLBACK;
const getJwtAudience = () => process.env.JWT_AUDIENCE || AUDIENCE_FALLBACK;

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

const signToken = (payload, typ, expiresIn) => {
  const { privateKey, kid } = getJwtKeys();
  return jwt.sign(
    { ...payload, typ },
    privateKey,
    {
      algorithm: ALGORITHM,
      expiresIn,
      issuer: getJwtIssuer(),
      audience: getJwtAudience(),
      keyid: kid,
      jwtid: crypto.randomUUID()
    }
  );
};

const signAccessToken = (payload) => signToken(payload, 'access', accessTokenTtl());

const signRefreshToken = (payload) => signToken(payload, 'refresh', refreshTokenTtl());

const verifyToken = (token, options = {}) => {
  const { publicKey } = getJwtKeys();
  return jwt.verify(token, publicKey, {
    algorithms: [ALGORITHM],
    issuer: getJwtIssuer(),
    audience: getJwtAudience(),
    ...options
  });
};

const getJwks = () => {
  const { publicKey, kid } = getJwtKeys();
  const jwk = crypto.createPublicKey(publicKey).export({ format: 'jwk' });
  return {
    keys: [
      {
        ...jwk,
        kid,
        use: 'sig',
        alg: ALGORITHM
      }
    ]
  };
};

const refreshTokenMs = () => expiryToMs(refreshTokenTtl(), 5 * 24 * 60 * 60 * 1000);

module.exports = {
  ALGORITHM,
  getJwtKeys,
  getJwtIssuer,
  getJwtAudience,
  getJwks,
  signAccessToken,
  signRefreshToken,
  verifyToken,
  refreshTokenMs
};
