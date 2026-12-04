import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));
for (const script of ['migrate.mjs', 'seed.mjs', 'sync-lynk.mjs', 'create-admin.mjs']) {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL(`./scripts/${script}`, import.meta.url))], {
    cwd: projectRoot,
    stdio: 'inherit',
    env: process.env
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

await import('./index.js');
