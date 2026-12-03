import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import postgres from 'postgres';

function env(name) {
  if (process.env[name]) return process.env[name];
  const file = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  return file.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
}

const databaseUrl = env('DATABASE_URL');
const email = env('ADMIN_EMAIL')?.toLowerCase();
const password = env('ADMIN_PASSWORD');
if (!databaseUrl) throw new Error('DATABASE_URL is required.');
if (!email || !password || password.length < 12) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters).');

const sql = postgres(databaseUrl, { prepare: false });
const passwordHash = await bcrypt.hash(password, 12);
await sql`
  INSERT INTO users (id, email, password_hash, display_name, role)
  VALUES (${randomUUID()}, ${email}, ${passwordHash}, 'Velora Admin', 'ADMIN')
  ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = 'ADMIN', updated_at = now()
`;
await sql.end();
console.log(`Admin account ready for ${email}.`);
