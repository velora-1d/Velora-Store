import { fail, redirect } from '@sveltejs/kit';
import { authenticateUser, createSession, setSessionCookie } from '../../lib/server/auth';

export function load({ locals }) {
  if (locals.user?.role === 'ADMIN') throw redirect(303, '/nawawi-dev');
  if (locals.user?.role === 'CUSTOMER') throw redirect(303, '/akun');
  return {};
}

export const actions = {
  default: async ({ request, cookies }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');

    if (!email || !password) {
      return fail(400, { email, error: 'Email dan password wajib diisi.' });
    }

    const user = await authenticateUser(email, password);
    if (!user || user.role !== 'ADMIN') {
      return fail(401, { email, error: 'Email atau password tidak valid.' });
    }

    const sessionId = await createSession(user.id);
    setSessionCookie(cookies, sessionId);
    throw redirect(303, '/nawawi-dev');
  }
};
