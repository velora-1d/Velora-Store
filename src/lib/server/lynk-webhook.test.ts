import { describe, expect, it } from 'vitest';
import { createLynkSignature, verifyLynkSignature } from './lynk-webhook';

describe('Lynk webhook signatures', () => {
  const input = { total: 15000, refId: 'lynk-ref-1', messageId: 'message-1', key: 'merchant-secret' };

  it('accepts a signature generated from the webhook fields', () => {
    const signature = createLynkSignature(input.total, input.refId, input.messageId, input.key);
    expect(verifyLynkSignature(signature, input.total, input.refId, input.messageId, input.key)).toBe(true);
  });

  it.each([
    ['total', { total: 15001 }],
    ['refId', { refId: 'other-ref' }],
    ['message id', { messageId: 'other-message' }],
    ['merchant key', { key: 'other-secret' }]
  ])('rejects a changed %s', (_, change) => {
    const signature = createLynkSignature(input.total, input.refId, input.messageId, input.key);
    const changed = { ...input, ...change };
    expect(verifyLynkSignature(signature, changed.total, changed.refId, changed.messageId, changed.key)).toBe(false);
  });

  it('rejects malformed signatures', () => {
    expect(verifyLynkSignature('not-a-hash', input.total, input.refId, input.messageId, input.key)).toBe(false);
    expect(verifyLynkSignature('', input.total, input.refId, input.messageId)).toBe(false);
  });
});
