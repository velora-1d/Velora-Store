import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { products } from '../products';

const storeUrl = 'https://store.ve-lora.my.id';
const defaultAccount = process.env.META_DEFAULT_AD_ACCOUNT_ID ?? '';
const metaToken = process.env.META_ACCESS_TOKEN ?? '';
const metaVersion = process.env.META_API_VERSION ?? 'v21.0';

function productContext(productId: string) {
  const product = products.find((item) => item.id === productId);
  if (!product) return null;
  return {
    ...product,
    productUrl: `${storeUrl}/produk/${product.id}`
  };
}

async function createMetaCampaign(name: string, objective: string, dailyBudget: number) {
  if (!metaToken || !defaultAccount) {
    return { error: 'Meta Ads environment is not configured on the server' };
  }
  const body = new URLSearchParams({
    access_token: metaToken,
    name,
    objective: objective || 'OUTCOME_SALES',
    status: 'PAUSED',
    special_ad_categories: '[]'
  });
  if (dailyBudget > 0) body.set('daily_budget', String(dailyBudget));
  const response = await fetch(`https://graph.facebook.com/${metaVersion}/act_${defaultAccount.replace(/^act_/, '')}/campaigns`, {
    method: 'POST',
    body
  });
  return response.json();
}

export function createMcpServer() {
  const server = new McpServer({ name: 'velora-store', version: '1.0.0' });

  server.registerTool('list_store_products', {
    title: 'List Velora products',
    description: 'List Velora products with product URLs and checkout URLs.'
  }, async () => ({
    content: [{ type: 'text', text: JSON.stringify({ storeUrl, products }, null, 2) }]
  }));

  server.registerTool('get_product_ad_context', {
    title: 'Get product ad context',
    description: 'Get product data an AI agent needs to prepare a Meta ad.',
    inputSchema: { product_id: z.string() }
  }, async ({ product_id }) => {
    const product = productContext(product_id);
    if (!product) return { content: [{ type: 'text', text: JSON.stringify({ error: 'Product not found' }) }], isError: true };
    return { content: [{ type: 'text', text: JSON.stringify({ product, storeUrl }, null, 2) }] };
  });

  server.registerTool('create_campaign_for_product', {
    title: 'Create paused Meta campaign',
    description: 'Create a Meta campaign for a Velora product. Campaigns are always created PAUSED.',
    inputSchema: {
      product_id: z.string(),
      campaign_name: z.string().optional(),
      objective: z.string().optional(),
      daily_budget: z.number().int().positive().optional()
    }
  }, async ({ product_id, campaign_name, objective, daily_budget }) => {
    const product = productContext(product_id);
    if (!product) return { content: [{ type: 'text', text: JSON.stringify({ error: 'Product not found' }) }], isError: true };
    const name = campaign_name || `Velora | ${product.name} | Sales`;
    const campaign = await createMetaCampaign(name, objective || 'OUTCOME_SALES', daily_budget || 0);
    return { content: [{ type: 'text', text: JSON.stringify({ product, campaign }, null, 2) }] };
  });

  return server;
}
