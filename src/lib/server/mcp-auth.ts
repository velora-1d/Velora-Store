import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { sql } from './db';

export const MCP_URL = 'https://store.ve-lora.my.id/mcp';

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createMcpToken(userId: string) {
  if (!sql) throw new Error('Database is not configured');
  const token = `vlt_${randomBytes(32).toString('base64url')}`;
  await sql`
    INSERT INTO mcp_tokens (id, token_hash, token_prefix, created_by)
    VALUES (${randomUUID()}, ${hashToken(token)}, ${token.slice(0, 12)}, ${userId})
  `;
  return token;
}

export async function verifyMcpToken(token: string) {
  if (!sql || !token) return false;
  const rows = await sql<{ id: string }[]>`
    SELECT id FROM mcp_tokens
    WHERE token_hash = ${hashToken(token)} AND revoked_at IS NULL
    LIMIT 1
  `;
  return rows.length > 0;
}

export async function listMcpTokens() {
  if (!sql) return [];
  return sql<{ id: string; token_prefix: string; created_at: string; revoked_at: string | null }[]>`
    SELECT id, token_prefix, created_at, revoked_at
    FROM mcp_tokens ORDER BY created_at DESC LIMIT 20
  `;
}
