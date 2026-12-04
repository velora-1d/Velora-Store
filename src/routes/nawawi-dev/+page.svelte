<script lang="ts">
  import { onMount } from 'svelte';
  import { formatIDR } from '../../lib/products';
  export let data;

  let mcpUrl = '';
  let mcpTokens: { token_prefix: string; created_at: string; revoked_at: string | null }[] = [];
  let newMcpToken = '';
  let generatingMcpToken = false;
  let copiedMcpValue = '';

  onMount(async () => {
    const response = await fetch('/api/admin/mcp-token');
    if (response.ok) {
      const result = await response.json();
      mcpUrl = result.url;
      mcpTokens = result.tokens;
    }
  });

  async function generateMcpToken() {
    generatingMcpToken = true;
    newMcpToken = '';
    const response = await fetch('/api/admin/mcp-token', { method: 'POST' });
    if (response.ok) {
      const result = await response.json();
      mcpUrl = result.url;
      newMcpToken = result.token;
      mcpTokens = [{ token_prefix: result.token.slice(0, 12), created_at: new Date().toISOString(), revoked_at: null }, ...mcpTokens];
    }
    generatingMcpToken = false;
  }

  async function copyMcpValue(value: string) {
    if (!value) return;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        throw new Error('Clipboard API unavailable');
      }
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      textarea.remove();
      if (!copied) return;
    }

    copiedMcpValue = value;
    window.setTimeout(() => {
      if (copiedMcpValue === value) copiedMcpValue = '';
    }, 1600);
  }
</script>

<svelte:head><title>Overview — Velora Admin</title></svelte:head>

