<script>
  export let form;
  let showPassword = false;
</script>

<svelte:head>
  <title>Login Admin — Velora Store</title>
</svelte:head>

<main class="auth-page">
  <section class="auth-card" aria-labelledby="login-title">
    <a class="auth-brand" href="/">velora<span>.</span></a>
    <p class="auth-kicker">VELORA STORE / ADMIN</p>
    <h1 id="login-title">Masuk ke dashboard</h1>
    <p class="auth-intro">Kelola produk, order, dan fulfillment dari satu tempat.</p>

    {#if form?.error}<div class="auth-error" role="alert">{form.error}</div>{/if}

    <form method="POST" class="auth-form">
      <label for="email">Email admin</label>
      <input id="email" name="email" type="email" autocomplete="email" value={form?.email ?? ''} required />
      <label for="password">Password</label>
      <div class="password-field">
        <input
          id="password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          autocomplete="current-password"
          required
        />
        <button
          type="button"
          class="password-toggle"
          aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
          aria-pressed={showPassword}
          on:click={() => (showPassword = !showPassword)}
        >
          {#if showPassword}
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
              <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
              <line x1="1" y1="1" x2="23" y2="23" />
            </svg>
          {:else}
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          {/if}
        </button>
      </div>
      <button type="submit">Masuk ke dashboard <span>→</span></button>
    </form>
    <a class="auth-back" href="/">← Kembali ke storefront</a>
  </section>
</main>
