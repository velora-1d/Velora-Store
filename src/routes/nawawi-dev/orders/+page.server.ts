import { listAdminOrders } from '../../../lib/server/admin';
import { requireAdmin } from '../../../lib/server/route-access';

export async function load({ locals }) {
  requireAdmin(locals.user);
  return { orders: await listAdminOrders() };
}
