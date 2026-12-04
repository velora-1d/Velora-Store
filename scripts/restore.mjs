import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

function env(name) {
  if (process.env[name]) return process.env[name];
  const file = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  return file.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
}

const source = process.argv[2];
if (!source) throw new Error('Usage: CONFIRM_RESTORE=YES npm run db:restore -- backups/file.dump');
if (process.env.CONFIRM_RESTORE !== 'YES') throw new Error('Restore is destructive. Set CONFIRM_RESTORE=YES explicitly.');
const databaseUrl = env('DATABASE_URL');
if (!databaseUrl) throw new Error('DATABASE_URL is required.');
const database = new URL(databaseUrl);
const file = resolve(process.cwd(), source);
if (!statSync(file).isFile()) throw new Error(`Backup file not found: ${file}`);

const result = spawnSync('mysql', ['--host', database.hostname, '--port', database.port || '3306', '--user', decodeURIComponent(database.username), `--password=${decodeURIComponent(database.password)}`, database.pathname.slice(1), '--force', '--execute', `source ${file}`], { stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
console.log(`Restore completed from ${file}`);
