import { STORAGE_KEYS as KEYS } from './storage.js';

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function randomSalt() {
  if (window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function fallbackHash(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv-${(hash >>> 0).toString(16)}`;
}

export async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (window.crypto?.subtle?.digest) {
    const encoded = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return `sha256-${Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('')}`;
  }
  return fallbackHash(input);
}

export function loadUsers() {
  const stored = safeRead(KEYS.users, []);
  return Array.isArray(stored) ? stored.filter((u) => u && u.id && u.email && u.passwordHash) : [];
}

function saveUsers(users) {
  return safeWrite(KEYS.users, users);
}

export function loadSession() {
  const stored = safeRead(KEYS.session, null);
  return stored && typeof stored === 'object' && stored.email ? stored : null;
}

export function saveSession(session) {
  return safeWrite(KEYS.session, session);
}

export function clearSession() {
  try {
    window.localStorage.removeItem(KEYS.session);
  } catch {
    return false;
  }
  return true;
}

export function passwordStrength(password = '') {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password)
  };
  const score = Object.values(checks).filter(Boolean).length;
  const label = score <= 1 ? 'Weak' : score <= 3 ? 'Fair' : score === 4 ? 'Good' : 'Strong';
  return { checks, score, label };
}

export function validatePassword(value) {
  const password = String(value || '');
  if (!password) return 'Please enter a password.';
  if (password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Z]/.test(password)) return 'Include at least one uppercase letter.';
  if (!/[a-z]/.test(password)) return 'Include at least one lowercase letter.';
  if (!/[0-9]/.test(password)) return 'Include at least one number.';
  return '';
}

export function validateRegistration(values) {
  const errors = {};
  const name = String(values.name || '').trim();
  const email = String(values.email || '').trim();
  const password = String(values.password || '');
  const confirmPassword = String(values.confirmPassword || '');

  if (!name) errors.name = 'Please enter your name.';
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.';
  else if (!/^[\p{L}\p{M}' .-]+$/u.test(name)) errors.name = 'Use letters, spaces, apostrophes or hyphens only.';

  if (!email) errors.email = 'Please enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.';

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  if (!confirmPassword) errors.confirmPassword = 'Please confirm your password.';
  else if (confirmPassword !== password) errors.confirmPassword = 'Passwords do not match.';

  return errors;
}

export async function registerAccount(values) {
  const errors = validateRegistration(values);
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: 'Please correct the highlighted fields and try again.' };
  }

  const email = values.email.trim().toLowerCase();
  const users = loadUsers();
  if (users.some((user) => user.email.toLowerCase() === email)) {
    return {
      ok: false,
      errors: { email: 'An account with this email already exists.' },
      message: 'Registration failed: this email is already registered on this device.'
    };
  }

  const salt = randomSalt();
  const passwordHash = await hashPassword(values.password, salt);
  const user = {
    id: makeId('user'),
    name: values.name.trim(),
    email,
    salt,
    passwordHash,
    createdAt: new Date().toISOString()
  };
  saveUsers([...users, user]);

  const session = { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
  saveSession(session);
  return { ok: true, user: session, message: 'Account created successfully. Your profile is ready.' };
}

export function validateLogin(values) {
  const errors = {};
  const email = String(values.email || '').trim();
  const password = String(values.password || '');

  if (!email) errors.email = 'Please enter your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.';

  if (!password) errors.password = 'Please enter your password.';

  return errors;
}

export async function loginAccount(values) {
  const errors = validateLogin(values);
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, message: 'Please correct the highlighted fields and try again.' };
  }

  const email = values.email.trim().toLowerCase();
  const user = loadUsers().find((u) => u.email.toLowerCase() === email);
  if (!user) {
    return {
      ok: false,
      errors: { email: 'No local account found for this email.' },
      message: 'Login failed. Check your email or create an account.'
    };
  }

  const attempted = await hashPassword(String(values.password || ''), user.salt);
  if (attempted !== user.passwordHash) {
    return {
      ok: false,
      errors: { password: 'Incorrect password.' },
      message: 'Login failed. Incorrect password.'
    };
  }

  const session = { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
  saveSession(session);
  return { ok: true, user: session, message: 'Logged in successfully.' };
}

export async function verifyAccountPassword(email, password) {
  const user = loadUsers().find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase());
  if (!user) return false;
  const attempted = await hashPassword(String(password || ''), user.salt);
  return attempted === user.passwordHash;
}

export async function updateAccountPassword(email, currentPassword, newPassword) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const users = loadUsers();
  const index = users.findIndex((u) => u.email.toLowerCase() === normalizedEmail);
  if (index === -1) return { ok: false, message: 'No local account found for this email.' };

  const validCurrent = await hashPassword(String(currentPassword || ''), users[index].salt);
  if (validCurrent !== users[index].passwordHash) {
    return { ok: false, message: 'Current password is incorrect.' };
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) return { ok: false, message: passwordError };

  const salt = randomSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  users[index] = { ...users[index], salt, passwordHash };
  saveUsers(users);
  return { ok: true, message: 'Password updated successfully.' };
}
