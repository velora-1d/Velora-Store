import type { Product } from '../products';
import { sql } from './db';

type CatalogRow = {
  id: string;
  slug: string;
  name: string;
  eyebrow: string;
  price: number;
  original_price: number;
  type: string;
  accent: string;
  mark: string;
  checkout_url: string;
  image_url: string | null;
};

export async function loadCatalogFromDatabase(): Promise<Product[] | null> {
  if (!sql) return null;

  try {
    const rows = await sql<CatalogRow[]>`
      SELECT id, slug, name, eyebrow, price::float8, original_price::float8, type, accent, mark, checkout_url, image_url
      FROM products
      WHERE status = 'PUBLISHED'
      ORDER BY sort_order ASC, created_at DESC
    `;

    if (!rows.length) return null;

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      eyebrow: row.eyebrow,
      price: row.price,
      originalPrice: row.original_price,
      type: row.type,
      accent: row.accent,
      mark: row.mark,
      checkoutUrl: row.checkout_url,
      imageUrl: row.image_url
    }));
  } catch (error) {
    console.error('[velora] database catalog unavailable', error);
    return null;
  }
}
