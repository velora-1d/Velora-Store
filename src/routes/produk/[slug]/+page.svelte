<script>
  import { formatIDR } from '../../../lib/products';
  export let data;
</script>

<svelte:head><title>{data.product.name} — Velora Store</title></svelte:head>

<main class="detail-page">
  <header class="catalog-header"><a class="electro-logo" href="/"><span class="electro-logo-icon">⌁</span><span>velora</span></a><a href="/produk">← Semua produk</a></header>
  <section class="detail-card"><div class="detail-art {data.product.accent}">{#if data.product.imageUrl}<img src={data.product.imageUrl} alt={data.product.name} />{:else}{data.product.mark}{/if}</div><div class="detail-copy"><p class="electro-kicker">{data.product.eyebrow}</p><h1>{data.product.name}</h1><p class="detail-description">{data.product.description ?? 'Toolkit praktis untuk membantu workflow creator menjadi lebih cepat, rapi, dan konsisten.'}</p><strong class="detail-price">{formatIDR(data.product.price)}</strong><form class="checkout-form" method="POST" action="/api/checkout"><input type="hidden" name="productId" value={data.product.id} /><label for="buyer-email">Email untuk order</label><input id="buyer-email" name="email" type="email" placeholder="kamu@email.com" required /><button class="electro-primary-button" type="submit">Checkout via Lynk.id →</button></form><p class="detail-note">Email dipakai untuk menghubungkan order dan akses produk setelah pembayaran.</p></div></section>
</main>
