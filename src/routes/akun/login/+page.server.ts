import { fail, redirect } from '@sveltejs/kit';
import { authenticateUser, createSession, setSessionCookie } from '../../../lib/server/auth';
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
    const email = String(form.get('email') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const next = safeNext(String(form.get('next') ?? '/akun'));
    const user = await authenticateUser(email, password);
    if (!user || user.role !== 'CUSTOMER') return fail(401, { email, error: 'Email atau password customer tidak valid.' });
    await mergeGuestCartIntoUser(cookies.get(CART_COOKIE), user.id);
    clearCartCookie(cookies);
    setSessionCookie(cookies, await createSession(user.id));
    throw redirect(303, next);
  }
};
