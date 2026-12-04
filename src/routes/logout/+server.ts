import { clearSessionCookie, destroySession, getUserFromSession, SESSION_COOKIE } from '../../lib/server/auth';

export async function POST({ cookies }) {
  const sessionId = cookies.get(SESSION_COOKIE);
  const user = await getUserFromSession(sessionId);
  await destroySession(sessionId);
  clearSessionCookie(cookies);
  return new Response(null, { status: 303, headers: { location: user?.role === 'ADMIN' ? '/login' : '/' } });
}
