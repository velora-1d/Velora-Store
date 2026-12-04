import type { Product } from '../products';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type LynkBlock = {
  block_id: string;
  name: string;
  price: number | null;
  original_price: number | null;
  type: string;
  checkout_url: string;
  image_url?: string | null;
};

type LynkResponse = {
  status: string;
  data?: { items?: LynkBlock[] };
};

const accents = ['sky', 'lime', 'peach', 'violet', 'yellow', 'coral'];

function eyebrowFor(name: string) {
  const normalized = name.toLowerCase();
  if (normalized.includes('website')) return 'AI PLAYBOOK';
  if (normalized.includes('automation')) return 'AUTOMATION';
  return 'CREATOR KIT';
}

function markFor(name: string) {
  const words = name.split(/\s+/).filter(Boolean).slice(0, 2);
  return words.join('\n').toUpperCase();
}

function mapBlock(block: LynkBlock, index: number): Product {
  return {
    id: block.block_id,
    name: block.name,
    eyebrow: eyebrowFor(block.name),
    price: block.price ?? 0,
    originalPrice: block.original_price ?? block.price ?? 0,
    type: block.type === 'digital' ? 'Digital' : block.type,
    accent: accents[index % accents.length],
    mark: markFor(block.name),
    checkoutUrl: block.checkout_url,
    imageUrl: block.image_url ?? null
  };
}

export async function fetchLynkProducts(fetchFn: typeof fetch): Promise<Product[] | null> {
  const apiKey = getLynkApiKey();
  if (!apiKey) return null;

  const response = await fetchFn('https://api.lynk.id/v1/blocks?limit=100', {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Lynk.id request failed with ${response.status}`);
  }

  const payload = (await response.json()) as LynkResponse;
  if (payload.status !== 'success' || !payload.data?.items) {
    throw new Error('Lynk.id returned an invalid product response');
  }

  return payload.data.items.map(mapBlock);
}

export function getLynkApiKey() {
  return process.env.LYNK_API_KEY?.trim() ?? readLocalApiKey();
}

function readLocalApiKey() {
  try {
    const envFile = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
    return envFile.match(/^LYNK_API_KEY=(.+)$/m)?.[1]?.trim();
  } catch {
    return undefined;
  }
}
