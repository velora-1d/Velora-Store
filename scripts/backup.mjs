import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

function env(name) {
  if (process.env[name]) return process.env[name];
  try {
    const file = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
    return file.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
  } catch {
    return undefined;
  }
}

const databaseUrl = env('DATABASE_URL');
if (!databaseUrl) throw new Error('DATABASE_URL is required.');
const database = new URL(databaseUrl);

const requested = process.argv[2];
const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
const target = resolve(process.cwd(), requested ?? `backups/velora-${stamp}.dump`);
mkdirSync(resolve(target, '..'), { recursive: true });
if (existsSync(target)) throw new Error(`Backup already exists: ${target}`);

const result = spawnSync('mysqldump', ['--single-transaction', '--routines', '--triggers', '--host', database.hostname, '--port', database.port || '3306', '--user', decodeURIComponent(database.username), `--password=${decodeURIComponent(database.password)}`, database.pathname.slice(1), '--result-file', target], { stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
console.log(`Backup written to ${target}`);
