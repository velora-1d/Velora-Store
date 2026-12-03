import { error } from '@sveltejs/kit';
import { products as fallbackProducts } from '../../../lib/products';
import { getManagedProduct } from '../../../lib/server/products';

export async function load({ params }) {
  const managed = await getManagedProduct(params.slug);
  if (managed?.status === 'PUBLISHED') return { product: managed };

  const fallback = fallbackProducts.find((product) => product.id === params.slug);
  if (fallback) return { product: { ...fallback, slug: fallback.id, description: null, status: 'PUBLISHED', lynkBlockId: fallback.id } };
  throw error(404, 'Produk tidak ditemukan');
}
