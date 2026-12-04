import { requireAdmin } from '../../lib/server/route-access';

export async function load({ locals, url }) {
  return { user: requireAdmin(locals.user), pathname: url.pathname };
}
