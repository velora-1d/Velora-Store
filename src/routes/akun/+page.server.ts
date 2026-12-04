import { claimCustomerOrders, listCustomerOrders } from '../../lib/server/account';
import { requireCustomer } from '../../lib/server/route-access';

export async function load({ locals }) {
  const user = requireCustomer(locals.user);
  await claimCustomerOrders(user.id, user.email);
  return { user, ...(await listCustomerOrders(user.id, user.email)) };
}
