# Authentication flow

**Product:** Nirog Care (MediPulse)  
**Last updated:** 2026-12-08  
**Status:** Current architecture

Sign-in is a short-lived access token plus a server session. The browser keeps the access token in memory. The refresh token lives in an `HttpOnly` cookie named `nirog_refresh`. Every protected call checks the token signature, the user row, and that session.

Roles are `user` (patient) and `partner` (doctor). The role is read from the user document, not from the token.

---

## Where the pieces live

| Layer | File | Job |
|---|---|---|
| Login and register screens | `frontend/src/pages/public/LoginPage.jsx`, `RegisterPage.jsx` | Collect email, password, and role tab. Register also runs the password checker before submit. |
| Session in the React tree | `frontend/src/context/AuthContext.jsx` | Holds `user`, `doctor`, and the access token for this tab. Restores them after a reload. |
| Access token store | `frontend/src/api/authToken.js` | Module memory only. Not `localStorage`. |
| HTTP client | `frontend/src/api/axios.js` | Sends `Authorization: Bearer` and `withCredentials: true`. Refreshes once on `401`. |
| Page guard | `frontend/src/components/common/ProtectedRoute.jsx` | Waits for restore, then allows `user` into `/app` and `partner` into `/partner`. |
| Realtime | `frontend/src/context/SocketContext.jsx` | Opens Socket.IO with `auth: { token }` after the user is loaded. |
| Routes | `backend/src/modules/auth/authRoutes.js` | `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `GET /me`. |
| Cookie | `backend/src/utils/authCookie.js` | Sets and reads `nirog_refresh`. |
| Tokens | `backend/src/utils/jwt.js` | Signs and verifies with `JWT_SECRET` only. |
| Sessions | `backend/src/models/UserSession.js` | One row per login. Stores the SHA-256 hash of the refresh token. |
| Gate | `backend/src/middleware/auth.js` | `protect`, `authorize`, and `authenticateToken`. Socket.IO uses the same function. |
| Passwords | `backend/src/utils/passwordValidator.js` and `backend/src/models/User.js` | Strength rules, bcrypt cost 10, `status`. |
| Login lock | `backend/src/app.js` and `backend/src/utils/loginAttempts.js` | 10 failures per 15 minutes per IP, and per email. |

---

## The two credentials

**Access token** (JSON body, then memory)

```json
{ "id": "<userId>", "sid": "<sessionId>", "typ": "access", "iat": 0, "exp": 0 }
```

Default life is `15m` (`ACCESS_TOKEN_EXPIRY`). The API accepts it only as `Authorization: Bearer`. It is not stored in `localStorage` and not put in the query string.

**Refresh token** (cookie only)

```json
{ "id": "<userId>", "sid": "<sessionId>", "typ": "refresh", "iat": 0, "exp": 0 }
```

Default life is `5d` (`REFRESH_TOKEN_EXPIRY`). The controller deletes it from the JSON body and sets:

```http
Set-Cookie: nirog_refresh=<jwt>; HttpOnly; Path=/api/auth; Max-Age=<refresh lifetime>
```

`HttpOnly` means page script cannot read `document.cookie`. The browser attaches the cookie only to `/api/auth/*` (`/login`, `/register`, `/refresh`, `/logout`). In development the cookie is `SameSite=Lax` and not `Secure`. In production it is `Secure` and `SameSite=None`.

The database stores `sha256(refreshToken)`, not the raw JWT. A refresh JWT that does not match that hash deactivates the session.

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

## Reload

Memory is empty after a refresh. `AuthContext` does this once on startup:

1. `POST /api/auth/refresh`. The browser sends `nirog_refresh` because of `withCredentials`.
2. The server checks the refresh JWT (`typ: refresh`), the session row (`isActive`, `expiresAt`, hash), and `user.status`.
3. It updates `lastActivity` and returns a new access token. The refresh cookie is not rotated.
4. The app stores that access token and calls `GET /api/auth/me`.
5. `user` and `doctor` are set. `isAuthenticated` is true only when both the token and the user exist.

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
  |  1. verify JWT with JWT_SECRET, typ must be access, sid must be an id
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

If the access token is expired, axios gets `401`, calls `POST /api/auth/refresh` once, stores the new access token, and retries the original request. It does not do this for `/auth/login`, `/auth/register`, `/auth/refresh`, or `/auth/logout`. If refresh fails, it clears the memory token and sends the browser to `/login?expired=true` (except when the page is already `/login` or `/`).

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
- Production exits on boot when `JWT_SECRET` is missing. There is no hardcoded signing secret.

---

## Not in this build

`must_change_password` and generated temporary passwords are not implemented. A second login does not kick the first device off. There is no email OTP and no permission table beyond `authorize('partner')` plus `req.user._id`.
