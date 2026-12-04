<script>
  import { formatIDR } from '../../lib/products';
  export let data;
</script>

<svelte:head><title>Keranjang — Velora Store</title></svelte:head>

<main class="cart-page">
  <header class="catalog-header"><a class="electro-logo" href="/" aria-label="Velora Store home"><img class="electro-logo-image" src="/velora-logo.png" alt="Velora" /></a><a href="/produk">← Lanjut belanja</a></header>
  <section class="cart-main">
    <div class="cart-heading"><p class="electro-kicker">VELORA STORE / CART</p><h1>Keranjang kamu.</h1><p>Review item sebelum lanjut ke checkout Lynk.id.</p></div>
    {#if data.cart.items.length}
      <div class="cart-layout">
        <section class="cart-items" aria-label="Item di keranjang">
          {#each data.cart.items as item}
            <article class="cart-item">
              <div class="cart-item-image"><img src={item.imageUrl ?? '/electro/img/product-1.png'} alt={item.name} /></div>
              <div class="cart-item-copy"><h2>{item.name}</h2><p>{formatIDR(item.price)} / item</p><div class="cart-item-actions"><form method="POST" action="/api/cart"><input type="hidden" name="action" value="update" /><input type="hidden" name="itemId" value={item.id} /><label>Qty <input name="quantity" type="number" min="1" max="20" value={item.quantity} aria-label={`Jumlah ${item.name}`} /></label><button type="submit">Perbarui</button></form><form method="POST" action="/api/cart"><input type="hidden" name="action" value="remove" /><input type="hidden" name="itemId" value={item.id} /><button class="cart-remove" type="submit">Hapus</button></form></div></div>
              <strong>{formatIDR(item.price * item.quantity)}</strong>
            </article>
          {/each}
        </section>
        <aside class="cart-summary"><p class="electro-kicker">RINGKASAN</p><h2>Total sementara</h2><strong>{formatIDR(data.cart.subtotal)}</strong><p>Harga akhir, voucher, biaya pembayaran, dan ongkir fisik dihitung ulang oleh Lynk.id.</p>{#if data.user}<form method="POST" action="/api/cart"><input type="hidden" name="action" value="checkout" /><button class="electro-primary-button" type="submit">Checkout via Lynk.id <span>→</span></button></form>{:else}<div class="cart-login-prompt"><strong>Login diperlukan</strong><p>Masuk atau daftar dulu untuk melanjutkan checkout dan menyimpan order.</p><a class="electro-primary-button" href="/akun/login?next=/keranjang">Masuk untuk checkout</a><a href="/akun/register?next=/keranjang">Belum punya akun? Daftar</a></div>{/if}</aside>
      </div>
    {:else}
      <div class="cart-empty"><h2>Keranjang masih kosong.</h2><p>Tambahkan produk yang ingin kamu checkout.</p><a class="electro-primary-button" href="/produk">Lihat produk</a></div>
    {/if}
  </section>
</main>
