import { getAdminOverview } from '../../lib/server/admin';
import { requireAdmin } from '../../lib/server/route-access';

export async function load({ locals }) {
  return { user: requireAdmin(locals.user), overview: await getAdminOverview() };
}
