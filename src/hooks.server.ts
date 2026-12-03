import type { Handle } from '@sveltejs/kit/hooks';
import { getUserFromSession, SESSION_COOKIE } from './lib/server/auth';

const attempts = new Map<string, { count: number; resetAt: number }>();
const AUTH_LIMIT = 10;
const AUTH_WINDOW_MS = 15 * 60 * 1000;

function isRateLimited(key: string) {
  const now = Date.now();
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + AUTH_WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > AUTH_LIMIT;
}

export const handle: Handle = async ({ event, resolve }) => {
  const isAuthPost = event.request.method === 'POST' && ['/login', '/akun/login', '/akun/register'].includes(event.url.pathname);
  if (isAuthPost) {
    let address = 'unknown';
    try { address = event.getClientAddress(); } catch { /* adapter may not expose an address in local tests */ }
    if (isRateLimited(`${address}:${event.url.pathname}`)) {
      return new Response(JSON.stringify({ error: 'Terlalu banyak percobaan. Coba lagi beberapa menit.' }), {
        status: 429,
        headers: { 'content-type': 'application/json', 'retry-after': '900' }
      });
    }
  }

  event.locals.user = await getUserFromSession(event.cookies.get(SESSION_COOKIE));
  const startedAt = performance.now();
  const response = await resolve(event);
  if (event.url.pathname !== '/api/health') {
    console.info(`[http] ${event.request.method} ${event.url.pathname} ${response.status} ${Math.round(performance.now() - startedAt)}ms`);
  }
  return response;
};
