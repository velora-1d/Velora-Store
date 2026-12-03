import { fail, redirect } from '@sveltejs/kit';
import { createSession, registerUser, setSessionCookie } from '../../../lib/server/auth';

export const actions = {
  default: async ({ request, cookies }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim().toLowerCase();
    const displayName = String(form.get('displayName') ?? '').trim();
    const password = String(form.get('password') ?? '');
    if (!displayName || !/^\S+@\S+\.\S+$/.test(email) || password.length < 12) return fail(400, { email, displayName, error: 'Nama, email valid, dan password minimal 12 karakter wajib diisi.' });
    try {
      const user = await registerUser(email, password, displayName);
      setSessionCookie(cookies, await createSession(user.id));
      throw redirect(303, '/akun');
    } catch (error) {
      if (error && typeof error === 'object' && 'status' in error) throw error;
      return fail(400, { email, displayName, error: 'Email sudah terdaftar atau pendaftaran gagal.' });
    }
  }
};
