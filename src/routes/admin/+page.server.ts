import { redirect } from '@sveltejs/kit';
import { getAdminOverview } from '../../lib/server/admin';

export async function load({ locals }) {
  if (!locals.user) throw redirect(303, '/login');
  return { user: locals.user, overview: await getAdminOverview() };
}
