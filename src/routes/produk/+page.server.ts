import { products as fallbackProducts } from '../../lib/products';
import { listManagedProducts } from '../../lib/server/products';

export async function load() {
  const managed = await listManagedProducts();
  const products = managed.length ? managed.filter((product) => product.status === 'PUBLISHED') : fallbackProducts;
  return { products };
}
