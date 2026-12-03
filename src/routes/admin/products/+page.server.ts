import { fail, redirect } from '@sveltejs/kit';
import {
  archiveProduct,
  createProduct,
  listManagedProducts,
  syncLynkProductsToDatabase,
  updateProduct,
  type ProductInput
} from '../../../lib/server/products';
import { writeAuditLog } from '../../../lib/server/admin';
import { fetchLynkProducts } from '../../../lib/server/lynk';

type ProductFormInput = ProductInput & { id: string };

function requireAdmin(locals: App.Locals) {
  if (!locals.user || locals.user.role !== 'ADMIN') throw redirect(303, '/login');
}

function inputFrom(form: FormData): ProductFormInput {
  return {
    id: String(form.get('id') ?? ''),
    slug: String(form.get('slug') ?? '').trim().toLowerCase(),
    name: String(form.get('name') ?? '').trim(),
    eyebrow: String(form.get('eyebrow') ?? 'CREATOR KIT').trim().toUpperCase(),
    description: String(form.get('description') ?? '').trim(),
    price: Number(form.get('price') ?? 0),
    originalPrice: Number(form.get('originalPrice') ?? 0),
    type: String(form.get('type') ?? 'Digital') === 'Physical' ? 'Physical' : 'Digital',
    status: String(form.get('status') ?? 'DRAFT') === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
    checkoutUrl: String(form.get('checkoutUrl') ?? '').trim(),
    lynkBlockId: String(form.get('lynkBlockId') ?? '').trim(),
    imageUrl: String(form.get('imageUrl') ?? '').trim()
  };
}

function validate(input: ProductFormInput) {
  if (!input.slug || !/^[a-z0-9-]+$/.test(input.slug)) return 'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.';
  if (!input.name || !input.checkoutUrl || !input.price || input.price < 0) return 'Nama, harga, dan checkout URL wajib diisi.';
  try { new URL(input.checkoutUrl); } catch { return 'Checkout URL tidak valid.'; }
  if (input.imageUrl && !input.imageUrl.startsWith('/uploads/products/')) {
    try { new URL(input.imageUrl); } catch { return 'URL gambar tidak valid.'; }
  }
  return null;
}

export async function load({ locals, fetch }) {
  requireAdmin(locals);
  const [products, lynkProducts] = await Promise.all([
    listManagedProducts(),
    fetchLynkProducts(fetch).catch(() => null)
  ]);
  return {
    products,
    lynkProducts: lynkProducts ?? []
  };
}

export const actions = {
  save: async ({ request, locals }) => {
    requireAdmin(locals);
    const input = inputFrom(await request.formData());
    const validationError = validate(input);
    if (validationError) return fail(400, { error: validationError, input });
    try {
      if (input.id) {
        await updateProduct(input.id, input);
        await writeAuditLog(locals.user?.id ?? null, 'PRODUCT_UPDATED', 'product', input.id, { slug: input.slug, status: input.status });
      } else {
        await createProduct(input);
        await writeAuditLog(locals.user?.id ?? null, 'PRODUCT_CREATED', 'product', input.slug, { slug: input.slug, status: input.status });
      }
      return { success: true };
    } catch (error) {
      console.error('[velora] product save failed', error);
      return fail(400, { error: 'Ops, produk gagal disimpan. Cek slug atau Lynk block ID.', input });
    }
  },
  archive: async ({ request, locals }) => {
    requireAdmin(locals);
    const form = await request.formData();
    const id = String(form.get('id') ?? '');
    if (!id) return fail(400, { error: 'Produk tidak ditemukan.' });
    await archiveProduct(id);
    await writeAuditLog(locals.user?.id ?? null, 'PRODUCT_ARCHIVED', 'product', id);
    return { success: true };
  },
  syncLynk: async ({ locals, fetch }) => {
    requireAdmin(locals);
    try {
      const lynkProducts = await fetchLynkProducts(fetch);
      if (!lynkProducts?.length) {
        return fail(400, { error: 'Tidak ada produk ditemukan di Lynk.id atau LYNK_API_KEY belum aktif.' });
      }
      const { syncedCount } = await syncLynkProductsToDatabase(lynkProducts);
      await writeAuditLog(locals.user?.id ?? null, 'PRODUCTS_SYNCED_LYNK', 'product', 'lynk_bulk', { count: syncedCount });
      return { success: true, syncedCount };
    } catch (error) {
      console.error('[velora] Lynk bulk sync failed', error);
      return fail(500, { error: 'Gagal sinkronisasi produk dari Lynk.id.' });
    }
  }
};
