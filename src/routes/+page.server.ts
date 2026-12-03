import { products as fallbackProducts } from '../lib/products';
import { loadCatalogFromDatabase } from '../lib/server/catalog';
import { fetchLynkProducts } from '../lib/server/lynk';

export async function load({ fetch }) {
  try {
    const databaseProducts = await loadCatalogFromDatabase();
    if (databaseProducts) return { products: databaseProducts, source: 'database' };

    const products = await fetchLynkProducts(fetch);
    return { products: products ?? fallbackProducts, source: products ? 'lynk' : 'fallback' };
  } catch (error) {
    console.error('[velora] Lynk catalog sync failed', error);
    return { products: fallbackProducts, source: 'fallback' };
  }
}
