import { randomUUID } from 'node:crypto';
import type { Product } from '../products';
import { sql } from './db';

export type ManagedProduct = Product & {
  slug: string;
  description: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  lynkBlockId: string | null;
  imageUrl: string | null;
};

export type ProductInput = {
  slug: string;
  name: string;
  eyebrow: string;
  description: string;
  price: number;
  originalPrice: number;
  type: 'Digital' | 'Physical';
  status: 'DRAFT' | 'PUBLISHED';
  checkoutUrl: string;
  lynkBlockId: string;
  imageUrl: string;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  eyebrow: string;
  description: string | null;
  price: number;
  original_price: number;
  type: string;
  status: ManagedProduct['status'];
  accent: string;
  mark: string;
  checkout_url: string;
  lynk_block_id: string | null;
  image_url: string | null;
};

function mapRow(row: ProductRow): ManagedProduct {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    eyebrow: row.eyebrow,
    description: row.description,
    price: row.price,
    originalPrice: row.original_price,
    type: row.type,
    status: row.status,
    accent: row.accent,
    mark: row.mark.replace(/\\n/g, '\n'),
    checkoutUrl: row.checkout_url,
    lynkBlockId: row.lynk_block_id,
    imageUrl: row.image_url
  };
}

export async function listManagedProducts() {
  if (!sql) return [];
  const rows = await sql<ProductRow[]>`
    SELECT id, slug, name, eyebrow, description, price::float8, original_price::float8,
      type, status, accent, mark, checkout_url, lynk_block_id, image_url
    FROM products ORDER BY sort_order ASC, created_at DESC
  `;
  return rows.map(mapRow);
}

export async function getManagedProduct(slugOrId: string) {
  if (!sql) return null;
  const rows = await sql<ProductRow[]>`
    SELECT id, slug, name, eyebrow, description, price::float8, original_price::float8,
      type, status, accent, mark, checkout_url, lynk_block_id, image_url
    FROM products WHERE slug = ${slugOrId} OR id = ${slugOrId} LIMIT 1
  `;
  return rows[0] ? mapRow(rows[0]) : null;
}

export async function createProduct(input: ProductInput) {
  if (!sql) throw new Error('Database is not configured');
  const id = input.lynkBlockId || randomUUID();
  await sql`
    INSERT INTO products (id, slug, name, eyebrow, description, price, original_price, type, status, checkout_url, lynk_block_id, image_url)
    VALUES (${id}, ${input.slug}, ${input.name}, ${input.eyebrow}, ${input.description}, ${input.price}, ${input.originalPrice}, ${input.type}, ${input.status}, ${input.checkoutUrl}, NULLIF(${input.lynkBlockId}, ''), NULLIF(${input.imageUrl}, ''))
  `;
}

export async function updateProduct(id: string, input: ProductInput) {
  if (!sql) throw new Error('Database is not configured');
  await sql`
    UPDATE products SET slug = ${input.slug}, name = ${input.name}, eyebrow = ${input.eyebrow},
      description = ${input.description}, price = ${input.price}, original_price = ${input.originalPrice},
      type = ${input.type}, status = ${input.status}, checkout_url = ${input.checkoutUrl},
      lynk_block_id = NULLIF(${input.lynkBlockId}, ''), image_url = NULLIF(${input.imageUrl}, ''), updated_at = now()
    WHERE id = ${id}
  `;
}

export async function archiveProduct(id: string) {
  if (!sql) throw new Error('Database is not configured');
  await sql`UPDATE products SET status = 'ARCHIVED', updated_at = now() WHERE id = ${id}`;
}

function slugifyName(name: string, fallbackId: string) {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return base || `produk-${fallbackId.slice(0, 8).toLowerCase()}`;
}

export async function syncLynkProductsToDatabase(items: Product[]) {
  if (!sql) throw new Error('Database is not configured');

  const existingRows = await sql<{ id: string; slug: string }[]>`SELECT id, slug FROM products`;
  const usedSlugs = new Map<string, string>(existingRows.map((row) => [row.slug, row.id]));

  for (const item of items) {
    let slug = slugifyName(item.name, item.id);
    const owner = usedSlugs.get(slug);
    if (owner && owner !== item.id) {
      slug = `${slug}-${item.id.slice(0, 6).toLowerCase()}`;
    }
    usedSlugs.set(slug, item.id);

    const formatLabel = item.type === 'Physical' ? 'produk fisik' : 'akses digital instan';
    const description = `${item.name} (${item.eyebrow}) — ${formatLabel} untuk membantu workflow lebih cepat, rapi, dan siap pakai.`;

    await sql`
      INSERT INTO products (
        id, slug, name, eyebrow, description, price, original_price,
        type, status, accent, mark, checkout_url, lynk_block_id, image_url
      )
      VALUES (
        ${item.id}, ${slug}, ${item.name}, ${item.eyebrow}, ${description},
        ${item.price}, ${item.originalPrice}, ${item.type === 'Physical' ? 'Physical' : 'Digital'},
        'PUBLISHED', ${item.accent}, ${item.mark}, ${item.checkoutUrl}, ${item.id},
        NULLIF(${item.imageUrl ?? ''}, '')
      )
      ON CONFLICT (id) DO UPDATE SET
        price = EXCLUDED.price,
        original_price = EXCLUDED.original_price,
        checkout_url = EXCLUDED.checkout_url,
        lynk_block_id = EXCLUDED.lynk_block_id,
        image_url = COALESCE(NULLIF(products.image_url, ''), EXCLUDED.image_url),
        updated_at = now()
    `;
  }

  return { syncedCount: items.length };
}
