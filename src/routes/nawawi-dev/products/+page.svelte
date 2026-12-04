<script lang="ts">
  import { formatIDR } from '../../../lib/products';
  import ProductAdLink from '../../../lib/components/ProductAdLink.svelte';
  import type { ManagedProduct } from '../../../lib/server/products';

  export let data;
  export let form;

  let drawerOpen = Boolean(form?.error);
  let editingId = form?.input?.id ?? '';
  let searchQuery = '';
  let statusFilter: 'ALL' | 'PUBLISHED' | 'DRAFT' = 'ALL';
  let typeFilter: 'ALL' | 'Digital' | 'Physical' = 'ALL';

  let name = form?.input?.name ?? '';
  let slug = form?.input?.slug ?? '';
  let slugTouched = Boolean(form?.input?.slug);
  let eyebrow = form?.input?.eyebrow ?? 'CREATOR KIT';
  let eyebrowTouched = Boolean(form?.input?.eyebrow);
  let description = form?.input?.description ?? '';
  let descriptionTouched = Boolean(form?.input?.description);
  let price = form?.input?.price ?? 0;
  let originalPrice = form?.input?.originalPrice ?? 0;
  let type: 'Digital' | 'Physical' = form?.input?.type === 'Physical' ? 'Physical' : 'Digital';
  let status: 'PUBLISHED' | 'DRAFT' = form?.input?.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';
  let checkoutUrl = form?.input?.checkoutUrl ?? '';
  let lynkBlockId = form?.input?.lynkBlockId ?? '';
  let imageUrl = form?.input?.imageUrl ?? '';
  let previewAccent = 'sky';
  let previewMark = 'NEW\nITEM';
  let selectedLynkId = '';
  let lynkBlockIdTouched = false;
  let lynkMenuOpen = false;
  let lynkSearch = '';
  let uploadingImage = false;
  let uploadError = '';
  let uploadInfo = '';

  async function convertToSquareWebp(file: File): Promise<Blob> {
    const bitmap = await createImageBitmap(file);
    const side = Math.min(bitmap.width, bitmap.height);
    const sx = Math.floor((bitmap.width - side) / 2);
    const sy = Math.floor((bitmap.height - side) / 2);
    const targetSize = Math.min(side, 800);

    const canvas = document.createElement('canvas');
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      throw new Error('Canvas tidak tersedia di browser.');
    }

    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, targetSize, targetSize);
    bitmap.close();

    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Gagal mengonversi gambar ke WebP.'));
        },
        'image/webp',
        0.85
      );
    });
  }

  async function handleImageUpload(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    uploadError = '';
    uploadInfo = '';
    uploadingImage = true;

    try {
      const webpBlob = await convertToSquareWebp(file);
      const body = new FormData();
      body.append('file', new File([webpBlob], 'product.webp', { type: 'image/webp' }));

      const response = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.error ?? 'Upload gagal.');
      }

      imageUrl = result.url;
      uploadInfo = `Terkonversi 1:1 WebP (${Math.max(1, Math.round((result.size ?? webpBlob.size) / 1024))} KB)`;
    } catch (err) {
      uploadError = err instanceof Error ? err.message : 'Gagal mengunggah gambar.';
    } finally {
      uploadingImage = false;
      input.value = '';
    }
  }

  $: selectedLynkProduct = data.lynkProducts.find((p) => p.id === selectedLynkId) ?? null;
  $: filteredLynkProducts = data.lynkProducts.filter((item) => {
    const q = lynkSearch.trim().toLowerCase();
    if (!q) return true;
    return item.name.toLowerCase().includes(q) || item.id.toLowerCase().includes(q);
  });

  function inferEyebrow(productName: string) {
    const normalized = productName.toLowerCase();
    if (normalized.includes('website') || normalized.includes('web') || normalized.includes('coding')) return 'AI PLAYBOOK';
    if (normalized.includes('automation') || normalized.includes('shorts') || normalized.includes('youtube') || normalized.includes('konten')) return 'AUTOMATION';
    return 'CREATOR KIT';
  }

  function generateDescription(productName: string, productEyebrow: string, productType: 'Digital' | 'Physical') {
    const cleanName = productName.trim();
    if (!cleanName) return '';
    const formatLabel = productType === 'Physical' ? 'produk fisik' : 'akses digital instan';
    return `${cleanName} (${productEyebrow || 'CREATOR KIT'}) — ${formatLabel} untuk membantu workflow lebih cepat, rapi, dan siap pakai.`;
  }

  function extractLynkBlockId(rawUrl: string) {
    try {
      const parsed = new URL(rawUrl.trim());
      if (!parsed.hostname.includes('lynk.id')) return '';
      const parts = parsed.pathname.split('/').filter(Boolean);
      const checkoutIndex = parts.indexOf('checkout');
      if (checkoutIndex > 0) return parts[checkoutIndex - 1] ?? '';
      return parts.length >= 2 ? parts[1] : '';
    } catch {
      return '';
    }
  }

  function handleCheckoutUrlInput(event: Event) {
    checkoutUrl = (event.currentTarget as HTMLInputElement).value;
    if (!lynkBlockIdTouched || !lynkBlockId.trim()) {
      const extracted = extractLynkBlockId(checkoutUrl);
      if (extracted) lynkBlockId = extracted;
    }
  }

  function handleLynkBlockIdInput(event: Event) {
    lynkBlockIdTouched = true;
    lynkBlockId = (event.currentTarget as HTMLInputElement).value;
  }

  function selectLynkProduct(item: (typeof data.lynkProducts)[number]) {
    selectedLynkId = item.id;
    lynkMenuOpen = false;
    lynkSearch = '';

    checkoutUrl = item.checkoutUrl;
    lynkBlockId = item.id;
    lynkBlockIdTouched = false;
    imageUrl = item.imageUrl ?? '';
    price = item.price;
    originalPrice = item.originalPrice;
    type = item.type === 'Physical' ? 'Physical' : 'Digital';
    previewAccent = item.accent;
    previewMark = item.mark;

    if (!editingId) {
      name = item.name;
      slug = slugify(item.name);
      slugTouched = false;
      eyebrow = item.eyebrow || inferEyebrow(item.name);
      eyebrowTouched = false;
      description = generateDescription(name, eyebrow, type);
      descriptionTouched = false;
    } else if (!name.trim()) {
      name = item.name;
    }
  }

  function slugify(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  function handleNameInput(event: Event) {
    name = (event.currentTarget as HTMLInputElement).value;
    if (!editingId && !slugTouched) {
      slug = slugify(name);
    }
    if (!editingId && !eyebrowTouched) {
      eyebrow = inferEyebrow(name);
    }
    if (!editingId && !descriptionTouched) {
      description = generateDescription(name, eyebrow, type);
    }
    if (!editingId) {
      const words = name.trim().toUpperCase().split(/\s+/).filter(Boolean);
      previewMark = words.length >= 2 ? `${words[0].slice(0, 8)}\n${words[1].slice(0, 8)}` : (words[0]?.slice(0, 8) || 'NEW\nITEM');
    }
  }

  function handleSlugInput(event: Event) {
    slugTouched = true;
    slug = (event.currentTarget as HTMLInputElement).value;
  }

  function handleEyebrowInput(event: Event) {
    eyebrowTouched = true;
    eyebrow = (event.currentTarget as HTMLInputElement).value;
    if (!editingId && !descriptionTouched) {
      description = generateDescription(name, eyebrow, type);
    }
  }

  function handleDescriptionInput(event: Event) {
    descriptionTouched = true;
    description = (event.currentTarget as HTMLTextAreaElement).value;
  }

  function openCreate() {
    editingId = '';
    name = '';
    slug = '';
    slugTouched = false;
    eyebrow = 'CREATOR KIT';
    eyebrowTouched = false;
    description = '';
    descriptionTouched = false;
    price = 0;
    originalPrice = 0;
    type = 'Digital';
    status = 'DRAFT';
    checkoutUrl = '';
    lynkBlockId = '';
    imageUrl = '';
    previewAccent = 'sky';
    previewMark = 'NEW\nITEM';
    selectedLynkId = '';
    lynkBlockIdTouched = false;
    lynkMenuOpen = false;
    lynkSearch = '';
    uploadError = '';
    uploadInfo = '';
    drawerOpen = true;
  }

  function openEdit(product: ManagedProduct) {
    editingId = product.id;
    name = product.name;
    slug = product.slug;
    slugTouched = true;
    eyebrow = product.eyebrow;
    eyebrowTouched = true;
    description = product.description ?? '';
    descriptionTouched = Boolean(product.description);
    price = product.price;
    originalPrice = product.originalPrice ?? 0;
    type = product.type === 'Physical' ? 'Physical' : 'Digital';
    status = product.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';
    checkoutUrl = product.checkoutUrl;
    lynkBlockId = product.lynkBlockId ?? '';
    imageUrl = product.imageUrl ?? '';
    previewAccent = product.accent;
    previewMark = product.mark;
    selectedLynkId = product.lynkBlockId ?? '';
    lynkBlockIdTouched = Boolean(product.lynkBlockId);
    lynkMenuOpen = false;
    lynkSearch = '';
    uploadError = '';
    uploadInfo = '';
    drawerOpen = true;
  }

  function closeDrawer() {
    drawerOpen = false;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      if (lynkMenuOpen) {
        lynkMenuOpen = false;
      } else if (drawerOpen) {
        closeDrawer();
      }
    }
  }

  function confirmArchive(event: SubmitEvent, productName: string) {
    if (!confirm(`Arsipkan produk "${productName}"? Produk akan disembunyikan dari katalog aktif.`)) {
      event.preventDefault();
    }
  }

  $: totalCount = data.products.length;
  $: publishedCount = data.products.filter((p) => p.status === 'PUBLISHED').length;
  $: draftCount = data.products.filter((p) => p.status !== 'PUBLISHED').length;

  $: filteredProducts = data.products.filter((product) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      product.name.toLowerCase().includes(q) ||
      product.slug.toLowerCase().includes(q) ||
      product.eyebrow.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || product.status === statusFilter;
    const matchesType = typeFilter === 'ALL' || product.type === typeFilter;
    return matchesQuery && matchesStatus && matchesType;
  });
