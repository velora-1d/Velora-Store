import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { sql } from './db';

export const SESSION_COOKIE = 'velora_session';
const SESSION_DAYS = 30;

export type AuthUser = {
  id: string;
  email: string;
  displayName: string;
  role: 'CUSTOMER' | 'ADMIN';
};

export async function getUserFromSession(sessionId: string | undefined): Promise<AuthUser | null> {
  if (!sql || !sessionId) return null;

  const rows = await sql<AuthUser[]>`
    SELECT u.id, u.email, u.display_name AS "displayName", u.role
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.id = ${sessionId} AND s.expires_at > now()
    LIMIT 1
  `;

  return rows[0] ?? null;
}

export async function authenticateUser(email: string, password: string): Promise<AuthUser | null> {
  if (!sql) return null;

  const rows = await sql<Array<AuthUser & { passwordHash: string | null }>>`
    SELECT id, email, display_name AS "displayName", role, password_hash AS "passwordHash"
    FROM users
    WHERE lower(email) = lower(${email})
    LIMIT 1
  `;
  const user = rows[0];
  if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash))) return null;

  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

export async function registerUser(email: string, password: string, displayName: string): Promise<AuthUser> {
  if (!sql) throw new Error('Database is not configured');
  const passwordHash = await bcrypt.hash(password, 12);
  await sql`
    INSERT INTO users (id, email, password_hash, display_name, role)
    VALUES (${randomUUID()}, ${email.toLowerCase()}, ${passwordHash}, ${displayName}, 'CUSTOMER')
  `;
  const rows = await sql<AuthUser[]>`
    SELECT id, email, display_name AS displayName, role FROM users WHERE email = ${email.toLowerCase()} LIMIT 1
  `;
  return rows[0];
}

export async function createSession(userId: string) {
  if (!sql) throw new Error('Database is not configured');

  const sessionId = randomUUID();
  await sql`
    INSERT INTO sessions (id, user_id, expires_at)
    VALUES (${sessionId}, ${userId}, DATE_ADD(NOW(), INTERVAL ${SESSION_DAYS} DAY))
  `;
  return sessionId;
}

export async function destroySession(sessionId: string | undefined) {
  if (!sql || !sessionId) return;
  await sql`DELETE FROM sessions WHERE id = ${sessionId}`;
}

export function setSessionCookie(cookies: Cookies, sessionId: string) {
  cookies.set(SESSION_COOKIE, sessionId, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DAYS * 24 * 60 * 60
  });
}

export function clearSessionCookie(cookies: Cookies) {
  cookies.delete(SESSION_COOKIE, { path: '/' });
}
