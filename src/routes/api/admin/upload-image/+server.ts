import { json } from '@sveltejs/kit';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const MAX_BYTES = 2 * 1024 * 1024;

export async function POST({ request, locals }) {
  if (!locals.user) return json({ error: 'Login admin diperlukan.' }, { status: 401 });
  if (locals.user.role !== 'ADMIN') return json({ error: 'Akses khusus admin.' }, { status: 403 });

  const form = await request.formData();
  const file = form.get('file');
  if (!(file instanceof File) || file.size === 0) {
    return json({ error: 'File gambar wajib dipilih.' }, { status: 400 });
  }
  if (file.type !== 'image/webp') {
    return json({ error: 'Format gambar harus WebP.' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return json({ error: 'Ukuran gambar maksimal 2 MB.' }, { status: 400 });
  }

  const filename = `${randomUUID()}.webp`;
  const uploadDir = resolve(process.cwd(), 'uploads/products');
  await mkdir(uploadDir, { recursive: true });
  await writeFile(resolve(uploadDir, filename), Buffer.from(await file.arrayBuffer()));

  return json({ url: `/uploads/products/${filename}`, size: file.size });
}
