import { randomUUID } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { sql } from './db';

export const CART_COOKIE = 'velora_cart';

type CartOwner = { userId?: string; guestToken?: string };
export type CartItem = { id: string; productId: string; blockId: string; name: string; price: number; quantity: number; imageUrl?: string | null };
export type CartSnapshot = { id: string | null; guestToken: string | null; items: CartItem[]; count: number; subtotal: number; providerCartUrl: string | null };

async function ensureCart(owner: CartOwner) {
  if (!sql) throw new Error('Database is not configured');
  const existing = owner.userId
    ? await sql<{ id: string; guest_token: string | null }[]>`SELECT id, guest_token FROM carts WHERE user_id = ${owner.userId} AND status = 'OPEN' LIMIT 1`
    : owner.guestToken
      ? await sql<{ id: string; guest_token: string | null }[]>`SELECT id, guest_token FROM carts WHERE guest_token = ${owner.guestToken} AND status = 'OPEN' LIMIT 1`
      : [];
  if (existing[0]) return existing[0];

  const guestToken = owner.userId ? null : owner.guestToken ?? randomUUID();
  const rows = await sql<{ id: string; guest_token: string | null }[]>`
    INSERT INTO carts (id, user_id, guest_token) VALUES (${randomUUID()}, ${owner.userId ?? null}, ${guestToken})
    RETURNING id, guest_token
  `;
  return rows[0];
}

export async function readCart(owner: CartOwner): Promise<CartSnapshot> {
  if (!sql) return { id: null, guestToken: owner.guestToken ?? null, items: [], count: 0, subtotal: 0, providerCartUrl: null };
  const cart = await ensureCart(owner);
  const items = await sql<CartItem[]>`
    SELECT ci.id, ci.product_id AS "productId", p.lynk_block_id AS "blockId", p.name, p.price::float8, ci.quantity, p.image_url AS "imageUrl"
    FROM cart_items ci JOIN products p ON p.id = ci.product_id
    WHERE ci.cart_id = ${cart.id} AND p.status = 'PUBLISHED' ORDER BY ci.created_at ASC
  `;
  return {
    id: cart.id,
    guestToken: cart.guest_token,
    items,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    providerCartUrl: (await sql<{ provider_cart_url: string | null }[]>`SELECT provider_cart_url FROM carts WHERE id = ${cart.id}`)[0]?.provider_cart_url ?? null
  };
}

export async function addCartItem(owner: CartOwner, productId: string, quantity = 1) {
  if (!sql) throw new Error('Database is not configured');
  const cart = await ensureCart(owner);
  const products = await sql<{ id: string }[]>`SELECT id FROM products WHERE id = ${productId} AND status = 'PUBLISHED' LIMIT 1`;
  if (!products[0]) throw new Error('Product not found');
  await sql`
    INSERT INTO cart_items (id, cart_id, product_id, quantity) VALUES (${randomUUID()}, ${cart.id}, ${productId}, ${Math.min(20, Math.max(1, quantity))})
    ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = LEAST(20, cart_items.quantity + EXCLUDED.quantity), updated_at = now()
  `;
  await sql`UPDATE carts SET provider_cart_id = NULL, provider_cart_url = NULL, provider_expires_at = NULL, updated_at = now() WHERE id = ${cart.id}`;
  return readCart(owner);
}

export async function updateCartItem(owner: CartOwner, itemId: string, quantity: number) {
  if (!sql) throw new Error('Database is not configured');
  const cart = await ensureCart(owner);
  if (quantity <= 0) await sql`DELETE FROM cart_items WHERE id = ${itemId} AND cart_id = ${cart.id}`;
  else await sql`UPDATE cart_items SET quantity = LEAST(20, ${quantity}), updated_at = now() WHERE id = ${itemId} AND cart_id = ${cart.id}`;
  await sql`UPDATE carts SET provider_cart_id = NULL, provider_cart_url = NULL, provider_expires_at = NULL, updated_at = now() WHERE id = ${cart.id}`;
  return readCart(owner);
}

export async function removeCartItem(owner: CartOwner, itemId: string) { return updateCartItem(owner, itemId, 0); }

export async function markCartCheckedOut(cartId: string, providerCartId: string, providerCartUrl: string, expiresAt?: string) {
  if (!sql) return;
  await sql`UPDATE carts SET status = 'CHECKED_OUT', provider_cart_id = ${providerCartId}, provider_cart_url = ${providerCartUrl}, provider_expires_at = ${expiresAt ? new Date(expiresAt) : null}, updated_at = now() WHERE id = ${cartId}`;
}

export async function mergeGuestCartIntoUser(guestToken: string | undefined, userId: string) {
  if (!sql || !guestToken) return;
  await sql.begin(async (transaction) => {
    const guest = await transaction<{ id: string }[]>`SELECT id FROM carts WHERE guest_token = ${guestToken} AND status = 'OPEN' LIMIT 1`;
    if (!guest[0]) return;
    const user = await transaction<{ id: string }[]>`SELECT id FROM carts WHERE user_id = ${userId} AND status = 'OPEN' LIMIT 1`;
    const targetId = user[0]?.id ?? randomUUID();
    if (!user[0]) await transaction`INSERT INTO carts (id, user_id, status) VALUES (${targetId}, ${userId}, 'OPEN')`;
    const guestItems = await transaction<{ product_id: string; quantity: number }[]>`SELECT product_id, quantity FROM cart_items WHERE cart_id = ${guest[0].id}`;
    for (const item of guestItems) {
      await transaction`
        INSERT INTO cart_items (id, cart_id, product_id, quantity) VALUES (${randomUUID()}, ${targetId}, ${item.product_id}, ${item.quantity})
        ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = LEAST(20, cart_items.quantity + EXCLUDED.quantity), updated_at = now()
      `;
    }
    await transaction`DELETE FROM carts WHERE id = ${guest[0].id}`;
  });
}

export function setCartCookie(cookies: Cookies, token: string) {
  cookies.set(CART_COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 60 * 60 * 24 * 30 });
}

export function clearCartCookie(cookies: Cookies) { cookies.delete(CART_COOKIE, { path: '/' }); }
