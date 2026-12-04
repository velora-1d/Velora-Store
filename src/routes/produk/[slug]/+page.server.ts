import { error } from '@sveltejs/kit';
import { products as fallbackProducts } from '../../../lib/products';
import type { Product } from '../../../lib/products';
import { getManagedProduct } from '../../../lib/server/products';

export async function load({ params, url }) {
  const managed = await getManagedProduct(params.slug);
  if (managed?.status === 'PUBLISHED') return buildProductPageData(managed, url.origin);

  const fallback = fallbackProducts.find((product) => product.id === params.slug);
  if (fallback) return buildProductPageData({ ...fallback, slug: fallback.id, description: null }, url.origin);
  throw error(404, 'Produk tidak ditemukan');
}

function buildProductPageData(product: Product & { slug: string; description: string | null }, origin: string) {
  const slug = product.slug ?? product.id;
  const shareUrl = new URL(`/produk/${encodeURIComponent(slug)}`, origin).href;
  const shareImage = new URL(product.imageUrl || '/velora-logo.png', origin).href;

  return { product, shareUrl, shareImage };
}
