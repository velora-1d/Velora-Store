import { redirect } from '@sveltejs/kit';
import type { AuthUser } from './auth';

export function requireAdmin(user: AuthUser | null | undefined): AuthUser {
  if (!user) throw redirect(303, '/login');
  if (user.role !== 'ADMIN') throw redirect(303, '/akun');
  return user;
}

export function requireCustomer(user: AuthUser | null | undefined): AuthUser {
  if (!user) throw redirect(303, '/akun/login');
  if (user.role !== 'CUSTOMER') throw redirect(303, '/nawawi-dev');
  return user;
}
