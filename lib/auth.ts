import 'server-only';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { cookies } from 'next/headers';
import { getUserStore, type StoredUser } from '@/lib/userStore';

export type { StoredUser } from '@/lib/userStore';

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  createdAt: number;
};

const DATA_DIR = path.join(process.cwd(), 'data');
const SECRET_PATH = path.join(DATA_DIR, '.session-secret');
const COOKIE_NAME = 'wanderai_session';
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days

// ---------- Session secret resolution ----------

function readEnvLocalSecret(): string | null {
  try {
    const filePath = path.join(process.cwd(), '.env.local');
    const text = fs.readFileSync(filePath, 'utf8');
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq === -1) continue;
      const key = line.slice(0, eq).trim();
      if (key !== 'SESSION_SECRET') continue;
      let val = line.slice(eq + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      return val || null;
    }
  } catch {
    /* ignore */
  }
  return null;
}

let _secret: string | null = null;
function getSessionSecret(): string {
  if (_secret) return _secret;
  const envSecret =
    (process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim()) ||
    readEnvLocalSecret();
  if (envSecret && envSecret.length >= 32) {
    _secret = envSecret;
    return _secret;
  }
  // Local fallback: persist secret to disk so sessions survive restarts.
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(SECRET_PATH)) {
      const fromFile = fs.readFileSync(SECRET_PATH, 'utf8').trim();
      if (fromFile.length >= 32) {
        _secret = fromFile;
        return _secret;
      }
    }
    const generated = crypto.randomBytes(48).toString('hex');
    fs.writeFileSync(SECRET_PATH, generated, { mode: 0o600 });
    _secret = generated;
    return _secret;
  } catch {
    // Read-only FS (e.g. serverless without env var). In-memory only — sessions
    // won't survive restarts. The deployer MUST set SESSION_SECRET as an env var.
    _secret = crypto.randomBytes(48).toString('hex');
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '[wanderai] SESSION_SECRET env var is not set. Sessions will not survive function restarts. Set SESSION_SECRET in your hosting platform.'
      );
    }
    return _secret;
  }
}

// ---------- Password hashing (scrypt) ----------

const SCRYPT_KEYLEN = 64;
const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString(
    'hex'
  )}$${derived.toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const parts = stored.split('$');
    if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
    const N = parseInt(parts[1], 10);
    const r = parseInt(parts[2], 10);
    const p = parseInt(parts[3], 10);
    const salt = Buffer.from(parts[4], 'hex');
    const expected = Buffer.from(parts[5], 'hex');
    const derived = crypto.scryptSync(password, salt, expected.length, {
      N,
      r,
      p,
    });
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

// ---------- Session tokens (HMAC-signed JSON) ----------

function base64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64urlDecode(input: string): Buffer {
  const pad = input.length % 4 === 0 ? 0 : 4 - (input.length % 4);
  const b64 = (input + '='.repeat(pad)).replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(b64, 'base64');
}

type SessionPayload = { uid: string; iat: number; exp: number };

function signSession(payload: SessionPayload): string {
  const body = base64url(JSON.stringify(payload));
  const sig = base64url(
    crypto.createHmac('sha256', getSessionSecret()).update(body).digest()
  );
  return `${body}.${sig}`;
}

function verifySessionToken(token: string): SessionPayload | null {
  const dot = token.indexOf('.');
  if (dot === -1) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expectedSig = base64url(
    crypto.createHmac('sha256', getSessionSecret()).update(body).digest()
  );
  if (sig.length !== expectedSig.length) return null;
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  try {
    const payload = JSON.parse(base64urlDecode(body).toString('utf8'));
    if (
      !payload ||
      typeof payload.uid !== 'string' ||
      typeof payload.exp !== 'number'
    )
      return null;
    if (Date.now() / 1000 > payload.exp) return null;
    return payload as SessionPayload;
  } catch {
    return null;
  }
}

// ---------- High-level user operations ----------

export function publicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    createdAt: u.createdAt,
  };
}

export async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const store = await getUserStore();
  return store.findByEmail(email);
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  const store = await getUserStore();
  return store.findById(id);
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<StoredUser> {
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email: input.email.trim(),
    passwordHash: hashPassword(input.password),
    createdAt: Date.now(),
  };
  const store = await getUserStore();
  try {
    await store.create(user);
  } catch (err: any) {
    if (err?.message === 'exists') {
      throw new Error('An account with this email already exists.');
    }
    throw err;
  }
  return user;
}

// ---------- Cookie helpers ----------

export function setSessionCookie(userId: string) {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    uid: userId,
    iat: now,
    exp: now + SESSION_MAX_AGE_SEC,
  };
  const token = signSession(payload);
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC,
  });
}

export function clearSessionCookie() {
  cookies().set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const user = await findUserById(payload.uid);
  if (!user) return null;
  return publicUser(user);
}

// ---------- Validation ----------

export type FieldErrors = Record<string, string>;

export function validateSignUp(input: {
  name?: string;
  email?: string;
  password?: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const name = (input.name || '').trim();
  const email = (input.email || '').trim();
  const password = input.password || '';

  if (name.length < 2) errors.name = 'Please enter your name.';
  if (name.length > 60) errors.name = 'Name is too long (max 60 chars).';

  if (!email) errors.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = 'Please enter a valid email address.';
  else if (email.length > 254) errors.email = 'Email is too long.';

  if (!password) errors.password = 'Password is required.';
  else if (password.length < 8)
    errors.password = 'Password must be at least 8 characters.';
  else if (password.length > 200)
    errors.password = 'Password is too long (max 200 chars).';

  return errors;
}

export function validateSignIn(input: {
  email?: string;
  password?: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  const email = (input.email || '').trim();
  const password = input.password || '';
  if (!email) errors.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    errors.email = 'Please enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  return errors;
}
