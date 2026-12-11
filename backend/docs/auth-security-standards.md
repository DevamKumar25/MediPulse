# Authentication flow

**Product:** Nirog Care (MediPulse)  
**Last updated:** 2026-12-11  
**Status:** Current architecture

Sign-in uses short-lived asymmetric `RS256` access tokens stored in browser memory, paired with rotating `HttpOnly` refresh cookies (`nirog_refresh`) backed by server-side `UserSession` records. Every protected request checks the `RS256` signature (`iss`, `aud`, `exp`), the `User` status, and whether the session is still active.

Roles are `user` (patient) and `partner` (doctor). The role is read from the user document, not from the token.

## Why these controls exist (Industry Standards)

- **Asymmetric `RS256` + JWKS (RFC 7515 / RFC 7517 / RFC 7519):** Only the auth layer holds `JWT_PRIVATE_KEY` to mint tokens; internal services, Socket.IO, or future OIDC/microservice consumers verify tokens with `JWT_PUBLIC_KEY` or `GET /.well-known/jwks.json` without sharing a signing secret. Enforcing `iss`, `aud`, and `algorithms: ['RS256']` blocks token-substitution and `alg` confusion attacks.
- **Refresh Token Rotation + Reuse Detection (OAuth 2.0 Security BCP / RFC 9700):** Each `POST /api/auth/refresh` issues a new `jti`-tagged refresh token and atomically replaces its SHA-256 hash in `UserSession`. If a stolen or previously rotated refresh token is replayed, the hash mismatch immediately terminates the entire session (`isActive: false`).
- **Single-Flight Client Refresh:** `AuthContext` and `axios` share one in-flight `refreshAccessToken()` promise so React `<StrictMode>` double-mounts and concurrent `401` responses send only one refresh request and never trigger false reuse termination.

---

## Where the pieces live

