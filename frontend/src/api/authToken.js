let accessToken = null;
const listeners = new Set();

export const getAccessToken = () => accessToken;

export const setAccessToken = (token) => {
  accessToken = token || null;
  listeners.forEach((listener) => listener(accessToken));
};

export const onAccessToken = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
