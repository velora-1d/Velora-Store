import { randomUUID } from 'node:crypto';
import { sql } from './db';

export async function getAdminOverview() {
  if (!sql) return { revenue: 0, paidOrders: 0, digitalAccess: 0, pendingFulfillment: 0, recentOrders: [] };
  const [metrics, recentOrders] = await Promise.all([
    sql<{ revenue: number; paid_orders: number; digital_access: number; pending_fulfillment: number }[]>`
      SELECT COALESCE((SELECT sum(total_amount) FROM orders WHERE status = 'PAID' AND created_at >= DATE_FORMAT(NOW(), '%Y-%m-01')), 0) AS revenue,
        (SELECT count(*) FROM orders WHERE status = 'PAID') AS paid_orders,
        (SELECT count(*) FROM entitlements WHERE status = 'ACTIVE') AS digital_access,
        (SELECT count(*) FROM fulfillments WHERE status IN ('READY_TO_PACK', 'PACKED', 'SHIPPED')) AS pending_fulfillment
    `,
    sql<{ id: string; customer_email: string; status: string; total_amount: number; product: string }[]>`
      SELECT o.id, o.customer_email, o.status, o.total_amount, COALESCE(GROUP_CONCAT(oi.product_name SEPARATOR ', '), 'Order') AS product
      FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id GROUP BY o.id, o.customer_email, o.status, o.total_amount, o.created_at ORDER BY o.created_at DESC LIMIT 5
    `
  ]);
  const row = metrics[0];
  return { revenue: row?.revenue ?? 0, paidOrders: row?.paid_orders ?? 0, digitalAccess: row?.digital_access ?? 0, pendingFulfillment: row?.pending_fulfillment ?? 0, recentOrders };
}

export async function listAdminOrders() {
  if (!sql) return [];
  return sql<{ id: string; customer_email: string; status: string; total_amount: number; created_at: string; product: string }[]>`
    SELECT o.id, o.customer_email, o.status, o.total_amount, o.created_at, COALESCE(GROUP_CONCAT(oi.product_name SEPARATOR ', '), 'Order') AS product
    FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id GROUP BY o.id, o.customer_email, o.status, o.total_amount, o.created_at ORDER BY o.created_at DESC
  `;
}

export async function listAdminUsers() {
  if (!sql) return [];
  return sql<{ id: string; email: string; display_name: string; role: string; created_at: string; order_count: number; entitlement_count: number }[]>`
    SELECT u.id, u.email, u.display_name, u.role, u.created_at,
      (SELECT count(*) FROM orders o WHERE o.user_id = u.id OR lower(o.customer_email) = lower(u.email)) AS order_count,
      (SELECT count(*) FROM entitlements e WHERE e.user_id = u.id) AS entitlement_count
    FROM users u ORDER BY u.created_at DESC
  `;
}

export async function getSalesReport() {
  if (!sql) return [];
  return sql<{ month: string; order_count: number; revenue: number }[]>`
    SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, count(*) AS order_count, sum(total_amount) AS revenue
    FROM orders WHERE status IN ('PAID', 'FULFILLED') GROUP BY DATE_FORMAT(created_at, '%Y-%m') ORDER BY month DESC LIMIT 12
  `;
}

export async function listAuditLogs() {
  if (!sql) return [];
  return sql<{ id: string; action: string; entity_type: string; entity_id: string; actor_email: string | null; created_at: string; metadata: unknown }[]>`
    SELECT a.id, a.action, a.entity_type, a.entity_id, u.email AS actor_email, a.created_at, a.metadata
    FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_user_id ORDER BY a.created_at DESC LIMIT 100
  `;
}

export async function writeAuditLog(actorUserId: string | null, action: string, entityType: string, entityId: string, metadata: unknown = {}) {
  if (!sql) return;
  await sql`INSERT INTO audit_logs (id, actor_user_id, action, entity_type, entity_id, metadata) VALUES (${randomUUID()}, ${actorUserId}, ${action}, ${entityType}, ${entityId}, ${sql.json(JSON.parse(JSON.stringify(metadata)))})`;
}
