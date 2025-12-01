import fs from 'fs/promises';
import path from 'path';
import { createHmac, randomBytes, pbkdf2Sync } from 'crypto';

const DB_PATH = path.join(process.cwd(), 'src', 'data', 'admin_users.json');

export async function readUsers() {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw || '[]');
  } catch (err) {
    return [];
  }
}

export async function writeUsers(users: any[]) {
  await fs.writeFile(DB_PATH, JSON.stringify(users, null, 2), 'utf-8');
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const derived = pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string) {
  if (!stored) return false;
  // support legacy plain text (no colon)
  if (!stored.includes(':')) {
    return password === stored;
  }
  const [salt, hash] = stored.split(':');
  const derived = pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return derived === hash;
}

export function signToken(payload: Record<string, any>, secret = process.env.ADMIN_JWT_SECRET || 'dev_admin_secret') {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const signature = createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}
