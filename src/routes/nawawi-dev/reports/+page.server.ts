import { getSalesReport } from '../../../lib/server/admin';
import { requireAdmin } from '../../../lib/server/route-access';

export async function load({ locals }) {
  requireAdmin(locals.user);
  return { report: await getSalesReport() };
}
