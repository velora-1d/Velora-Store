import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { TransactionSql } from 'postgres';
import { sql } from './db';

function localEnv(name: string) {
  try {
    const file = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
    return file.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
  } catch {
    return undefined;
  }
}

export const lynkMerchantKey = process.env.LYNK_MERCHANT_KEY?.trim() ?? localEnv('LYNK_MERCHANT_KEY');

export async function createPendingOrder(productId: string, customerEmail: string, userId?: string) {
  if (!sql) throw new Error('Database is not configured');
  return sql.begin(async (transaction) => {
    const products = await transaction<{ id: string; name: string; price: number; checkout_url: string }[]>`
      SELECT id, name, price::float8, checkout_url FROM products
      WHERE id = ${productId} AND status = 'PUBLISHED' LIMIT 1
    `;
    const product = products[0];
    if (!product) throw new Error('Product not found');
    const orderId = randomUUID();
    await transaction`INSERT INTO orders (id, user_id, customer_email, status, total_amount) VALUES (${orderId}, ${userId ?? null}, ${customerEmail}, 'PENDING', ${product.price})`;
    await transaction`INSERT INTO order_items (id, order_id, product_id, product_name, quantity, unit_amount) VALUES (${randomUUID()}, ${orderId}, ${product.id}, ${product.name}, 1, ${product.price})`;
    await transaction`INSERT INTO payments (id, order_id, provider, status, amount) VALUES (${randomUUID()}, ${orderId}, 'LYNK_ID', 'PENDING', ${product.price})`;
    const url = new URL(product.checkout_url);
    url.searchParams.set('utm_source', 'velora');
    url.searchParams.set('utm_content', orderId);
    return { orderId, checkoutUrl: url.toString() };
  });
}

export async function createPendingOrderFromCart(cartId: string, customerEmail: string, userId?: string) {
  if (!sql) throw new Error('Database is not configured');
  return sql.begin(async (transaction) => {
    const items = await transaction<{ id: string; name: string; price: number; quantity: number; block_id: string | null }[]>`
      SELECT p.id, p.name, p.price::float8, ci.quantity, p.lynk_block_id AS block_id
      FROM cart_items ci JOIN products p ON p.id = ci.product_id
      JOIN carts c ON c.id = ci.cart_id
      WHERE ci.cart_id = ${cartId} AND c.status = 'OPEN' AND p.status = 'PUBLISHED'
      ORDER BY ci.created_at ASC
    `;
    if (!items.length || items.some((item) => !item.block_id)) throw new Error('Cart is empty or contains an unsupported product');
    const orderId = randomUUID();
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    await transaction`INSERT INTO orders (id, user_id, customer_email, status, total_amount) VALUES (${orderId}, ${userId ?? null}, ${customerEmail}, 'PENDING', ${total})`;
    for (const item of items) {
      await transaction`INSERT INTO order_items (id, order_id, product_id, product_name, quantity, unit_amount) VALUES (${randomUUID()}, ${orderId}, ${item.id}, ${item.name}, ${item.quantity}, ${item.price})`;
    }
    await transaction`INSERT INTO payments (id, order_id, provider, status, amount) VALUES (${randomUUID()}, ${orderId}, 'LYNK_ID', 'PENDING', ${total})`;
    return { orderId, items };
  });
}

export async function applyPaymentReceived(input: { eventId: string; refId: string; localOrderId?: string; grandTotal: number; customerEmail: string; payload: unknown }) {
  if (!sql) throw new Error('Database is not configured');
  return sql.begin(async (transaction) => {
    const eventRows = await transaction<{ id: string }[]>`
      INSERT INTO payment_events (id, provider, provider_event_id, event_type, payload)
      VALUES (${randomUUID()}, 'LYNK_ID', ${input.eventId}, 'payment.received', ${transaction.json(JSON.parse(JSON.stringify(input.payload)))})
      ON CONFLICT (provider_event_id) DO NOTHING RETURNING id
    `;
    if (!eventRows.length) return { duplicate: true };
    const localOrders = await transaction<{ id: string }[]>`SELECT id FROM orders WHERE id = ${input.localOrderId ?? input.refId} OR lynk_order_id = ${input.refId} LIMIT 1`;
    const order = localOrders[0];
    if (order) {
      await transaction`UPDATE orders SET status = 'PAID', total_amount = ${input.grandTotal}, lynk_order_id = ${input.refId}, updated_at = now() WHERE id = ${order.id}`;
      await transaction`UPDATE payments SET status = 'PAID', provider_payment_id = ${input.refId}, amount = ${input.grandTotal}, paid_at = now() WHERE order_id = ${order.id}`;
      await grantFulfillment(transaction, order.id);
      return { duplicate: false, orderId: order.id };
    }
    const orderId = randomUUID();
    await transaction`INSERT INTO orders (id, customer_email, status, total_amount, lynk_order_id) VALUES (${orderId}, ${input.customerEmail || 'unknown@velora.store'}, 'PAID', ${input.grandTotal}, ${input.refId})`;
    await transaction`INSERT INTO payments (id, order_id, provider, provider_payment_id, status, amount, paid_at) VALUES (${randomUUID()}, ${orderId}, 'LYNK_ID', ${input.refId}, 'PAID', ${input.grandTotal}, now())`;
    return { duplicate: false, orderId };
  });
}

async function grantFulfillment(transaction: TransactionSql, orderId: string) {
  const items = await transaction<{ product_id: string; type: string }[]>`
    SELECT oi.product_id, p.type FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id = ${orderId}
  `;
  for (const item of items) {
    if (item.type === 'Digital') {
      await transaction`INSERT INTO entitlements (id, order_id, product_id) VALUES (${randomUUID()}, ${orderId}, ${item.product_id}) ON CONFLICT (order_id, product_id) DO NOTHING`;
    } else {
      await transaction`INSERT INTO fulfillments (id, order_id, status) VALUES (${randomUUID()}, ${orderId}, 'READY_TO_PACK') ON CONFLICT (order_id) DO NOTHING`;
    }
  }
}
