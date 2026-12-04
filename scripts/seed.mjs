import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import mysql from 'mysql2/promise';

function env(name) {
  if (process.env[name]) return process.env[name];
  const file = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  return file.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
}

const url = env('DATABASE_URL');
if (!url) throw new Error('DATABASE_URL is required. Copy .env.example to .env and set it first.');

const sql = await mysql.createConnection({ uri: url, multipleStatements: true });
await sql.query(readFileSync(resolve(process.cwd(), 'db/seed.sql'), 'utf8'));
await sql.end();
console.log('Seeded Velora catalog.');
