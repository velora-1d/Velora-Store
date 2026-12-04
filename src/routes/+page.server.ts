import { products as fallbackProducts } from '../lib/products';
import { loadCatalogFromDatabase } from '../lib/server/catalog';
import { fetchLynkProducts } from '../lib/server/lynk';
import { readCart, setCartCookie, CART_COOKIE } from '../lib/server/cart';

export async function load({ fetch, locals, cookies }) {
  const cart = await readCart({ userId: locals.user?.id, guestToken: cookies.get(CART_COOKIE) });
  if (!cookies.get(CART_COOKIE) && cart.guestToken) setCartCookie(cookies, cart.guestToken);
  try {
    const databaseProducts = await loadCatalogFromDatabase();
    if (databaseProducts) return { products: databaseProducts, source: 'database', cartCount: cart.count, user: locals.user ?? null };

    const products = await fetchLynkProducts(fetch);
    return { products: products ?? fallbackProducts, source: products ? 'lynk' : 'fallback', cartCount: cart.count, user: locals.user ?? null };
  } catch (error) {
    console.error('[velora] Lynk catalog sync failed', error);
    return { products: fallbackProducts, source: 'fallback', cartCount: cart.count, user: locals.user ?? null };
  }
}
