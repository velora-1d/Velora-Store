import { json, redirect } from '@sveltejs/kit';
import type { Cookies } from '@sveltejs/kit';
import { addCartItem, CART_COOKIE, markCartCheckedOut, readCart, removeCartItem, setCartCookie, updateCartItem } from '../../../lib/server/cart';
import { createPendingOrderFromCart } from '../../../lib/server/orders';
import { getLynkApiKey } from '../../../lib/server/lynk';

function owner(locals: App.Locals, cookies: Cookies) {
  return { userId: locals.user?.id, guestToken: cookies.get(CART_COOKIE) };
}

function returnPath(value: unknown) {
  const path = String(value ?? '/keranjang');
  return path === '/' || path === '/keranjang' ? path : '/keranjang';
}

export async function POST({ request, locals, cookies, url, fetch }) {
  const contentType = request.headers.get('content-type') ?? '';
  const values = contentType.includes('application/json') ? await request.json() : Object.fromEntries((await request.formData()).entries());
  const currentOwner = owner(locals, cookies);
  const action = String(values.action ?? 'add');
  const wantsJson = contentType.includes('application/json');

  try {
    if (action === 'add') {
      const snapshot = await addCartItem(currentOwner, String(values.productId ?? '').trim(), Number(values.quantity ?? 1));
      if (!cookies.get(CART_COOKIE) && snapshot.guestToken) setCartCookie(cookies, snapshot.guestToken);
      if (wantsJson) return json({ ok: true, cart: snapshot });
      throw redirect(303, returnPath(values.returnTo));
    }

    if (action === 'update') {
      const snapshot = await updateCartItem(currentOwner, String(values.itemId ?? ''), Number(values.quantity ?? 0));
      if (wantsJson) return json({ ok: true, cart: snapshot });
      throw redirect(303, '/keranjang');
    }

    if (action === 'remove') {
      const snapshot = await removeCartItem(currentOwner, String(values.itemId ?? ''));
      if (wantsJson) return json({ ok: true, cart: snapshot });
      throw redirect(303, '/keranjang');
    }

    if (action === 'checkout') {
      if (!locals.user) {
        if (wantsJson) return json({ error: 'Login customer diperlukan sebelum checkout.', next: '/akun/login?next=/keranjang' }, { status: 401 });
        throw redirect(303, '/akun/login?next=/keranjang');
      }
      if (locals.user.role !== 'CUSTOMER') {
        if (wantsJson) return json({ error: 'Checkout hanya tersedia untuk akun customer.' }, { status: 403 });
        throw redirect(303, '/nawawi-dev');
      }
      const email = String(values.email ?? locals.user?.email ?? '').trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) return wantsJson ? json({ error: 'Email valid wajib diisi.' }, { status: 400 }) : new Response('Email valid wajib diisi.', { status: 400 });
      const snapshot = await readCart(currentOwner);
      if (!snapshot.id || !snapshot.items.length || snapshot.items.length > 20) return wantsJson ? json({ error: 'Keranjang kosong atau terlalu banyak item.' }, { status: 400 }) : new Response('Keranjang kosong atau terlalu banyak item.', { status: 400 });
      const apiKey = getLynkApiKey();
      if (!apiKey) return wantsJson ? json({ error: 'Lynk API belum dikonfigurasi.' }, { status: 503 }) : new Response('Lynk API belum dikonfigurasi.', { status: 503 });
      const localOrder = await createPendingOrderFromCart(snapshot.id, email, locals.user?.id);
      const response = await fetch('https://api.lynk.id/v1/carts', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: snapshot.items.map((item) => ({ block_id: item.blockId, quantity: item.quantity })) })
      });
      const payload = await response.json();
      const data = payload?.data ?? {};
      if (!response.ok || payload?.status !== 'success' || !data.cart_url) throw new Error(payload?.message ?? 'Lynk cart creation failed');
      const checkoutUrl = new URL(data.cart_url);
      checkoutUrl.searchParams.set('utm_source', 'velora');
      checkoutUrl.searchParams.set('utm_content', localOrder.orderId);
      await markCartCheckedOut(snapshot.id, String(data.cart_id ?? data.id ?? ''), checkoutUrl.toString(), data.expires_at);
      if (wantsJson) return json({ ok: true, orderId: localOrder.orderId, checkoutUrl: checkoutUrl.toString() }, { status: 201 });
      throw redirect(303, checkoutUrl.toString());
    }

    return wantsJson ? json({ error: 'Aksi keranjang tidak valid.' }, { status: 400 }) : new Response('Aksi keranjang tidak valid.', { status: 400 });
  } catch (error) {
    if (error && typeof error === 'object' && 'status' in error) throw error;
    console.error('[velora] cart action failed', error);
    return wantsJson ? json({ error: 'Keranjang belum dapat diproses.' }, { status: 503 }) : new Response('Keranjang belum dapat diproses.', { status: 503 });
  }
}
