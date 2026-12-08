# Auth controls to adopt

**Product:** Nirog Care (MediPulse)  
**Last updated:** 2026-12-08  
**Status:** The six "Adopt now" controls are implemented. Forced password change and temporary passwords stay deferred.  
**Based on:** current JWT login in this repo, compared with a production session-and-password standard

This app already hashes passwords with bcrypt (cost 10), hides the hash from API responses, checks role from the database on each request, and rate-limits login and register. The items below are the controls from that standard that close the remaining gaps.

---

## Adopt now

### 1. Revocable server session

Today a JWT lasts 30 days and logout only deletes it in the browser. A copied token keeps working until it expires. Password change does not cut off other devices.

Add a `user_sessions` row on login with a session id (`sid`) inside the token. On every protected request, reject the call when that row is missing or `is_active` is false (`SESSION_TERMINATED`). Logout, “log out all devices”, password change, and a disabled account all set the row inactive. The signature can still be valid; the session check is what makes the token die.

### 2. Short access token and a separate refresh token

A 30-day bearer token in `localStorage` is a long theft window. Issue an access token of about 15 minutes (`ACCESS_TOKEN_EXPIRY`) and a refresh token of a few days (`REFRESH_TOKEN_EXPIRY`). `POST /auth/refresh` checks the refresh token against the session row, then mints a new access token and updates `last_activity`. The API keeps accepting `Authorization: Bearer`.

Prefer storing the refresh token in an `HttpOnly`, `Secure`, `SameSite` cookie so page scripts cannot read it. The access token can stay in memory for the open tab.

### 3. Password strength, one shared checker

The User model only requires 6 characters. Add one `passwordValidator` and call it from register and change-password, with the user’s email, name, and phone:

| Rule | Requirement |
|---|---|
| Length | At least 12 characters, at most 128 |
| Blocklist | Reject `password`, `admin`, `qwerty`, `welcome`, and the product name |
| Personal data | Reject the email prefix, the phone number (including 6+ digit pieces), and name parts of 3+ characters |

Composition rules (upper, lower, digit, symbol) are optional extra friction. Length plus a blocklist matches current NIST guidance more closely than a symbol checklist. The settings screen should use the same rules before submit. Plaintext passwords stay out of logs, cache, and responses.

### 4. Disabled and deleted accounts

`protect` only checks that the user row exists. Add a status (`active`, `disabled`, `deleted`). A non-active user gets `401` even when the JWT signature is valid, and their sessions are marked inactive.

### 5. Secrets only from the environment

Token signing must use `JWT_SECRET` from the environment. Remove the hardcoded fallback string in `authService.js`, `middleware/auth.js`, and the socket handshake. Refuse to boot in production when the secret is missing.

### 6. Tighter login limits

The current cap is 100 attempts per IP per 15 minutes. Drop login and register closer to 10 failures per 15 minutes per IP, and count failures per email as well, so one address cannot be guessed from many IPs.

---

## Adopt when accounts are created by staff

These matter once an admin or seed path issues a password the user did not choose.

- **`must_change_password`.** New or reset accounts start with the flag set. Middleware allows only change-password, logout, and `/auth/me` until the user sets a password that passes the validator. Then the flag clears.
- **Random temporary passwords.** Generate them with `crypto.randomBytes`, at least 16 characters, at least two characters from each class you require, no look-alike characters (`0`, `O`, `1`, `l`, `I`). Do not build passwords from the phone number, the name, or a fixed string.

---

## Leave out for this product

| Control in the other standard | Why it stays out |
|---|---|
| Multi-dashboard role matrix (`main`, `sales`, `loans`, …) | This API has two roles, `user` and `partner`. Login already rejects the wrong tab. |
| Designation permission tables and `x-simulate-role` | No admin impersonation and no facility permission codes. `authorize('partner')` plus `req.user._id` scoping is the right size. |
| Forced single device (`409` + takeover) | Patients and doctors use a phone and a laptop. Offer “log out other devices” from the session table instead of blocking a second login. |
| Email OTP on every login | Useful later as optional MFA for clinical data. The other product’s bypass list (vendor, agent, customer, admin) does not map to these roles. |
| Session heartbeat as a security control | Updating `last_activity` helps support. It does not stop a stolen token. The session row does. |

---

## Request path after these changes

```text
Client                         protect                         Database
  |  Authorization: Bearer        |                                |
  |------------------------------>|                                |
  |                               | verify signature + exp         |
  |                               | load user by id                |
  |                               |------------------------------->|
  |         401 ACCOUNT_DISABLED  | status is disabled or deleted  |
  |<------------------------------|                                |
  |         401 SESSION_TERMINATED| sid missing or inactive        |
  |<------------------------------|                                |
  |         403 PASSWORD_CHANGE   | must_change_password           |
  |<------------------------------|                                |
  |         next handler          | role from user row             |
  |<------------------------------|                                |
```

Token claims to add, beyond today’s `{ id }`: `sid`, `role` only as a hint (the database role still wins), `iat`, and `exp`. Do not put the token in a query string. Socket.IO should send the same bearer token in the handshake and run the same session check.
