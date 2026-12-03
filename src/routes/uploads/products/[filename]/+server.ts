import { error } from '@sveltejs/kit';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function GET({ params }) {
  const { filename } = params;
  if (!/^[a-z0-9-]+\.webp$/i.test(filename)) {
    throw error(400, 'Invalid filename');
  }

  try {
    const filePath = resolve(process.cwd(), 'uploads/products', filename);
    const bytes = await readFile(filePath);
    return new Response(bytes, {
      headers: {
        'Content-Type': 'image/webp',
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    });
  } catch {
    throw error(404, 'Image not found');
  }
}
