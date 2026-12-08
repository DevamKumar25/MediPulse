const { refreshTokenMs } = require('./jwt');

const REFRESH_COOKIE = 'nirog_refresh';

const baseCookieOptions = () => {
  const production = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: production,
    sameSite: production ? 'none' : 'lax',
    path: '/api/auth'
  };
};

const cookieOptions = () => ({
  ...baseCookieOptions(),
  maxAge: refreshTokenMs()
});

const readCookie = (req, name) => {
  const header = req.headers.cookie;
  if (!header) return null;

  for (const part of header.split(';')) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
};

const setRefreshCookie = (res, token) => {
  res.cookie(REFRESH_COOKIE, token, cookieOptions());
};

const clearRefreshCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE, baseCookieOptions());
};

const readRefreshCookie = (req) => readCookie(req, REFRESH_COOKIE);

module.exports = {
  REFRESH_COOKIE,
  setRefreshCookie,
  clearRefreshCookie,
  readRefreshCookie
};