<div class="space-y-8">
  <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
    <div><p class="mb-2 text-xs font-bold uppercase tracking-[.18em] text-orange-600">Operations console</p><h1 class="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Overview</h1><p class="mt-2 text-sm text-slate-500">Pantau toko dan proses order dari satu tempat.</p></div>
    <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">04 Desember 2026</p>
  </div>

  <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Ringkasan metrik toko">
    <article class="rounded-2xl bg-slate-950 p-5 text-white shadow-sm"><div class="flex items-start justify-between"><p class="text-sm font-medium text-slate-400">Penjualan bulan ini</p><span class="rounded-lg bg-white/10 px-2 py-1 text-xs">IDR</span></div><p class="mt-8 text-3xl font-black tracking-tight">{formatIDR(data.overview.revenue)}</p><p class="mt-2 text-xs text-slate-400">Data live dari PostgreSQL</p></article>
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div class="flex items-start justify-between"><p class="text-sm font-medium text-slate-500">Order paid</p><span class="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">↗</span></div><p class="mt-8 text-3xl font-black tracking-tight text-slate-950">{data.overview.paidOrders}</p><p class="mt-2 text-xs text-slate-400">{data.overview.pendingFulfillment} perlu diproses</p></article>
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1"><div class="flex items-start justify-between"><p class="text-sm font-medium text-slate-500">Digital access</p><span class="grid h-9 w-9 place-items-center rounded-xl bg-orange-50 text-orange-600">⌁</span></div><p class="mt-8 text-3xl font-black tracking-tight text-slate-950">{data.overview.digitalAccess}</p><p class="mt-2 text-xs text-slate-400">Entitlement aktif</p></article>
  </section>

  <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div class="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 class="text-lg font-bold text-slate-950">Order terbaru</h2><p class="mt-1 text-xs text-slate-400">Transaksi yang perlu kamu pantau.</p></div><a class="text-sm font-bold text-orange-600 hover:text-orange-700" href="/nawawi-dev/orders">Lihat semua →</a></div>
    <div class="divide-y divide-slate-100">
      {#each data.overview.recentOrders as order}
        <a href="/nawawi-dev/orders" class="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50"><span class:!bg-emerald-500={order.status === 'PAID'} class:!bg-amber-400={order.status !== 'PAID'} class="h-10 w-1 shrink-0 rounded-full bg-slate-200"></span><div class="min-w-0 flex-1"><p class="truncate text-sm font-bold text-slate-800">{order.product}</p><p class="mt-1 truncate text-xs text-slate-400">{order.customer_email} · {order.status}</p></div><span class="shrink-0 text-sm font-bold text-slate-800">{formatIDR(order.total_amount)}</span></a>
      {:else}
        <div class="px-5 py-12 text-center text-sm text-slate-400">Belum ada order.</div>
      {/each}
    </div>
  </section>

  <section><div class="mb-4"><p class="mb-1 text-xs font-bold uppercase tracking-[.18em] text-slate-400">Aksi cepat</p><h2 class="text-lg font-bold text-slate-950">Kelola toko</h2></div><div class="grid gap-3 sm:grid-cols-3"><a href="/nawawi-dev/products" class="rounded-2xl bg-orange-500 p-5 text-white transition hover:bg-orange-600"><span class="text-2xl">＋</span><p class="mt-7 text-sm font-bold">Tambah produk</p><p class="mt-1 text-xs text-orange-100">Update catalog Velora</p></a><a href="/nawawi-dev/orders" class="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"><span class="text-2xl">▤</span><p class="mt-7 text-sm font-bold text-slate-900">Cek orders</p><p class="mt-1 text-xs text-slate-400">Pantau pembayaran masuk</p></a><a href="/nawawi-dev/fulfillment" class="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-slate-300 hover:shadow-sm"><span class="text-2xl">⌁</span><p class="mt-7 text-sm font-bold text-slate-900">Pengiriman</p><p class="mt-1 text-xs text-slate-400">Proses pengiriman fisik</p></a></div></section>

  <section id="mcp" class="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div><p class="mb-1 text-xs font-bold uppercase tracking-[.18em] text-orange-600">AI connection</p><h2 class="text-lg font-bold text-slate-950">Velora MCP</h2><p class="mt-1 text-sm text-slate-500">Hubungkan AI agent ke katalog dan Meta Ads Velora.</p></div>
      <button class="rounded-xl bg-slate-950 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50" disabled={generatingMcpToken} on:click={generateMcpToken}>{generatingMcpToken ? 'Membuat…' : 'Generate Bearer Token'}</button>
    </div>
    <div class="mt-5 grid gap-4 lg:grid-cols-2">
      <div><label class="text-xs font-bold uppercase tracking-wider text-slate-400" for="mcp-url">MCP URL</label><div class="mt-2 flex gap-2"><input id="mcp-url" readonly value={mcpUrl} class="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700" /><button class="rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-slate-50" on:click={() => copyMcpValue(mcpUrl)}>{copiedMcpValue === mcpUrl ? 'Tersalin' : 'Copy'}</button></div></div>
      <div><p class="text-xs font-bold uppercase tracking-wider text-slate-400">Bearer Token</p>{#if newMcpToken}<div class="mt-2 flex gap-2"><input readonly value={newMcpToken} class="min-w-0 flex-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-slate-700" /><button class="rounded-xl border border-slate-200 px-3 text-xs font-bold text-slate-600 hover:bg-slate-50" on:click={() => copyMcpValue(newMcpToken)}>{copiedMcpValue === newMcpToken ? 'Tersalin' : 'Copy'}</button></div><p class="mt-2 text-xs text-amber-700">Simpan token ini sekarang. Token hanya ditampilkan penuh saat dibuat.</p>{:else}<p class="mt-2 text-sm text-slate-500">Belum ada token baru. Token lama hanya ditampilkan sebagai prefix.</p>{/if}</div>
    </div>
    {#if mcpTokens.length}<div class="mt-5 border-t border-slate-100 pt-4"><p class="text-xs font-bold uppercase tracking-wider text-slate-400">Token terdaftar</p><div class="mt-2 flex flex-wrap gap-2">{#each mcpTokens as token}<span class="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">{token.token_prefix}…</span>{/each}</div></div>{/if}
  </section>
</div>
