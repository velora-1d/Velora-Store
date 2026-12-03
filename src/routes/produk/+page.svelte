<script>
  import { formatIDR } from '../../lib/products';
  export let data;
</script>

<svelte:head><title>Produk — Velora Store</title></svelte:head>

<main class="catalog-page">
  <header class="catalog-header"><a class="electro-logo" href="/"><span class="electro-logo-icon">⌁</span><span>velora</span></a><a href="/">← Kembali ke storefront</a></header>
  <section class="catalog-heading"><p class="electro-kicker">VELORA STORE / KOLEKSI</p><h1>Produk untuk creator.</h1><p>Pilih tools, kit, dan produk yang paling cocok untuk kebutuhanmu.</p></section>
  <section class="catalog-grid">
    {#each data.products as product}
      <article class="catalog-card"><div class="catalog-card-art {product.accent}">{#if product.imageUrl}<img src={product.imageUrl} alt={product.name} loading="lazy" />{:else}{product.mark}{/if}</div><div class="catalog-card-body"><p>{product.eyebrow}</p><h2>{product.name}</h2><strong>{formatIDR(product.price)}</strong><a href={`/produk/${product.slug ?? product.id}`}>Lihat detail →</a></div></article>
    {/each}
  </section>
</main>
