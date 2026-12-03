import { randomUUID } from 'node:crypto';
import { sql } from './db';

export const fulfillmentStatuses = ['READY_TO_PACK', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;
export type FulfillmentStatus = typeof fulfillmentStatuses[number];

export async function listFulfillments() {
  if (!sql) return [];
  return sql<{ id: string; order_id: string; status: FulfillmentStatus; customer_email: string; total_amount: number; carrier: string | null; tracking_number: string | null }[]>`
    SELECT f.id, f.order_id, f.status, o.customer_email, o.total_amount::float8, s.carrier, s.tracking_number
    FROM fulfillments f JOIN orders o ON o.id = f.order_id
    LEFT JOIN shipments s ON s.fulfillment_id = f.id
    ORDER BY f.updated_at ASC
  `;
}

export async function updateFulfillment(id: string, status: FulfillmentStatus, carrier: string, trackingNumber: string) {
  if (!sql) throw new Error('Database is not configured');
  await sql.begin(async (transaction) => {
    await transaction`UPDATE fulfillments SET status = ${status}, updated_at = now() WHERE id = ${id}`;
    if (status === 'SHIPPED' || status === 'DELIVERED') {
      await transaction`
        INSERT INTO shipments (id, fulfillment_id, carrier, tracking_number, shipped_at, delivered_at)
        VALUES (${randomUUID()}, ${id}, NULLIF(${carrier}, ''), NULLIF(${trackingNumber}, ''), CASE WHEN ${status} IN ('SHIPPED', 'DELIVERED') THEN now() END, CASE WHEN ${status} = 'DELIVERED' THEN now() END)
        ON CONFLICT (fulfillment_id) DO UPDATE SET carrier = EXCLUDED.carrier, tracking_number = EXCLUDED.tracking_number,
          shipped_at = COALESCE(shipments.shipped_at, EXCLUDED.shipped_at), delivered_at = EXCLUDED.delivered_at
      `;
    }
  });
}
