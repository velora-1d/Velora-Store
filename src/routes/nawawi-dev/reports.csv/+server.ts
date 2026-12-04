import { getSalesReport } from '../../../lib/server/admin';
import { requireAdmin } from '../../../lib/server/route-access';

export async function GET({ locals }) {
  requireAdmin(locals.user);
  const rows = await getSalesReport();
  const csv = ['month,paid_orders,revenue', ...rows.map((row) => `${row.month},${row.order_count},${row.revenue}`)].join('\n');
  return new Response(`${csv}\n`, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="velora-sales-report.csv"' } });
}
