import { json } from '@sveltejs/kit';
import { createMcpToken, listMcpTokens, MCP_URL } from '../../../../lib/server/mcp-auth';
import { requireAdmin } from '../../../../lib/server/route-access';

export async function GET({ locals }) {
  requireAdmin(locals.user);
  return json({ url: MCP_URL, tokens: await listMcpTokens() });
}

export async function POST({ locals }) {
  const user = requireAdmin(locals.user);
  return json({ url: MCP_URL, token: await createMcpToken(user.id) }, { status: 201 });
}
