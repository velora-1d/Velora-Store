import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/server';
import { verifyMcpToken } from '../../lib/server/mcp-auth';
import { createMcpServer } from '../../lib/server/mcp';

function unauthorized() {
  return new Response(JSON.stringify({ error: 'Bearer token required' }), {
    status: 401,
    headers: { 'content-type': 'application/json', 'www-authenticate': 'Bearer' }
  });
}

async function handle({ request }: { request: Request }) {
  const authorization = request.headers.get('authorization') ?? '';
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1]?.trim() ?? '';
  if (!(await verifyMcpToken(token))) return unauthorized();

  const server = createMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  await server.connect(transport);
  return transport.handleRequest(request);
}

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