</script>

<svelte:window on:keydown={handleKeydown} />
<svelte:head><title>Products — Velora Admin</title></svelte:head>

<div class="space-y-6">
  <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div>
      <p class="mb-2 text-xs font-bold uppercase tracking-[.18em] text-orange-600">Catalog management</p>
      <h1 class="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Products</h1>
      <p class="mt-2 text-sm text-slate-500">Kelola produk digital dan fisik yang tampil di toko.</p>
    </div>
    <div class="flex flex-wrap items-center gap-2.5">
      {#if data.lynkProducts.length > 0}
        <form method="POST" action="?/syncLynk">
          <button
            class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 shadow-xs transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            type="submit"
          >
            <span>↻</span>
            <span>Sync dari Lynk.id ({data.lynkProducts.length})</span>
          </button>
        </form>
      {/if}
      <button
        class="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
        type="button"
        on:click={openCreate}
      >
        <span>+</span>
        <span>Produk baru</span>
      </button>
    </div>
  </div>

  {#if form?.error && !drawerOpen}
    <div class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">{form.error}</div>
  {/if}
  {#if form?.success}
    <div class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">
      {form?.syncedCount ? `Berhasil import & sync ${form.syncedCount} produk dari Lynk.id.` : 'Perubahan produk berhasil disimpan.'}
    </div>
  {/if}

  <section class="space-y-5">
    <div class="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs lg:flex-row lg:items-center lg:justify-between">
      <div class="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100/90 p-1" role="tablist" aria-label="Filter status produk">
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'ALL'}
          class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition {statusFilter === 'ALL' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'}"
          on:click={() => (statusFilter = 'ALL')}
        >
          <span>Semua</span>
          <span class="rounded-md px-1.5 py-0.5 text-[10px] font-bold {statusFilter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-200/80 text-slate-600'}">{totalCount}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'PUBLISHED'}
          class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition {statusFilter === 'PUBLISHED' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'}"
          on:click={() => (statusFilter = 'PUBLISHED')}
        >
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
          <span>Published</span>
          <span class="rounded-md px-1.5 py-0.5 text-[10px] font-bold {statusFilter === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200/80 text-slate-600'}">{publishedCount}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'DRAFT'}
          class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition {statusFilter === 'DRAFT' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600 hover:text-slate-900'}"
          on:click={() => (statusFilter = 'DRAFT')}
        >
          <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
          <span>Draft</span>
          <span class="rounded-md px-1.5 py-0.5 text-[10px] font-bold {statusFilter === 'DRAFT' ? 'bg-amber-100 text-amber-700' : 'bg-slate-200/80 text-slate-600'}">{draftCount}</span>
        </button>
      </div>

      <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div class="relative">
          <svg class="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd" />
          </svg>
          <input
            type="search"
            bind:value={searchQuery}
            placeholder="Cari nama, slug, atau kategori..."
            aria-label="Cari produk"
            class="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-8 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-100 sm:w-60"
          />
        </div>
        <select
          bind:value={typeFilter}
          aria-label="Filter tipe produk"
          class="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 outline-none transition hover:bg-white focus:border-orange-500 focus:bg-white focus:ring-2 focus:ring-orange-100"
        >
          <option value="ALL">Semua tipe</option>
          <option value="Digital">Digital</option>
          <option value="Physical">Physical</option>
        </select>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {#each filteredProducts as product, index (product.id)}
        <article class="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
          <div class="relative flex h-36 items-center justify-center overflow-hidden border-b border-slate-100 bg-slate-50/80 p-3">
            <img
              src={product.imageUrl ?? `/electro/img/product-${(index % 8) + 1}.png`}
              alt={product.name}
              class="h-full w-full object-contain transition duration-200 group-hover:scale-105"
              loading="lazy"
            />
            <div class="absolute top-2.5 right-2.5 flex items-center gap-1">
              <span class="rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wide shadow-xs {product.status === 'PUBLISHED' ? 'bg-emerald-600 text-white' : 'bg-amber-500 text-white'}">
                {product.status}
              </span>
              <span class="rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-slate-700 shadow-xs ring-1 ring-slate-200/70">
                {product.type}
              </span>
            </div>
          </div>

          <div class="flex flex-1 flex-col p-3.5">
            <p class="text-[10px] font-bold uppercase tracking-[.12em] text-orange-600">{product.eyebrow}</p>
            <h2 class="mt-1 line-clamp-2 min-h-[2.25rem] text-[13px] font-bold leading-snug text-slate-900">{product.name}</h2>
            <p class="mt-0.5 truncate text-[11px] text-slate-400">/produk/{product.slug}</p>
            {#if product.status === 'PUBLISHED'}
              <ProductAdLink productId={product.id} productSlug={product.slug} />
            {:else}
              <p class="mt-2 text-[10px] font-medium text-slate-400">Terbitkan produk untuk membuat link iklan.</p>
            {/if}

            <div class="mt-3 flex flex-wrap items-baseline gap-1.5">
              <strong class="text-sm font-extrabold text-slate-950">{formatIDR(product.price)}</strong>
              {#if product.originalPrice > product.price}
                <span class="text-[11px] text-slate-400 line-through">{formatIDR(product.originalPrice)}</span>
              {/if}
            </div>

            <div class="mt-auto flex items-center gap-1.5 border-t border-slate-100 pt-3">
              <a
                href={`/produk/${product.slug}`}
                target="_blank"
                rel="noreferrer"
                class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                title="Lihat di toko"
                aria-label={`Lihat ${product.name} di toko`}
              >
                <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M14 3h3v3" />
                  <path d="M10 10L17 3" />
                  <path d="M17 11v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                </svg>
              </a>
              <button
                class="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-slate-900 px-2.5 text-xs font-semibold text-white transition hover:bg-orange-600"
                type="button"
                on:click={() => openEdit(product)}
              >
                <svg class="h-3 w-3" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M13.5 3.5a2.1 2.1 0 0 1 3 3L6.5 16.5l-4 1 1-4L13.5 3.5z" />
                </svg>
                <span>Edit</span>
              </button>
              <form method="POST" action="?/archive" on:submit={(e) => confirmArchive(e, product.name)}>
                <input type="hidden" name="id" value={product.id} />
                <button
                  class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-red-100 bg-red-50/70 text-red-500 transition hover:border-red-500 hover:bg-red-500 hover:text-white"
                  type="submit"
                  title="Arsipkan produk"
                  aria-label={`Arsipkan ${product.name}`}
                >
                  <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M3 5h14" />
                    <path d="M5 5v10a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V5" />
                    <path d="M8 9h4" />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        </article>
      {:else}
        <div class="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
          <p class="text-sm font-semibold text-slate-500">Tidak ada produk yang cocok dengan filter.</p>
          {#if searchQuery || statusFilter !== 'ALL' || typeFilter !== 'ALL'}
            <button
              type="button"
              class="mt-3 text-xs font-bold text-orange-600 hover:text-orange-700"
              on:click={() => {
                searchQuery = '';
                statusFilter = 'ALL';
                typeFilter = 'ALL';
              }}
            >
              Reset filter
            </button>
          {/if}
        </div>
      {/each}
    </div>
  </section>
</div>

{#if drawerOpen}
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]" role="presentation" on:click|self={closeDrawer}>
    <div
      class="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-950/10"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-drawer-title"
    >
      <div class="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-3.5">
        <div>
          <p class="text-[10px] font-bold uppercase tracking-[.16em] text-orange-600">{editingId ? 'Edit catalog' : 'New catalog'}</p>
          <h2 id="product-drawer-title" class="text-base font-bold text-slate-950">{editingId ? 'Edit produk' : 'Tambah produk baru'}</h2>
        </div>
        <button
          type="button"
          class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Tutup panel"
          on:click={closeDrawer}
        >
          ✕
        </button>
      </div>

      <form class="flex min-h-0 flex-1 flex-col" method="POST" action="?/save">
        <input type="hidden" name="id" value={editingId} />

        <div class="flex-1 space-y-3.5 overflow-y-auto px-6 py-4">
          {#if form?.error}
            <div class="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700" role="alert">{form.error}</div>
          {/if}

          <div class="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div class="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 {data.lynkProducts.length > 0 ? 'md:col-span-6' : 'md:col-span-12'}">
              {#if imageUrl}
                <img src={imageUrl} alt={name || 'Preview produk'} class="h-12 w-12 shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-0.5" />
              {:else}
                <div class="admin-product-mark !h-12 !w-12 shrink-0 {previewAccent}">{previewMark}</div>
              {/if}
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <p class="truncate text-[10px] font-bold uppercase tracking-wider text-orange-600">{eyebrow || 'CREATOR KIT'}</p>
                  <span class="rounded-full px-1.5 py-0.5 text-[9px] font-bold {status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">
                    {status}
                  </span>
                </div>
                <p class="truncate text-xs font-bold text-slate-900">{name || 'Nama produk preview'}</p>
                <p class="mt-0.5 text-xs font-bold text-slate-700">
                  {formatIDR(Number(price) || 0)}
                  {#if Number(originalPrice) > Number(price)}
                    <span class="ml-1 font-normal text-slate-400 line-through">{formatIDR(Number(originalPrice))}</span>
                  {/if}
                </p>
              </div>
            </div>

            {#if data.lynkProducts.length > 0}
              <div class="relative rounded-xl border border-orange-200/80 bg-gradient-to-br from-orange-50/80 to-amber-50/40 p-2.5 md:col-span-6">
                <div class="mb-1.5 flex items-center justify-between gap-2">
                  <span class="text-[11px] font-bold text-orange-900">Auto-sync Lynk.id</span>
                  <span class="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-orange-700 ring-1 ring-orange-200">
                    {data.lynkProducts.length} produk
                  </span>
                </div>

                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={lynkMenuOpen}
                  on:click={() => (lynkMenuOpen = !lynkMenuOpen)}
                  class="flex h-9 w-full items-center justify-between gap-2 rounded-lg border border-orange-200 bg-white px-3 text-left text-xs shadow-xs transition hover:border-orange-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
                >
                  {#if selectedLynkProduct}
                    <span class="min-w-0 flex-1 truncate font-bold text-slate-900">
                      {selectedLynkProduct.name}
                      <span class="ml-1 font-semibold text-orange-600">({formatIDR(selectedLynkProduct.price)})</span>
                    </span>
                  {:else}
                    <span class="truncate font-medium text-slate-400">— Cari &amp; pilih produk Lynk.id —</span>
                  {/if}
                  <svg class="h-4 w-4 shrink-0 text-slate-400 transition-transform {lynkMenuOpen ? 'rotate-180 text-orange-600' : ''}" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clip-rule="evenodd" />
                  </svg>
                </button>

                {#if lynkMenuOpen}
                  <div class="fixed inset-0 z-10" role="presentation" on:click={() => (lynkMenuOpen = false)}></div>
                  <div class="absolute top-full right-0 left-0 z-20 mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl ring-1 ring-slate-950/5">
                    <div class="border-b border-slate-100 bg-slate-50/70 p-2">
                      <div class="relative">
                        <svg class="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fill-rule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clip-rule="evenodd" />
                        </svg>
                        <input
                          type="search"
                          bind:value={lynkSearch}
                          placeholder="Cari nama produk atau block ID..."
                          aria-label="Cari produk Lynk.id"
                          class="h-8 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-8 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                      </div>
                    </div>

                    <div class="max-h-52 divide-y divide-slate-100 overflow-y-auto p-1" role="listbox">
                      {#each filteredLynkProducts as item (item.id)}
                        {@const isSelected = selectedLynkId === item.id}
                        <button
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          on:click={() => selectLynkProduct(item)}
                          class="flex w-full items-center justify-between gap-2.5 rounded-lg px-2.5 py-1.5 text-left transition {isSelected ? 'bg-orange-50 text-orange-950' : 'hover:bg-slate-50'}"
                        >
                          <div class="flex min-w-0 flex-1 items-center gap-2">
                            {#if item.imageUrl}
                              <img src={item.imageUrl} alt={item.name} class="h-7 w-7 shrink-0 rounded-md border border-slate-200 object-cover" loading="lazy" />
                            {/if}
                            <div class="min-w-0 flex-1">
                              <p class="truncate text-xs font-bold {isSelected ? 'text-orange-900' : 'text-slate-800'}">{item.name}</p>
                              <p class="truncate text-[10px] text-slate-400">{item.type} · {item.id}</p>
                            </div>
                          </div>
                          <div class="flex shrink-0 items-center gap-1.5">
                            <span class="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold {isSelected ? 'bg-orange-100 text-orange-700' : 'text-slate-700'}">
                              {formatIDR(item.price)}
                            </span>
                            {#if isSelected}
                              <span class="text-xs font-bold text-orange-600">✓</span>
                            {/if}
                          </div>
                        </button>
                      {:else}
                        <div class="px-3 py-5 text-center text-xs text-slate-400">Tidak ada produk Lynk.id yang cocok.</div>
                      {/each}
                    </div>
                  </div>
                {/if}
              </div>
            {/if}
          </div>

          <div class="grid grid-cols-1 gap-3 md:grid-cols-12">
            <label class="block text-xs font-bold text-slate-600 md:col-span-5">
              Nama produk
              <input
                class="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="name"
                value={name}
                on:input={handleNameInput}
                placeholder="Contoh: YT Shorts Automations"
                required
              />
            </label>

            <label class="block text-xs font-bold text-slate-600 md:col-span-4">
              Slug URL
              <input
                class="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="slug"
                value={slug}
                on:input={handleSlugInput}
                placeholder="nama-produk"
                required
              />
            </label>

            <label class="block text-xs font-bold text-slate-600 md:col-span-3">
              Eyebrow / Label
              <input
                class="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="eyebrow"
                value={eyebrow}
                on:input={handleEyebrowInput}
              />
            </label>
          </div>

          <div class="grid grid-cols-1 gap-3 md:grid-cols-12">
            <label class="flex flex-col text-xs font-bold text-slate-600 md:col-span-6">
              Deskripsi
              <textarea
                class="mt-1 min-h-[118px] w-full flex-1 resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="description"
                value={description}
                on:input={handleDescriptionInput}
                placeholder="Ringkasan manfaat produk untuk tampil di halaman detail..."
              ></textarea>
            </label>

            <div class="space-y-2 md:col-span-6">
              <label class="block text-xs font-bold text-slate-600">
                URL gambar produk
                <input
                  class="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  name="imageUrl"
                  type="text"
                  bind:value={imageUrl}
                  placeholder="https://.../gambar.webp atau /uploads/products/..."
                />
              </label>

              <div class="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-2.5">
                <div class="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white">
                  {#if imageUrl}
                    <img src={imageUrl} alt={name || 'Preview gambar produk'} class="h-full w-full object-contain p-0.5" />
                  {:else}
                    <span class="px-1 text-center text-[9px] font-semibold text-slate-400">1:1</span>
                  {/if}
                </div>

                <div class="min-w-0 flex-1 space-y-1">
                  <p class="text-[11px] font-bold text-slate-700">Upload 1:1 → WebP</p>
                  <div class="flex flex-wrap items-center gap-1.5">
                    <label class="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 text-[11px] font-bold text-slate-700 shadow-xs ring-1 ring-slate-200 transition hover:bg-slate-100 {uploadingImage ? 'pointer-events-none opacity-60' : ''}">
                      <span>{uploadingImage ? 'Mengonversi...' : 'Pilih gambar'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        class="sr-only"
                        disabled={uploadingImage}
                        on:change={handleImageUpload}
                      />
                    </label>
                    {#if imageUrl}
                      <button
                        type="button"
                        class="inline-flex h-7 items-center rounded-lg px-2 text-[11px] font-semibold text-red-600 transition hover:bg-red-50"
                        on:click={() => {
                          imageUrl = '';
                          uploadInfo = '';
                          uploadError = '';
                        }}
                      >
                        Hapus
                      </button>
                    {/if}
                  </div>
                </div>
              </div>

              {#if uploadInfo}
                <p class="text-[10px] font-semibold text-emerald-700">{uploadInfo}</p>
              {/if}
              {#if uploadError}
                <p class="text-[10px] font-semibold text-red-600">{uploadError}</p>
              {/if}
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 md:grid-cols-12">
            <label class="block text-xs font-bold text-slate-600 md:col-span-3">
              Harga (IDR)
              <input
                class="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="price"
                type="number"
                min="0"
                bind:value={price}
                required
              />
            </label>

            <label class="block text-xs font-bold text-slate-600 md:col-span-3">
              Harga coret
              <input
                class="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="originalPrice"
                type="number"
                min="0"
                bind:value={originalPrice}
              />
            </label>

            <label class="block text-xs font-bold text-slate-600 md:col-span-3">
              Tipe produk
              <select
                class="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="type"
                bind:value={type}
              >
                <option value="Digital">Digital</option>
                <option value="Physical">Physical</option>
              </select>
            </label>

            <label class="block text-xs font-bold text-slate-600 md:col-span-3">
              Status
              <select
                class="mt-1 block h-10 w-full rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="status"
                bind:value={status}
              >
                <option value="DRAFT">DRAFT</option>
                <option value="PUBLISHED">PUBLISHED</option>
              </select>
            </label>
          </div>

          <div class="grid grid-cols-1 gap-3 md:grid-cols-12">
            <label class="block text-xs font-bold text-slate-600 md:col-span-8">
              Checkout URL Lynk
              <input
                class="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="checkoutUrl"
                type="url"
                value={checkoutUrl}
                on:input={handleCheckoutUrlInput}
                placeholder="https://lynk.id/velora_/.../checkout"
                required
              />
            </label>

            <label class="block text-xs font-bold text-slate-600 md:col-span-4">
              Lynk block ID
              <input
                class="mt-1 block h-10 w-full rounded-xl border border-slate-200 px-3 text-xs text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                name="lynkBlockId"
                value={lynkBlockId}
                on:input={handleLynkBlockIdInput}
                placeholder="Otomatis dari URL"
              />
            </label>
          </div>
        </div>

        <div class="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-3">
          <button
            type="button"
            class="h-9 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition hover:bg-slate-100"
            on:click={closeDrawer}
          >
            Batal
          </button>
          <button
            class="h-9 rounded-xl bg-slate-950 px-5 text-xs font-bold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
            type="submit"
          >
            {editingId ? 'Simpan perubahan' : 'Simpan produk'}
          </button>
        </div>
      </form>
    </div>
  </div>
{/if}
