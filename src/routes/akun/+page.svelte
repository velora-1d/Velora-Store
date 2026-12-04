<script>
  import { formatIDR } from '../../lib/products';
  export let data;
</script>

<svelte:head><title>Akun — Velora Store</title></svelte:head>

<main class="account-page">
  <header class="catalog-header account-header">
    <a class="electro-logo" href="/" aria-label="Velora Store home">
      <img class="electro-logo-image" src="/velora-logo.png" alt="Velora" />
    </a>
    <div class="account-header-actions">
      <span>Halo, {data.user.displayName}</span>
      <form method="POST" action="/logout"><button type="submit">Keluar</button></form>
    </div>
  </header>

  <section class="account-main">
    <div class="catalog-heading account-intro">
      <p class="electro-kicker">AKUN SAYA</p>
      <h1>Akun &amp; Produk Saya</h1>
      <p>{data.user.email}</p>
      <a class="electro-primary-button account-shop-cta" href="/produk">Jelajahi produk <span aria-hidden="true">→</span></a>
    </div>

    <section class="account-section">
      <div class="account-section-heading"><h2>Produk Digital Saya</h2><span>{data.entitlements.length} produk</span></div>
      {#if data.entitlements.length}
        <div class="entitlement-grid">
          {#each data.entitlements as item}
            <article class="entitlement-card">
              <span class="electro-badge">{item.status}</span>
              <h3>{item.product_name}</h3>
              {#if item.delivery_url}
                <a class="electro-primary-button" href={item.delivery_url} target="_blank" rel="noreferrer">Buka produk →</a>
              {:else}
                <p>Pembelian tercatat. Tautan akses produk sedang disiapkan dan akan segera muncul di sini.</p>
              {/if}
            </article>
          {/each}
        </div>
      {:else}
        <div class="account-empty account-empty-content">
          <span class="account-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z"/><path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v8.5"/></svg></span>
          <div><h3>Belum ada produk digital</h3><p>Produk digital yang kamu beli akan muncul di sini.</p></div>
        </div>
      {/if}
    </section>

    <section class="account-section">
      <div class="account-section-heading"><h2>Riwayat Pesanan</h2><span>{data.orders.length} pesanan</span></div>
      {#if data.orders.length}
        <div class="account-orders">
          {#each data.orders as order}
            <article>
              <div><strong>Pesanan #{order.id.slice(0, 8)}</strong><small>{new Date(order.created_at).toLocaleDateString('id-ID')} · {order.item_count} item</small></div>
              <b>{formatIDR(order.total_amount)}</b>
              <span class="order-status">{order.status}</span>
            </article>
          {/each}
        </div>
      {:else}
        <div class="account-empty account-empty-content">
          <span class="account-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5"/></svg></span>
          <div><h3>Belum ada pesanan</h3><p>Pesanan yang sudah dibayar akan tercatat di sini.</p></div>
        </div>
      {/if}
    </section>
  </section>
</main>
