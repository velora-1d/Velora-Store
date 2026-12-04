<script lang="ts">
  export let productId: string = '';
  export let productSlug: string | undefined = '';
  export let productName: string = '';
  export let compact: boolean = false;

  let status = '';
  let statusTimer: ReturnType<typeof setTimeout> | undefined;

  function getProductUrl() {
    const identifier = productSlug || productId;
    return new URL(`/produk/${encodeURIComponent(identifier)}`, window.location.origin).toString();
  }

  function showStatus(message: string) {
    status = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => status = '', 2600);
  }

  async function copyText(value: string) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }

    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    if (!copied) throw new Error('Clipboard is unavailable');
  }

  async function shareProduct() {
    const url = getProductUrl();
    const shareData = { title: productName, text: `Lihat ${productName} di Velora Store`, url };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    try {
      await copyText(url);
      showStatus('Link produk tersalin');
    } catch {
      showStatus('Link belum bisa disalin di browser ini');
    }
  }

</script>

<div class:product-share-compact={compact} class="product-share">
  <button class="product-share-button" type="button" on:click={shareProduct} aria-label={`Bagikan ${productName}`}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5m-7.6 7 7.6 4.5"/></svg>
    <span>{compact ? 'Bagikan' : 'Bagikan produk'}</span>
  </button>
  <span class="product-share-status" aria-live="polite">{status}</span>
</div>
