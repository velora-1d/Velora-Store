import { redirect } from '@sveltejs/kit';

export async function load({ locals, url }) {
  if (!locals.user) throw redirect(303, '/login');
  return { user: locals.user, pathname: url.pathname };
}
