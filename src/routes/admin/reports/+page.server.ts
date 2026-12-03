import { redirect } from '@sveltejs/kit';
import { getSalesReport } from '../../../lib/server/admin';

export async function load({ locals }) {
  if (!locals.user || locals.user.role !== 'ADMIN') throw redirect(303, '/login');
  return { report: await getSalesReport() };
}
