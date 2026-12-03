import { redirect } from '@sveltejs/kit';
import { listAuditLogs } from '../../../lib/server/admin';

export async function load({ locals }) {
  if (!locals.user || locals.user.role !== 'ADMIN') throw redirect(303, '/login');
  return { logs: await listAuditLogs() };
}
