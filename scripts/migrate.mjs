import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import postgres from 'postgres';

function env(name) {
  if (process.env[name]) return process.env[name];
  const file = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  return file.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
}

const url = env('DATABASE_URL');
if (!url) throw new Error('DATABASE_URL is required. Copy .env.example to .env and set it first.');

const sql = postgres(url, { prepare: false });
await sql`CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
const directory = resolve(process.cwd(), 'db/migrations');
const files = readdirSync(directory).filter((file) => file.endsWith('.sql')).sort();

for (const file of files) {
  const exists = await sql`SELECT 1 FROM schema_migrations WHERE name = ${file}`;
  if (exists.length) continue;
  await sql.begin(async (transaction) => {
    await transaction.unsafe(readFileSync(resolve(directory, file), 'utf8'));
    await transaction`INSERT INTO schema_migrations (name) VALUES (${file})`;
  });
  console.log(`Applied ${file}`);
}

await sql.end();
