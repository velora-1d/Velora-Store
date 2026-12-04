import { copyFileSync, mkdirSync, cpSync } from 'node:fs';
import { resolve } from 'node:path';

mkdirSync(resolve(process.cwd(), 'build'), { recursive: true });
copyFileSync(resolve(process.cwd(), 'scripts/start.mjs'), resolve(process.cwd(), 'build/start.mjs'));
mkdirSync(resolve(process.cwd(), 'build/scripts'), { recursive: true });
for (const script of ['migrate.mjs', 'seed.mjs', 'sync-lynk.mjs', 'create-admin.mjs']) {
  copyFileSync(resolve(process.cwd(), 'scripts', script), resolve(process.cwd(), 'build/scripts', script));
}
cpSync(resolve(process.cwd(), 'db'), resolve(process.cwd(), 'build/db'), { recursive: true });
