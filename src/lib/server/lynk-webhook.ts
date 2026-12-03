import { createHash, timingSafeEqual } from 'node:crypto';

export function createLynkSignature(grandTotal: number, refId: string, messageId: string, merchantKey: string) {
  return createHash('sha256').update(`${grandTotal}${refId}${messageId}${merchantKey}`).digest('hex');
}

export function verifyLynkSignature(signature: string, grandTotal: number, refId: string, messageId: string, merchantKey?: string) {
  if (!merchantKey) return false;
  const received = Buffer.from(signature, 'utf8');
  const expected = Buffer.from(createLynkSignature(grandTotal, refId, messageId, merchantKey), 'utf8');
  return received.length === expected.length && timingSafeEqual(received, expected);
}
