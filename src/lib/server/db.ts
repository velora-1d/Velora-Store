import postgres from 'postgres';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function localEnv(name: string) {
  try {
    const envFile = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
    return envFile.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
  } catch {
    return undefined;
  }
}

export const databaseUrl = process.env.DATABASE_URL?.trim() ?? localEnv('DATABASE_URL');
export const hasDatabase = Boolean(databaseUrl);

export const sql = databaseUrl
  ? postgres(databaseUrl, {
      max: 5,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false
    })
  : null;
