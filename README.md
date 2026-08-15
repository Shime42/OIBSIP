# Vault — Client-Side Login Authentication System

A front-end-only auth system: registration, login, a protected dashboard,
and logout — built with plain HTML/CSS/JS and the browser's `localStorage`
and `Web Crypto` APIs. No build step, no server, no dependencies.

## Run it

Open `public/index.html` in a browser, or (recommended, so the CSS/JS load
over `http://` instead of `file://`) serve the folder locally:

```bash
cd public
python3 -m http.server 8000
# then visit http://localhost:8000
```

## How it maps to the checklist

- **Registration page** (`register.html`) — username, email, password,
  confirm-password, "Register" button.
- **Password validation** — min 8 characters and at least 1 number,
  checked live as you type and again on submit (`js/register.js`,
  `validatePasswordField` in `js/auth.js`).
- **Duplicate check** — on submit, `findUserByIdentifier` checks existing
  users by username *and* email and blocks registration with an inline
  error if either is taken.
- **Login page** (`login.html`) — identifier (username or email) +
  password, "Login" button.
- **Incorrect credentials** — a single generic message, *"Incorrect
  username/email or password"*, is shown for both "no such user" and
  "wrong password" cases, so the error never reveals which one was wrong.
  A dummy hash is still computed for unknown users so response timing
  doesn't leak that either.
- **Protected dashboard** (`dashboard.html`) — a guard script in `<head>`
  runs before the page paints and redirects to `login.html` if there's no
  valid session, so there's no flash of protected content. `js/dashboard.js`
  re-checks on load as a second layer.
- **Logout** — clears the session record from `localStorage` and redirects
  to `login.html`.
- **No plain-text passwords** — passwords are hashed with SHA-256
  (`crypto.subtle.digest`, built into every modern browser) combined with
  a random per-user salt before being stored.
- **Basic form validation** — both forms use `required`-style checks in
  JS (empty-field messages, email format, password match) and block
  submission until they pass.

## Data model (in `localStorage`)

- `vault.users` — array of `{ id, username, email, salt, passwordHash, createdAt }`
- `vault.session` — `{ username, issuedAt, expiresAt, token }`, expires
  automatically after 4 hours

## Honest limitations

This is a client-side demo, appropriate for learning/prototyping — not
for a real product:

- Everything (including the "hashed" password store) lives in
  `localStorage`, which is readable by any script on the page and by
  anyone with access to the browser profile. There's no real secret-
  keeping without a server.
- SHA-256 is fast by design, which makes it weak against offline
  brute-forcing compared to a slow, purpose-built password hash like
  bcrypt/argon2/scrypt — those require a server (or a native module) to
  use properly.
- The "session" is just a localStorage flag with an expiry timestamp,
  not an HttpOnly cookie, so it can't resist XSS the way a real session
  cookie can.

For production, this logic (register/login/session) belongs on a server
— e.g. Node + Express + bcrypt + `express-session`, or Flask +
`werkzeug.security` + server-side sessions — with the API doing the
hashing/verification and issuing an HttpOnly session cookie instead of
storing anything sensitive in the browser.
