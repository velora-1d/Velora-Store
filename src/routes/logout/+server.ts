import { clearSessionCookie, destroySession, SESSION_COOKIE } from '../../lib/server/auth';

export async function POST({ cookies }) {
  await destroySession(cookies.get(SESSION_COOKIE));
  clearSessionCookie(cookies);
  return new Response(null, { status: 303, headers: { location: '/login' } });
}
