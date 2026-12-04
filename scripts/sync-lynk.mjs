import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import mysql from 'mysql2/promise';

function env(name) {
  if (process.env[name]) return process.env[name];
  const file = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  return file.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
}

const apiKey = env('LYNK_API_KEY');
const databaseUrl = env('DATABASE_URL');
if (!apiKey || !databaseUrl) throw new Error('LYNK_API_KEY and DATABASE_URL are required');

const response = await fetch('https://api.lynk.id/v1/blocks?limit=100', {
  headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' }
});
if (!response.ok) throw new Error(`Lynk API failed with ${response.status}`);
const payload = await response.json();
const items = payload?.data?.items ?? [];
if (!items.length) throw new Error('Lynk API returned no products');

const accents = ['sky', 'lime', 'peach', 'violet', 'yellow', 'coral'];
const eyebrowFor = (name) => {
  const normalized = name.toLowerCase();
  if (normalized.includes('website')) return 'AI PLAYBOOK';
  if (normalized.includes('automation')) return 'AUTOMATION';
  return 'CREATOR KIT';
};
const slugify = (name, id) => name.toLowerCase().trim()
  .replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-')
  .replace(/^-|-$/g, '') || `produk-${id}`;
const markFor = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).join('\n').toUpperCase();

const db = await mysql.createConnection({ uri: databaseUrl });
for (const [index, item] of items.entries()) {
  const name = String(item.name ?? '').trim();
  const id = String(item.block_id);
  await db.execute(`
    INSERT INTO products (
      id, slug, name, eyebrow, description, price, original_price, type, status,
      accent, mark, checkout_url, lynk_block_id, image_url, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PUBLISHED', ?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      slug = VALUES(slug), name = VALUES(name), eyebrow = VALUES(eyebrow),
      price = VALUES(price), original_price = VALUES(original_price),
      type = VALUES(type), status = 'PUBLISHED', accent = VALUES(accent),
      mark = VALUES(mark), checkout_url = VALUES(checkout_url),
      lynk_block_id = VALUES(lynk_block_id), image_url = VALUES(image_url),
      sort_order = VALUES(sort_order), updated_at = NOW()
  `, [
    id, slugify(name, id), name, eyebrowFor(name), `${name} — produk Velora dari Lynk.id.`,
    Number(item.price ?? 0), Number(item.original_price ?? item.price ?? 0),
    item.type === 'digital' ? 'Digital' : String(item.type ?? 'Digital'),
    accents[index % accents.length], markFor(name), item.checkout_url, id,
    item.image_url ?? null, index + 1
  ]);
}
await db.end();
console.log(`Synced ${items.length} products from Lynk.id.`);
