# PRD — Velora Store

## 1. Product Vision

Velora Store adalah storefront commerce untuk menjual produk digital dan fisik Velora. Customer dapat menemukan produk, checkout melalui Lynk.id, lalu menerima akses digital atau status fulfillment fisik. Admin mengelola katalog lokal, order, customer, fulfillment, dan laporan dari dashboard.

### Keputusan utama

- Nama: **Velora Store**
- Platform: web responsive
- Frontend/backend web: SvelteKit + TypeScript
- Database: PostgreSQL
- Payment: Lynk.id checkout/cart + webhook pembayaran
- UI: Electro Bootstrap template ported to Svelte, accessible, responsive
- Role: customer/user dan admin

## 2. Problem & Goals

Katalog, checkout, dan pengelolaan order perlu disatukan dalam pengalaman yang lebih profesional. Velora Store menjadi satu etalase untuk produk digital dan fisik tanpa membuat payment processor sendiri.

Goals:

- Menampilkan katalog digital dan fisik dengan pencarian serta kategori.
- Mengarahkan pembayaran ke Lynk.id tanpa mengekspos API key.
- Memvalidasi webhook `payment.received` dan mencegah duplikasi event.
- Memberikan akses digital otomatis setelah status `PAID`.
- Menyediakan workflow packing, shipping, dan delivery untuk produk fisik.
- Menyediakan dashboard admin untuk produk, order, customer, dan laporan.

## 3. Roles

### Customer

- Browse katalog dan detail produk.
- Checkout satu atau beberapa produk.
- Melihat order sendiri.
- Mengakses produk digital yang sudah dibayar.

### Admin

- Mengelola produk lokal, kategori, media, dan status publikasi.
- Mapping produk lokal ke `lynk_block_id`.
- Mengelola order, fulfillment, customer, dan laporan.
- Memberi atau mencabut entitlement dengan audit log.

## 4. MVP Scope

### In scope

- Landing page dan storefront.
- Katalog produk digital/fisik.
- Search, filter kategori, dan product detail.
- Redirect checkout Lynk.id serta cart multi-produk.
- Auth customer/nawawi-dev dan role authorization.
- Riwayat order customer.
- Webhook payment dan payment event log.
- Digital entitlement dan physical fulfillment status.
- Admin dashboard: overview, products, orders, users, reports.
- PostgreSQL migrations, seed, automated tests, dan deployment documentation.

### Out of scope

- Marketplace multi-vendor.
- Subscription/recurring billing.
- Wallet customer.
- Refund otomatis.
- CRUD produk Lynk.id dari Velora.
- Native mobile app.
- Advanced warehouse dan multi-gudang.

## 5. User Experience & Design

### User routes

- `/` — landing page dengan value proposition dan featured products.
- `/produk` — katalog dengan search dan filter.
- `/produk/[slug]` — detail produk dan CTA checkout.
- `/akun` — profil, order history, dan digital library.
- `/order/[id]` — detail status order.

### Admin routes

- `/nawawi-dev` — sales, paid orders, pending fulfillment, alerts.
- `/nawawi-dev/products` — produk lokal, kategori, mapping Lynk.
- `/nawawi-dev/orders` — payment dan fulfillment workflow.
- `/nawawi-dev/users` — customer dan entitlement.
- `/nawawi-dev/reports` — sales dan fulfillment metrics.
- `/nawawi-dev/audit` — perubahan sensitif dan payment events.

### Electro design contract

- Orange Electro `#F28B00` sebagai primary dan red `#F92400` sebagai secondary.
- Background putih/light gray dengan card rounded dan shadow lembut.
- Typography Roboto/Open Sans mengikuti template Electro.
- Header, search, navbar, hero carousel, product grid, promo banner, dan footer mengikuti struktur Electro.
- Motion singkat berbasis transform/opacity.
- Focus state keyboard terlihat dan kontras minimal WCAG AA.
- Status tidak hanya dibedakan dengan warna; selalu sertakan label/ikon/teks.

## 6. Core Business Flows

### Checkout

1. Customer memilih produk.
2. Server mengambil/menggunakan `lynk_block_id` yang valid.
3. Server membuat checkout/cart Lynk.id.
4. Customer membayar di halaman Lynk.id.
5. Lynk.id mengirim webhook `payment.received`.
6. Server memvalidasi signature dan idempotency.
7. Order menjadi `PAID`.

