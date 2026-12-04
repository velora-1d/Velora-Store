import { listAdminUsers } from '../../../lib/server/admin';
import { requireAdmin } from '../../../lib/server/route-access';

export async function load({ locals }) {
  requireAdmin(locals.user);
  return { users: await listAdminUsers() };
}
