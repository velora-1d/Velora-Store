<script>
  import { formatIDR } from '../../lib/products';
  import ProductShare from '../../lib/components/ProductShare.svelte';
  export let data;
</script>

<svelte:head><title>Produk — Velora Store</title></svelte:head>

<main class="catalog-page">
  <header class="catalog-header"><a class="electro-logo" href="/" aria-label="Velora Store home"><img class="electro-logo-image" src="/velora-logo.png" alt="Velora" /></a><a href="/">← Kembali ke beranda</a></header>
  <section class="catalog-heading"><p class="electro-kicker">VELORA STORE / KOLEKSI</p><h1>Produk untuk creator.</h1><p>Pilih tools, kit, dan produk yang paling cocok untuk kebutuhanmu.</p></section>
  <section class="catalog-grid">
    {#each data.products as product}
      <article class="catalog-card"><div class="catalog-card-art {product.accent}">{#if product.imageUrl}<img src={product.imageUrl} alt={product.name} loading="lazy" />{:else}{product.mark}{/if}</div><div class="catalog-card-body"><p>{product.eyebrow}</p><h2>{product.name}</h2><strong>{formatIDR(product.price)}</strong><div class="catalog-card-links"><a href={`/produk/${product.slug ?? product.id}`}>Lihat detail →</a><ProductShare compact productId={product.id} productSlug={product.slug} productName={product.name} /></div></div></article>
    {/each}
  </section>
</main>
