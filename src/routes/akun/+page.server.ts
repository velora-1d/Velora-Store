import { redirect } from '@sveltejs/kit';
import { claimCustomerOrders, listCustomerOrders } from '../../lib/server/account';

export async function load({ locals }) {
  if (!locals.user || locals.user.role !== 'CUSTOMER') throw redirect(303, '/akun/login');
  await claimCustomerOrders(locals.user.id, locals.user.email);
  return { user: locals.user, ...(await listCustomerOrders(locals.user.id, locals.user.email)) };
}
