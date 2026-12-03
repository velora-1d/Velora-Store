import { sql } from './db';

export async function claimCustomerOrders(userId: string, email: string) {
  if (!sql) return;
  await sql.begin(async (transaction) => {
    await transaction`UPDATE orders SET user_id = ${userId} WHERE user_id IS NULL AND lower(customer_email) = lower(${email})`;
    await transaction`
      UPDATE entitlements e SET user_id = ${userId}
      FROM orders o WHERE e.order_id = o.id AND o.user_id = ${userId} AND e.user_id IS NULL
    `;
  });
}

export async function listCustomerOrders(userId: string, email: string) {
  if (!sql) return { orders: [], entitlements: [] };
  const orders = await sql<{
    id: string; status: string; total_amount: number; created_at: string; item_count: number;
  }[]>`
    SELECT o.id, o.status, o.total_amount::float8, o.created_at::text, count(oi.id)::int AS item_count
    FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
    WHERE o.user_id = ${userId} OR lower(o.customer_email) = lower(${email})
    GROUP BY o.id ORDER BY o.created_at DESC
  `;
  const entitlements = await sql<{
    id: string; product_name: string; product_id: string; status: string; delivery_url: string | null;
  }[]>`
    SELECT e.id, p.name AS product_name, e.product_id, e.status, p.delivery_url
    FROM entitlements e JOIN products p ON p.id = e.product_id
    JOIN orders o ON o.id = e.order_id
    WHERE e.user_id = ${userId} OR o.user_id = ${userId}
    ORDER BY e.granted_at DESC
  `;
  return { orders, entitlements };
}
