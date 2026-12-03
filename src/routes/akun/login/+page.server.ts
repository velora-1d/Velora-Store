import { fail, redirect } from '@sveltejs/kit';
import { authenticateUser, createSession, setSessionCookie } from '../../../lib/server/auth';

export const actions = {
  default: async ({ request, cookies }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const user = await authenticateUser(email, password);
    if (!user || user.role !== 'CUSTOMER') return fail(401, { email, error: 'Email atau password customer tidak valid.' });
    setSessionCookie(cookies, await createSession(user.id));
    throw redirect(303, '/akun');
  }
};
