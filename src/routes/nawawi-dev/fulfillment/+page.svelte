<script lang="ts">
  import { formatIDR } from '../../../lib/products';
  export let data;
  export let form;
</script>

<svelte:head><title>Pengiriman — Velora Admin</title></svelte:head>

<div class="space-y-7">
  <div><p class="mb-2 text-xs font-bold uppercase tracking-[.18em] text-orange-600">Pengiriman produk fisik</p><h1 class="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Pengiriman</h1><p class="mt-2 text-sm text-slate-500">Kelola status pengemasan dan nomor resi untuk pesanan produk fisik.</p></div>
  {#if form?.success}<div class="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700" role="status">Status berhasil diperbarui.</div>{/if}
  {#if form?.error}<div class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700" role="alert">{form.error}</div>{/if}
  <section class="space-y-3">
    {#if data.fulfillments.length}
      {#each data.fulfillments as item}
        <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div class="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center"><div><h2 class="text-sm font-bold text-slate-900">Order #{item.order_id.slice(0, 8)}</h2><p class="mt-1 text-xs text-slate-400">{item.customer_email} · {formatIDR(item.total_amount)}</p></div><span class="w-fit rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-orange-700">{item.status}</span></div><form method="POST" action="?/update" class="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_auto] xl:items-end"><input type="hidden" name="id" value={item.id} /><label class="block text-xs font-bold text-slate-600">Status<select class="mt-1.5 block h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100" name="status">{#each data.statuses as status}<option selected={item.status === status}>{status}</option>{/each}</select></label><label class="block text-xs font-bold text-slate-600">Carrier<input class="mt-1.5 block h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100" name="carrier" value={item.carrier ?? ''} placeholder="JNE, SiCepat..." /></label><label class="block text-xs font-bold text-slate-600">Tracking number<input class="mt-1.5 block h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100" name="trackingNumber" value={item.tracking_number ?? ''} placeholder="Nomor resi" /></label><button class="h-11 rounded-xl bg-slate-950 px-5 text-sm font-bold text-white transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2" type="submit">Update</button></form></article>
      {/each}
    {:else}
      <div class="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center text-sm text-slate-400">Belum ada pesanan produk fisik yang perlu dikirim.</div>
    {/if}
  </section>
</div>
