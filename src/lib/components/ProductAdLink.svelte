<script lang="ts">
  export let productId: string;
  export let productSlug: string;

  let status = '';

  async function copyAdLink() {
    const identifier = productSlug || productId;
    const url = new URL(`/produk/${encodeURIComponent(identifier)}`, window.location.origin);
    url.searchParams.set('utm_source', 'meta');
    url.searchParams.set('utm_medium', 'paid_social');
    url.searchParams.set('utm_content', identifier);

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url.toString());
      } else {
        const field = document.createElement('textarea');
        field.value = url.toString();
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.append(field);
        field.select();
        const copied = document.execCommand('copy');
        field.remove();
        if (!copied) throw new Error('Clipboard is unavailable');
      }

      status = 'Link Meta Ads tersalin';
    } catch {
      status = 'Link belum bisa disalin';
    }
  }
</script>

<div class="admin-ad-link">
  <button type="button" on:click={copyAdLink}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>
    <span>Salin link Meta Ads</span>
  </button>
  <span aria-live="polite">{status}</span>
</div>
