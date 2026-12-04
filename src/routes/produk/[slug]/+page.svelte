<script>
  import { formatIDR } from '../../../lib/products';
  import ProductShare from '../../../lib/components/ProductShare.svelte';
  export let data;
</script>

<svelte:head>
  <title>{data.product.name} — Velora Store</title>
  <meta name="description" content={data.product.description ?? `${data.product.name} — ${data.product.eyebrow} dari Velora Store. Lihat detail produk dan checkout online.`} />
  <link rel="canonical" href={data.shareUrl} />
  <meta property="og:type" content="product" />
  <meta property="og:site_name" content="Velora Store" />
  <meta property="og:title" content={`${data.product.name} — Velora Store`} />
  <meta property="og:description" content={data.product.description ?? `${data.product.name} — ${data.product.eyebrow} dari Velora Store. Lihat detail produk dan checkout online.`} />
  <meta property="og:url" content={data.shareUrl} />
  <meta property="og:image" content={data.shareImage} />
  <meta property="og:image:alt" content={data.product.name} />
  <meta property="product:price:amount" content={`${data.product.price}`} />
  <meta property="product:price:currency" content="IDR" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={`${data.product.name} — Velora Store`} />
  <meta name="twitter:description" content={data.product.description ?? `${data.product.name} dari Velora Store.`} />
  <meta name="twitter:image" content={data.shareImage} />
</svelte:head>

<main class="detail-page">
  <header class="catalog-header"><a class="electro-logo" href="/" aria-label="Velora Store home"><img class="electro-logo-image" src="/velora-logo.png" alt="Velora" /></a><a href="/produk">← Semua produk</a></header>
  <section class="detail-card"><div class="detail-art {data.product.accent}">{#if data.product.imageUrl}<img src={data.product.imageUrl} alt={data.product.name} />{:else}{data.product.mark}{/if}</div><div class="detail-copy"><p class="electro-kicker">{data.product.eyebrow}</p><h1>{data.product.name}</h1><p class="detail-description">{data.product.description ?? 'Toolkit praktis untuk membantu workflow creator menjadi lebih cepat, rapi, dan konsisten.'}</p><strong class="detail-price">{formatIDR(data.product.price)}</strong><div class="detail-actions"><form method="POST" action="/api/cart"><input type="hidden" name="productId" value={data.product.id} /><input type="hidden" name="returnTo" value="/keranjang" /><button class="electro-primary-button" type="submit">Tambah ke keranjang</button></form><form class="checkout-form" method="POST" action={`/api/checkout?next=/produk/${data.product.slug ?? data.product.id}`}><input type="hidden" name="productId" value={data.product.id} /><label for="buyer-email">Email untuk order</label><input id="buyer-email" name="email" type="email" placeholder="kamu@email.com" required /><button class="electro-primary-button" type="submit">Checkout sekarang →</button></form><ProductShare productId={data.product.id} productSlug={data.product.slug} productName={data.product.name} /></div><p class="detail-note">Email dipakai untuk menghubungkan order dan akses produk setelah pembayaran.</p></div></section>
</main>
