import { fail } from '@sveltejs/kit';
import { fulfillmentStatuses, listFulfillments, updateFulfillment, type FulfillmentStatus } from '../../../lib/server/fulfillment';
import { writeAuditLog } from '../../../lib/server/admin';
import { requireAdmin } from '../../../lib/server/route-access';

export async function load({ locals }) {
  requireAdmin(locals.user);
  return { fulfillments: await listFulfillments(), statuses: fulfillmentStatuses };
}

export const actions = {
  update: async ({ request, locals }) => {
    requireAdmin(locals.user);
    const form = await request.formData();
    const id = String(form.get('id') ?? '');
    const status = String(form.get('status') ?? '') as FulfillmentStatus;
    if (!id || !fulfillmentStatuses.includes(status)) return fail(400, { error: 'Status fulfillment tidak valid.' });
    await updateFulfillment(id, status, String(form.get('carrier') ?? ''), String(form.get('trackingNumber') ?? ''));
    await writeAuditLog(locals.user?.id ?? null, 'FULFILLMENT_UPDATED', 'fulfillment', id, { status });
    return { success: true };
  }
};
