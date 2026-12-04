import { CART_COOKIE, readCart, setCartCookie } from '../../lib/server/cart';

export async function load({ locals, cookies }) {
  const cart = await readCart({ userId: locals.user?.id, guestToken: cookies.get(CART_COOKIE) });
  if (!cookies.get(CART_COOKIE) && cart.guestToken) setCartCookie(cookies, cart.guestToken);
  return { cart, user: locals.user ?? null };
}