### Digital fulfillment

Order `PAID` membuat entitlement. Customer hanya dapat mengakses file/course yang dimiliki entitlement-nya melalui access-controlled route atau signed URL.

### Physical fulfillment

Order `PAID` masuk queue `READY_TO_PACK`, lalu admin mengubah status menjadi `PACKED`, `SHIPPED`, dan `DELIVERED`, termasuk tracking number dan carrier.

## 7. Functional Requirements

- Session memakai cookie `httpOnly`, `secure` di production, dan sameSite sesuai kebutuhan.
- Admin authorization selalu diverifikasi di server.
- Validasi input dilakukan di server dan query memakai parameterized query.
- Order state: `PENDING → PAID → FULFILLED`.
- Exception state: `EXPIRED`, `FAILED`, `CANCELLED`, `REFUNDED`, `FULFILLMENT_ERROR`.
- Webhook invalid ditolak.
- Webhook duplicate tidak boleh menggandakan order/entitlement.
- Semua perubahan admin sensitif memiliki audit log.

## 8. Technical Architecture

```text
Browser
  → SvelteKit routes/server actions
  → PostgreSQL
  → Lynk.id API (server-side only)
  ← Lynk.id payment webhook
  → order state + fulfillment worker
```

### Integrasi Lynk.id

- `GET /v1/blocks` dan `GET /v1/blocks/{block_id}` untuk katalog.
- `POST /v1/carts` untuk checkout multi-produk.
- `GET /v1/carts/{cart_id}` dan `GET /v1/orders/{order_id}` untuk status.
- Webhook `payment.received` untuk payment confirmation.
- API key hanya di server secret/environment.
- Merchant Key digunakan untuk verifikasi `X-Lynk-Signature`.

### Data model awal

- `users`, `sessions`, `roles`
- `products`, `categories`, `product_categories`
- `orders`, `order_items`, `payments`, `payment_events`
- `entitlements`, `fulfillments`, `shipments`
- `audit_logs`

## 9. Security

- Jangan kirim API key ke frontend, log, analytics, atau error response.
- Simpan secret dengan permission minimum dan lakukan rotation bila terekspos.
- Verifikasi signature webhook sebelum mutation.
- Tambahkan unique constraint pada provider event/reference.
- Rate limit login, checkout initiation, webhook, dan admin mutations.
- Gunakan signed URL atau authorization check untuk file digital.
- Backup PostgreSQL terenkripsi dan uji restore.

## 10. KPI & Acceptance Criteria

- Customer dapat menemukan produk dan membuka checkout dalam ≤ 3 interaksi dari katalog.
- Payment webhook valid mengubah order menjadi `PAID` tepat satu kali.
- Webhook-to-entitlement p95 < 60 detik.
- Tidak ada entitlement dari order yang belum `PAID`.
- Admin dapat menyelesaikan digital dan physical fulfillment tanpa SQL manual.
- Customer hanya dapat melihat order dan entitlement miliknya.
- Layout usable pada viewport 360px dan desktop.
- Keyboard navigation, focus state, dan WCAG AA contrast terpenuhi.

## 11. Roadmap

1. Foundation: SvelteKit, PostgreSQL, migrations, auth, roles, design tokens.
2. Storefront: home, catalog, detail, Lynk checkout redirect.
3. Payment: webhook, signature validation, idempotency, order state.
4. Fulfillment: digital entitlement dan physical order workflow.
5. Admin: dashboard, products, orders, users, reports, audit.
6. Hardening: UAT, accessibility, security review, backup/restore, monitoring.

## 12. Open Questions

- Hosting/deployment target.
- Provider email dan notifikasi.
- Storage file digital.
- Kebijakan refund dan dispute.
- Carrier/shipping workflow produk fisik.
- ORM/query builder PostgreSQL yang akan dipilih.

## Sources

- [Lynk.id Open API](https://api.lynk.id/docs/)
- [Lynk.id Open API FAQ](https://www.lynk.id/faq/detail/6b07d7eabb6b62a3f276dd15-4770-959212994)
