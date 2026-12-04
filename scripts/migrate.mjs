import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import mysql from 'mysql2/promise';

function env(name) {
  if (process.env[name]) return process.env[name];
  const file = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  return file.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
}

const url = env('DATABASE_URL');
if (!url) throw new Error('DATABASE_URL is required. Copy .env.example to .env and set it first.');

const connection = await mysql.createConnection({ uri: url, multipleStatements: true });
await connection.query('CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(255) PRIMARY KEY, applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP)');
const directory = resolve(process.cwd(), 'db/migrations');
const files = readdirSync(directory).filter((file) => file.endsWith('.sql')).sort();

for (const file of files) {
  const [exists] = await connection.query('SELECT 1 FROM schema_migrations WHERE name = ?', [file]);
  if (exists.length) continue;
  await connection.beginTransaction();
  try {
    await connection.query(readFileSync(resolve(directory, file), 'utf8'));
    await connection.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  }
  console.log(`Applied ${file}`);
}

await connection.end();
