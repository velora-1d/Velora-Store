import { fail, redirect } from '@sveltejs/kit';
import { createSession, registerUser, setSessionCookie } from '../../../lib/server/auth';
import { CART_COOKIE, clearCartCookie, mergeGuestCartIntoUser } from '../../../lib/server/cart';

function safeNext(value: string) { return value.startsWith('/') && !value.startsWith('//') ? value : '/akun'; }

export function load({ url, locals }) {
  const next = safeNext(url.searchParams.get('next') ?? '/akun');
  if (locals.user?.role === 'ADMIN') throw redirect(303, '/nawawi-dev');
  if (locals.user?.role === 'CUSTOMER') throw redirect(303, next);
  return { next };
}

export const actions = {
  default: async ({ request, cookies }) => {
    const form = await request.formData();
    const email = String(form.get('email') ?? '').trim().toLowerCase();
    const displayName = String(form.get('displayName') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const next = safeNext(String(form.get('next') ?? '/akun'));
    if (!displayName || !/^\S+@\S+\.\S+$/.test(email) || password.length < 12) return fail(400, { email, displayName, error: 'Nama, email valid, dan password minimal 12 karakter wajib diisi.' });
    try {
      const user = await registerUser(email, password, displayName);
      await mergeGuestCartIntoUser(cookies.get(CART_COOKIE), user.id);
      clearCartCookie(cookies);
      setSessionCookie(cookies, await createSession(user.id));
      throw redirect(303, next);
    } catch (error) {
      if (error && typeof error === 'object' && 'status' in error) throw error;
      return fail(400, { email, displayName, error: 'Email sudah terdaftar atau pendaftaran gagal.' });
    }
  }
};
