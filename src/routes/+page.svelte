<script>
  import { categories, formatIDR, products as fallbackProducts } from '../lib/products';

  export let data;

  $: products = data.products ?? fallbackProducts;
  let query = '';
  let activeCategory = 'Semua';
  let categoriesOpen = false;

  $: visibleProducts = products.filter((product) => {
    const matchesQuery = product.name.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = activeCategory === 'Semua'
      || product.eyebrow === activeCategory.toUpperCase()
      || (activeCategory === 'Digital' && product.type === 'Digital');
    return matchesQuery && matchesCategory;
  });
</script>

<svelte:head>
  <title>Velora Store — Produk untuk creator</title>
  <meta name="description" content="Produk digital dan fisik untuk membantu creator bekerja lebih cepat." />
</svelte:head>

<div class="electro-page">
  <header class="electro-main-header">
    <a class="electro-logo" href="/" aria-label="Velora Store home"><span class="electro-logo-icon">⌁</span><span>velora</span></a>
    <form class="electro-search" on:submit|preventDefault>
      <label class="sr-only" for="electro-search-input">Cari produk</label>
      <input id="electro-search-input" bind:value={query} placeholder="Cari produk yang kamu butuhkan..." />
      <select aria-label="Kategori produk"><option>Semua kategori</option><option>Digital</option><option>Fisik</option><option>Automation</option></select>
      <button type="submit" aria-label="Cari">⌕</button>
    </form>
    <div class="electro-header-actions" aria-label="Store actions"><a href="#wishlist" aria-label="Wishlist">♡</a><a href="#koleksi" aria-label="Koleksi">▱</a><a href="#koleksi" class="electro-cart"><span>🛒</span><strong>{visibleProducts.length}</strong></a></div>
  </header>

  <div class="electro-navbar-wrap"><div class="electro-navbar">
    <div class="electro-category-menu">
      <button class="electro-category-toggle" type="button" aria-expanded={categoriesOpen} on:click={() => categoriesOpen = !categoriesOpen}>☰ <span>Semua kategori</span></button>
      {#if categoriesOpen}<div class="electro-category-dropdown">{#each categories as category}<button type="button" on:click={() => { activeCategory = category; categoriesOpen = false; }}>{category}<span>›</span></button>{/each}</div>{/if}
    </div>
    <nav class="electro-links" aria-label="Navigasi utama"><a class="active" href="#koleksi">Koleksi</a><a href="#koleksi">Digital &amp; fisik</a><a href="#bestseller">Paling laris</a><a href="mailto:hello@velora.store">Kontak</a></nav>
  </div></div>

  <main>
    <section class="electro-hero content-width"><div class="electro-hero-image"><img src="/electro/img/carousel-1.png" alt="Produk Velora untuk creator" /></div><div class="electro-hero-copy"><p class="electro-kicker">DIGITAL &amp; FISIK / PILIHAN VELORA</p><h1>Temukan yang bikin ide bergerak.</h1><p>Tools, kit, dan produk pilihan untuk membantu kamu bekerja lebih cepat dan rapi.</p><a class="electro-primary-button" href="#koleksi">Lihat koleksi <span>→</span></a></div></section>
    <section class="electro-benefits content-width" aria-label="Keunggulan Velora"><div><span>✓</span><strong>Checkout aman</strong><small>Pembayaran melalui Lynk.id</small></div><div><span>↗</span><strong>Pilihan fleksibel</strong><small>Produk digital dan fisik</small></div><div><span>★</span><strong>Dipilih creator</strong><small>Untuk kebutuhan nyata</small></div></section>
    <section id="koleksi" class="electro-products content-width"><div class="electro-section-heading"><div><p class="electro-kicker">KOLEKSI VELORA</p><h2>Produk pilihan</h2></div><a href="#koleksi">Lihat semua →</a></div><div class="electro-tabs" role="tablist" aria-label="Filter produk">{#each categories as category}<button class:active={activeCategory === category} type="button" on:click={() => activeCategory = category}>{category}</button>{/each}</div><div class="electro-product-grid">{#each visibleProducts as product, index}<article class="electro-product-card"><div class="electro-product-image"><img src={product.imageUrl ?? `/electro/img/product-${(index % 8) + 1}.png`} alt={product.name} /><span class="electro-badge">{product.type === 'Physical' ? 'Fisik' : 'Digital'}</span><button type="button" class="electro-wishlist" aria-label="Tambah ke wishlist">♡</button></div><div class="electro-product-body"><p>{product.eyebrow}</p><h3>{product.name}</h3><div class="electro-rating">★★★★★ <span>(12)</span></div><div class="electro-product-footer"><strong>{formatIDR(product.price)}</strong><a href={`/produk/${product.slug ?? product.id}`}>Lihat</a></div></div></article>{/each}</div></section>
    <section id="bestseller" class="electro-promo content-width"><div><p class="electro-kicker">PILIHAN CREATOR</p><h2>Kerja lebih mudah.<br /><b>Pilihan lebih tepat.</b></h2><p>Temukan produk yang sesuai dengan kebutuhan dan workflow kamu.</p><a class="electro-primary-button" href="#koleksi">Lihat koleksi</a></div><div class="electro-promo-mark">V<br /><span>TOOLS<br />FOR<br />MAKERS</span></div></section>
  </main>

  <footer class="electro-footer"><div class="content-width electro-footer-grid"><div><a class="electro-logo" href="/"><span class="electro-logo-icon">⌁</span><span>velora</span></a><p>Tools digital untuk creator yang terus bergerak.</p></div><div><h3>Produk</h3><a href="#koleksi">Semua produk</a><a href="#bestseller">Paling laris</a></div><div><h3>Bantuan</h3><a href="#support">Dukungan</a><a href="mailto:hello@velora.store">Kontak</a></div></div><div class="content-width electro-footer-bottom">© 2026 Velora Store <span>Checkout aman via Lynk.id</span></div></footer>
</div>
