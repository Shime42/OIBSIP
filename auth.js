/* ============================================================
   Vault — shared auth utilities
   Storage: localStorage under key "vault.users" (array of user records)
   Session: localStorage under key "vault.session" ({ username, issuedAt, expiresAt })
   Hashing: SHA-256 via the browser's built-in Web Crypto API, salted per-user.
   NOTE: This is a client-side demo. SHA-256 is used only to avoid storing
   plain-text passwords in localStorage — it is not a substitute for a real
   server-side auth system with bcrypt/argon2 and HttpOnly session cookies.
   ============================================================ */

const VAULT_USERS_KEY = 'vault.users';
const VAULT_SESSION_KEY = 'vault.session';
const SESSION_LIFETIME_MS = 1000 * 60 * 60 * 4; // 4 hours

/* ---------- storage helpers ---------- */

function getUsers() {
  try {
    const raw = localStorage.getItem(VAULT_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Vault: failed to read users', e);
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(VAULT_USERS_KEY, JSON.stringify(users));
}

function findUserByIdentifier(identifier) {
  const norm = identifier.trim().toLowerCase();
  return getUsers().find(
    (u) => u.username.toLowerCase() === norm || u.email.toLowerCase() === norm
  );
}

/* ---------- crypto helpers ---------- */

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function randomSaltHex(len = 16) {
  const arr = new Uint8Array(len);
  crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

async function hashPassword(password, saltHex) {
  const encoder = new TextEncoder();
  const data = encoder.encode(saltHex + ':' + password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(new Uint8Array(digest));
}

/* ---------- validation ---------- */

function validateIdentifierField(value) {
  if (!value || !value.trim()) return 'Enter a username or email.';
  return null;
}

function validatePasswordField(value) {
  if (!value) return 'Enter a password.';
  if (value.length < 8) return 'Password needs at least 8 characters.';
  if (!/\d/.test(value)) return 'Password needs at least 1 number.';
  return null;
}

function passwordRequirements(value) {
  return {
    length: value.length >= 8,
    number: /\d/.test(value),
  };
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/* ---------- session ---------- */

function createSession(username) {
  const now = Date.now();
  const session = {
    username,
    issuedAt: now,
    expiresAt: now + SESSION_LIFETIME_MS,
    token: bytesToHex(crypto.getRandomValues(new Uint8Array(12))),
  };
  localStorage.setItem(VAULT_SESSION_KEY, JSON.stringify(session));
  return session;
}

function getSession() {
  try {
    const raw = localStorage.getItem(VAULT_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session.expiresAt || Date.now() > session.expiresAt) {
      clearSession();
      return null;
    }
    return session;
  } catch (e) {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem(VAULT_SESSION_KEY);
}

/* ---------- guards ---------- */

function requireAuth() {
  const session = getSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }
  return session;
}

function redirectIfAuthed(destination) {
  if (getSession()) {
    window.location.href = destination;
  }
}
