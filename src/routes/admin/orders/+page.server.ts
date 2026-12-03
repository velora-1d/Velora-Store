import { redirect } from '@sveltejs/kit';
import { listAdminOrders } from '../../../lib/server/admin';

export async function load({ locals }) {
  if (!locals.user || locals.user.role !== 'ADMIN') throw redirect(303, '/login');
  return { orders: await listAdminOrders() };
}
