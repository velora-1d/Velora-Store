<script lang="ts">
  import '../../styles/admin.css';

  export let data;
  let sidebarOpen = false;

  const navGroups = [
    {
      label: 'Workspace',
      items: [
        { label: 'Overview', href: '/nawawi-dev', icon: 'grid' },
        { label: 'Orders', href: '/nawawi-dev/orders', icon: 'receipt' },
        { label: 'Products', href: '/nawawi-dev/products', icon: 'box' },
        { label: 'Pengiriman', href: '/nawawi-dev/fulfillment', icon: 'truck' }
      ]
    },
    {
      label: 'Insights',
      items: [
        { label: 'Users', href: '/nawawi-dev/users', icon: 'users' },
        { label: 'Reports', href: '/nawawi-dev/reports', icon: 'chart' },
        { label: 'Audit log', href: '/nawawi-dev/audit', icon: 'shield' }
      ]
    },
    {
      label: 'Connections',
      items: [
        { label: 'MCP', href: '/nawawi-dev#mcp', icon: 'plug' }
      ]
    }
  ];
  const mobileNav = [
    { label: 'Ringkasan', href: '/nawawi-dev', icon: 'grid' },
    { label: 'Order', href: '/nawawi-dev/orders', icon: 'receipt' },
    { label: 'Produk', href: '/nawawi-dev/products', icon: 'box' }
  ];

  function isActive(href: string) {
    if (href.includes('#')) return false;
    return href === '/nawawi-dev' ? data.pathname === '/nawawi-dev' : data.pathname.startsWith(href);
  }
</script>

<svelte:head>
  <title>Velora Admin</title>
</svelte:head>

<div class="min-h-screen bg-slate-50 text-slate-900">
  {#if sidebarOpen}
    <button class="fixed inset-0 z-30 bg-slate-950/40 xl:hidden" aria-label="Tutup menu" on:click={() => (sidebarOpen = false)}></button>
  {/if}

  <aside id="admin-sidebar" class:translate-x-0={sidebarOpen} class="fixed inset-y-0 left-0 z-40 flex w-72 -translate-x-full flex-col border-r border-slate-200 bg-white transition-transform duration-200 xl:translate-x-0">
    <div class="flex h-20 items-center justify-between border-b border-slate-100 px-6">
      <a href="/nawawi-dev" class="flex items-center gap-2 text-xl font-black tracking-tight text-slate-950"><img src="/velora-logo.png" alt="Velora" class="h-14 w-14 object-contain" /><span class="text-xs font-semibold uppercase tracking-[.16em] text-slate-400">admin</span></a>
      <button class="rounded-lg p-2 text-slate-400 hover:bg-slate-100 xl:hidden" aria-label="Tutup menu" on:click={() => (sidebarOpen = false)}>×</button>
    </div>

    <nav class="flex-1 space-y-7 overflow-y-auto px-4 py-7" aria-label="Navigasi admin">
      {#each navGroups as group}
        <div>
          <p class="mb-2 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">{group.label}</p>
          <div class="space-y-1">
            {#each group.items as item}
              <a href={item.href} class:!bg-orange-50={isActive(item.href)} class:!text-orange-600={isActive(item.href)} class="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900">
                {#if item.icon === 'grid'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>{/if}
                {#if item.icon === 'receipt'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h8"/></svg>{/if}
                {#if item.icon === 'box'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21"/></svg>{/if}
                {#if item.icon === 'truck'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>{/if}
                {#if item.icon === 'users'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3"/><path d="M3 20c.4-3.3 2.4-5 6-5s5.6 1.7 6 5M16 6.5a3 3 0 0 1 0 5.8M17 15c2.4.4 3.7 2 4 5"/></svg>{/if}
                {#if item.icon === 'chart'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 19V5M4 19h17"/><path d="m7 15 3-4 3 2 5-7"/></svg>{/if}
                {#if item.icon === 'shield'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3 20 6v5c0 5-3.3 8.3-8 10-4.7-1.7-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg>{/if}
                {#if item.icon === 'plug'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7V3M15 7V3M8 7h8v4a4 4 0 0 1-8 0V7Z"/><path d="M12 15v6M8 21h8"/></svg>{/if}
                <span>{item.label}</span>
              </a>
            {/each}
          </div>
        </div>
      {/each}
    </nav>

    <div class="border-t border-slate-100 p-4">
      <div class="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
        <div class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orange-100 text-sm font-bold text-orange-700">{data.user.email.slice(0, 1).toUpperCase()}</div>
        <div class="min-w-0"><p class="truncate text-xs font-bold text-slate-800">{data.user.email}</p><p class="text-[11px] text-slate-400">Administrator</p></div>
      </div>
    </div>
  </aside>

  <div class="xl:pl-72">
    <header class="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:h-20 sm:px-8">
      <div class="flex items-center gap-3">
        <a href="/nawawi-dev" class="flex items-center gap-2 xl:hidden"><img src="/velora-logo.png" alt="" class="h-10 w-10 object-contain" /><span class="text-sm font-bold text-slate-900">Velora Admin</span></a>
        <div class="hidden items-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-sm text-slate-400 md:flex"><span>⌕</span><span>Cari di dashboard...</span><kbd class="ml-8 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px]">⌘ K</kbd></div>
      </div>
      <div class="flex items-center gap-3 sm:gap-5">
        <a href="/" class="hidden text-sm font-semibold text-slate-500 hover:text-orange-600 sm:block">Lihat toko ↗</a>
        <form method="POST" action="/logout"><button class="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:border-orange-200 hover:text-orange-600" type="submit">Keluar</button></form>
      </div>
    </header>

    <main class="w-full px-4 py-7 pb-28 sm:px-8 sm:py-10 sm:pb-28 xl:px-10 xl:pb-10 2xl:px-12"><slot /></main>
  </div>

  {#if !sidebarOpen}
    <nav class="admin-mobile-bar fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-slate-200 bg-white px-2 pt-1 xl:hidden" aria-label="Navigasi admin mobile">
      {#each mobileNav as item}
        <a href={item.href} aria-current={isActive(item.href) ? 'page' : undefined} class:!text-orange-600={isActive(item.href)} class="flex min-h-14 flex-col items-center justify-center gap-1 text-slate-500 transition-colors">
          {#if item.icon === 'grid'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>{/if}
          {#if item.icon === 'receipt'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h8"/></svg>{/if}
          {#if item.icon === 'box'}<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"/><path d="m4.5 7.8 7.5 4.4 7.5-4.4M12 12.2V21"/></svg>{/if}
          <span class="text-[10px] font-semibold leading-none">{item.label}</span>
        </a>
      {/each}
      <button type="button" aria-controls="admin-sidebar" aria-expanded={sidebarOpen} class="flex min-h-14 flex-col items-center justify-center gap-1 text-slate-500" on:click={() => (sidebarOpen = true)}>
        <svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
        <span class="text-[10px] font-semibold leading-none">Menu</span>
      </button>
    </nav>
  {/if}
</div>
