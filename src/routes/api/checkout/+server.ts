import { json, redirect } from '@sveltejs/kit';
import { createPendingOrder } from '../../../lib/server/orders';

export async function POST({ request }) {
  const contentType = request.headers.get('content-type') ?? '';
  const values = contentType.includes('application/json') ? await request.json() : Object.fromEntries((await request.formData()).entries());
  const productId = String(values.productId ?? '').trim();
  const email = String(values.email ?? '').trim().toLowerCase();
  if (!productId || !/^\S+@\S+\.\S+$/.test(email)) {
    if (contentType.includes('application/json')) return json({ error: 'Product dan email valid wajib diisi.' }, { status: 400 });
    return new Response('Product dan email valid wajib diisi.', { status: 400 });
  }
  try {
    const result = await createPendingOrder(productId, email);
    if (contentType.includes('application/json')) return json(result, { status: 201 });
    throw redirect(303, result.checkoutUrl);
  } catch (error) {
    if (error && typeof error === 'object' && 'status' in error) throw error;
    console.error('[velora] checkout initiation failed', error);
    return json({ error: 'Checkout belum tersedia. Coba lagi.' }, { status: 503 });
  }
}