| Layer | File | Job |
|---|---|---|
| Login and register screens | `frontend/src/pages/public/LoginPage.jsx`, `RegisterPage.jsx` | Collect email, password, and role tab. Register also runs the password checker before submit. |
| Session in the React tree | `frontend/src/context/AuthContext.jsx` | Holds `user`, `doctor`, and the access token for this tab. Restores them via single-flight refresh after a reload. |
| Access token store | `frontend/src/api/authToken.js` | Module memory only. Not `localStorage`. |
| HTTP client | `frontend/src/api/axios.js` | Sends `Authorization: Bearer` and `withCredentials: true`. Deduplicates concurrent `401` refreshes via single-flight `refreshAccessToken`. |
| Page guard | `frontend/src/components/common/ProtectedRoute.jsx` | Waits for restore, then allows `user` into `/app` and `partner` into `/partner`. |
| Realtime | `frontend/src/context/SocketContext.jsx` | Opens Socket.IO with `auth: { token }` after the user is loaded. |
| Routes | `backend/src/modules/auth/authRoutes.js` | `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `GET /me`. |
| JWKS discovery | `backend/src/app.js` | `GET /.well-known/jwks.json` exposes the active RSA public key (`kid`, `use: "sig"`, `alg: "RS256"`). |
| Cookie | `backend/src/utils/authCookie.js` | Sets and reads `nirog_refresh`. |
| Tokens | `backend/src/utils/jwt.js` | Signs with `RS256` (`JWT_PRIVATE_KEY`), verifies with `JWT_PUBLIC_KEY`, enforces `iss` and `aud`, and exports JWKS. |
| Sessions | `backend/src/models/UserSession.js` | One row per login. Stores the SHA-256 hash of the refresh token. |
| Gate | `backend/src/middleware/auth.js` | `protect`, `authorize`, and `authenticateToken`. Socket.IO uses the same function. |
| Passwords | `backend/src/utils/passwordValidator.js` and `backend/src/models/User.js` | Strength rules, bcrypt cost 10, `status`. |
| Login lock | `backend/src/app.js` and `backend/src/utils/loginAttempts.js` | 10 failures per 15 minutes per IP, and per email. |

---

## The two credentials

Both tokens are signed asymmetrically with **`RS256`**, carry a **`kid`** header matching `GET /.well-known/jwks.json`, and include **`iss`** (`JWT_ISSUER`, default `nirog-care-api`), **`aud`** (`JWT_AUDIENCE`, default `nirog-care-clients`), and a unique **`jti`** per issued token.

**Access token** (JSON body, then memory)

```json
{
  "id": "<userId>",
  "sid": "<sessionId>",
  "typ": "access",
  "iss": "nirog-care-api",
  "aud": "nirog-care-clients",
  "jti": "<uuid>",
  "iat": 0,
  "exp": 0
}
```

Default life is `15m` (`ACCESS_TOKEN_EXPIRY`). The API accepts it only as `Authorization: Bearer`. It is not stored in `localStorage` and not put in the query string.

**Refresh token** (cookie only)

```json
{
  "id": "<userId>",
  "sid": "<sessionId>",
  "typ": "refresh",
  "iss": "nirog-care-api",
  "aud": "nirog-care-clients",
  "jti": "<uuid>",
  "iat": 0,
  "exp": 0
}
```

Default life is `5d` (`REFRESH_TOKEN_EXPIRY`). The controller deletes it from the JSON body and sets:

```http
Set-Cookie: nirog_refresh=<jwt>; HttpOnly; Path=/api/auth; Max-Age=<refresh lifetime>
```

`HttpOnly` means page script cannot read `document.cookie`. The browser attaches the cookie only to `/api/auth/*` (`/login`, `/register`, `/refresh`, `/logout`). In development the cookie is `SameSite=Lax` and not `Secure`. In production it is `Secure` and `SameSite=None`.

The database stores `sha256(refreshToken)`, not the raw JWT. Every `POST /api/auth/refresh` rotates the refresh token and replaces that hash. A refresh JWT whose hash does not match the stored hash (including any previously rotated token) immediately deactivates the entire session.

---

## Login

```text
LoginPage
  |  POST /api/auth/login  { email, password, role }
  |  withCredentials: true
  v
authLimiter (10 failed attempts / 15 min / IP)
  v
authService.login
  |  email lock: 10 failures / 15 min  -> 429 LOGIN_LOCKED
  |  unknown email or bad password     -> 401 Invalid email or password
  |  status disabled or deleted        -> 401 ACCOUNT_DISABLED / ACCOUNT_DELETED
  |  role tab does not match account   -> 403
  |  bcrypt.compare on the hash
  |  create UserSession, sign both tokens
  v
Response
  |  JSON: { user, doctor, token }     token = access token
  |  Set-Cookie: nirog_refresh
  v
AuthContext
  |  setAccessToken(token) in memory
  |  setUser / setDoctor
  v
Navigate to /app (patient) or /partner/dashboard (doctor)
```

Register is the same session step after the password checker and user create. A non-`partner` role is saved as `user`. The password hash is removed before the user object is returned (`select: false` plus `toPublicUser`).

Each successful login creates a new session. An older session on another device stays active until it expires, that device logs out, or the password is changed.

---

## Reload and refresh rotation

Memory is empty after a refresh. `AuthContext` calls `refreshAccessToken()` once on startup (shared single-flight promise with `axios.js` so React StrictMode double-mounts and concurrent `401` retries only send one `POST /api/auth/refresh`):

1. `POST /api/auth/refresh`. The browser sends `nirog_refresh` because of `withCredentials`.
2. The server verifies the refresh JWT (`RS256`, `iss`, `aud`, `typ: refresh`), loads `UserSession`, and checks `isActive`, `expiresAt`, `sha256(refreshToken) === session.refreshTokenHash`, and `user.status`.
3. If an old or mismatched refresh token is presented (`refreshTokenHash` mismatch), the server sets `isActive: false`, clears `nirog_refresh`, and returns `401 SESSION_TERMINATED`.
4. Otherwise, it mints a new access token and a new refresh token (with a fresh `jti`), atomically updates `UserSession` (`refreshTokenHash`, `lastActivity`, `expiresAt`) guarded by the previous hash, sets the new `nirog_refresh` cookie, and returns the new access token.
5. The app stores that access token and calls `GET /api/auth/me`.
6. `user` and `doctor` are set. `isAuthenticated` is true only when both the token and the user exist.

While this runs, `ProtectedRoute` shows “Verifying session…”. If refresh or `/me` fails, memory is cleared and a protected page redirects to `/login`.

---

## A protected API call

```text
Page calls api.get('/orders/my')
  v
axios request interceptor
  |  Authorization: Bearer <access token from memory>
  v
protect  (middleware/auth.js)
  |  1. verify RS256 signature + iss/aud with JWT_PUBLIC_KEY, typ must be access, sid must be an id
  |  2. load User
  |  3. status not active -> close that user's sessions, 401 ACCOUNT_DISABLED or ACCOUNT_DELETED
  |  4. UserSession for sid must be active and unexpired, else 401 SESSION_TERMINATED
  |  5. lastActivity updated without blocking the response
  |  6. req.user = user; partner also gets req.doctor
  v
authorize('partner') when the route lists it
  |  role comes from req.user.role
  |  mismatch -> 403
  v
controller uses req.user._id so one patient does not read another patient's rows
```

If the access token is expired, axios gets `401`, awaits the shared `refreshAccessToken()` (`POST /api/auth/refresh`) once across any concurrent `401` responses, stores the new access token, and retries the original requests. It does not do this for `/auth/login`, `/auth/register`, `/auth/refresh`, or `/auth/logout`. If refresh fails, it clears the memory token and sends the browser to `/login?expired=true` (except when the page is already `/login` or `/`).

Socket.IO does not use the cookie. `SocketContext` passes the same access token in the handshake (`auth.token`). The server runs `authenticateToken`, then joins `user:<id>` and, for a doctor, `doctor:<id>`.

---

## Logout and password change

**Logout** (`AuthContext.logout`): clear memory and user state, then `POST /api/auth/logout` with the access token and the refresh cookie. The server marks that session `isActive: false` and clears `nirog_refresh`. The access JWT can still have a valid signature; the session check rejects it with `SESSION_TERMINATED`.

**Password change** (`PUT /api/users/password`, behind `protect`): the current password must match, the new password must pass `validatePassword` with that user's email, name, and phone, then bcrypt re-hashes on save. All of that user's sessions are set inactive and the refresh cookie is cleared. Settings then logs out and returns to `/login`.

---

## Password rules

Register (`RegisterPage`) and change-password (`SettingsPage`) call `frontend/src/utils/passwordValidator.js`. The backend runs the same rules in `passwordValidator.js` and is the one that accepts or rejects.

| Rule | Rejection |
|---|---|
| Shorter than 12 or longer than 128 | Length message. The User schema has the same limits. |
| Contains `password`, `admin`, `qwerty`, `welcome`, `nirog`, or `nirogcare` | Common or blocked word |
| Contains the email name, or a piece of it of 3+ characters | Email name |
| Contains any 6-digit stretch of the phone number | Phone number |
| Contains a name part of 3+ characters | Name |

Plaintext is hashed with bcrypt, cost 10, only when `password` changes. It is not returned by the API.

---

## Limits and startup

- `/api/auth/login` and `/api/auth/register`: 10 failed responses per IP per 15 minutes. Successful calls are not counted.
- Login also counts failures per email in process memory. The 10th failure in 15 minutes returns `429` `LOGIN_LOCKED`. A successful login clears that email's count.
- Production exits on boot when `JWT_PRIVATE_KEY` or `JWT_PUBLIC_KEY` is missing. There is no hardcoded signing key (non-production falls back to an ephemeral RSA-2048 pair only if env keys are omitted).
- External services or future OIDC/microservice consumers can fetch the active public key from `GET /.well-known/jwks.json`.

---

## Not in this build

`must_change_password` and generated temporary passwords are not implemented. A second login does not kick the first device off. There is no email OTP and no permission table beyond `authorize('partner')` plus `req.user._id`.
