import { json } from '@sveltejs/kit';
import { applyPaymentReceived, lynkMerchantKey } from '../../../../lib/server/orders';
import { verifyLynkSignature } from '../../../../lib/server/lynk-webhook';

type WebhookPayload = { event?: string; message_id?: string; data?: { message_id?: string; message_data?: { refId?: string; customer?: { email?: string }; totals?: { grandTotal?: number }; items?: Array<{ utm_params?: Record<string, string> }> } } };

export async function POST({ request }) {
  const rawBody = await request.text();
  let payload: WebhookPayload;
  try { payload = JSON.parse(rawBody) as WebhookPayload; } catch { return json({ error: 'Invalid JSON' }, { status: 400 }); }
  if (!payload.event && !payload.data?.message_data) return json({ ok: true, test: true });
  if (payload.event !== 'payment.received') return json({ ok: true, ignored: true });
  const messageData = payload.data?.message_data;
  const refId = messageData?.refId;
  const grandTotal = Number(messageData?.totals?.grandTotal ?? 0);
  const localOrderId = messageData?.items?.map((item) => item.utm_params?.utm_content).find(Boolean);
  const messageId = request.headers.get('x-lynk-message-id') ?? payload.message_id ?? payload.data?.message_id;
  const signature = request.headers.get('x-lynk-signature');
  if (!refId || !messageId || !signature || !verifyLynkSignature(signature, grandTotal, refId, messageId, lynkMerchantKey)) return json({ error: 'Invalid webhook signature' }, { status: 401 });
  const result = await applyPaymentReceived({ eventId: messageId, refId, localOrderId, grandTotal, customerEmail: messageData?.customer?.email ?? '', payload });
  return json({ ok: true, ...result });
}
