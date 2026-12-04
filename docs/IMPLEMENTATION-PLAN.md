# Velora Store — Fullstack Implementation Plan

Status: Phase 0 through Phase 6 implementation complete; Phase 7 next. Digital storage delivery remains a configuration task.

## Target architecture

```text
SvelteKit storefront/nawawi-dev
        ↓ server load/actions/API
PostgreSQL ← auth, catalog, orders, fulfillment, audit
        ↓
Lynk.id API + payment webhook
        ↓
Digital access / physical fulfillment
```

## Phase 0 — Baseline and design alignment

Status: complete.

- Port storefront Electro HTML structure and assets into Svelte.
- Keep Lynk API key server-only.
- Add local `.env` and fallback catalog.
- Confirm responsive storefront and admin route build successfully.

Exit criteria:

- `/` renders the Electro-style storefront.
- Lynk catalog can be fetched without exposing the key.
- `npm run check` and `npm run build` pass.

## Phase 1 — Database foundation

Status: complete for local development. Production database URL remains a deployment configuration step.

Goal: replace mock data with persistent PostgreSQL data.

Deliverables:

- Select PostgreSQL connection strategy and migration tool.
- Add `DATABASE_URL` server-only configuration.
- Create migrations for `users`, `sessions`, `roles`, `products`, `categories`, and `product_categories`.
- Add seed command for the existing Lynk products.
- Create typed server repository functions with parameterized queries.
- Add database health check for development.

Exit criteria:

- Fresh database can migrate and seed from zero.
- Storefront reads published products from PostgreSQL.
- Lynk remains the source for checkout URLs, while local product metadata remains editable.

## Phase 2 — Authentication and authorization

Status: implementation complete. Run `ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run db:create-admin` once to create the first admin.

Goal: make `/nawawi-dev` a protected real application area.

Deliverables:

- Add `/login` page with email/password flow.
- Hash passwords and create `httpOnly`, `secure` production sessions.
- Add logout and session expiry.
- Add `admin` role checks in server hooks/load functions.
- Redirect unauthenticated users from `/nawawi-dev/*` to `/login`.
- Add initial admin seed or one-time setup command.
- Add rate limiting and generic login error messages.

Exit criteria:

- Unauthenticated users cannot load admin data.
- Admin can log in, refresh, navigate protected routes, and log out.
- Customer and admin authorization are enforced server-side, not only in the UI.

## Phase 3 — Real catalog and admin product management

Status: implementation complete. Product mutation routes require an authenticated admin.

Goal: replace static admin cards with CRUD workflows.

Deliverables:

- Add `/produk` and `/produk/[slug]` routes.
- Add `/nawawi-dev/products` list, create, edit, publish/unpublish, and archive actions.
- Map local products to `lynk_block_id` and checkout URL.
- Add categories, price display, product type, cover image, and delivery metadata.
- Add server-side validation and optimistic UI only where safe.
- Add Lynk sync action that updates remote product metadata without overwriting local copy.

Exit criteria:

- Admin can manage a product without editing code.
- Only published products appear in the storefront.
- Invalid product input is rejected on the server.

## Phase 4 — Orders, checkout, and payment confirmation

Status: implementation complete. Production activation still requires the Lynk Merchant Key and a public HTTPS webhook URL.

Goal: create a reliable order lifecycle around Lynk checkout.

Deliverables:

- Add `orders`, `order_items`, `payments`, and `payment_events` tables.
- Add checkout initiation for one or multiple products.
- Persist pending order before redirecting to Lynk.
- Add webhook endpoint for Lynk payment events.
- Verify webhook signature with Merchant Key.
- Add unique provider event/reference constraints for idempotency.
- Implement state transitions: `PENDING → PAID` and failure/expiry states.
- Add `/order/[id]` status page.

Exit criteria:

- A valid payment marks exactly one order as `PAID`.
- Duplicate webhook delivery does not duplicate payment, order, or entitlement.
- Invalid webhook requests cause no database mutation.

## Phase 5 — Fulfillment and customer account

Status: implementation complete for accounts, entitlements, and physical fulfillment queue. Storage-backed digital delivery is pending.

Goal: deliver what the customer paid for.

Deliverables:

- Add `/akun` with profile and order history.
- Add digital `entitlements` and protected download/access routes.
- Add physical `fulfillments` and `shipments` records.
- Add admin status workflow: `READY_TO_PACK → PACKED → SHIPPED → DELIVERED`.
- Add tracking number and carrier fields.
- Add transactional email hooks for payment and fulfillment updates.

Exit criteria:

- Paid digital orders grant access exactly once.
- Unpaid users cannot access digital assets.
- Admin can process physical fulfillment without SQL manual work.

## Phase 6 — Complete admin console

Status: implementation complete. All admin data views are protected by the admin session.

Goal: turn the admin mockup into operational tooling.

Routes:

- `/nawawi-dev` — metrics, alerts, recent orders.
- `/nawawi-dev/products` — catalog CRUD and Lynk mapping.
- `/nawawi-dev/orders` — payment and fulfillment queue.
- `/nawawi-dev/users` — customers and entitlements.
- `/nawawi-dev/reports` — sales and fulfillment metrics.
- `/nawawi-dev/audit` — admin changes and payment events.

Deliverables:

- Real metrics from PostgreSQL.
- Pagination, filters, loading states, empty states, and error states.
- Audit log for sensitive mutations.
- CSV export for orders and reports.

Exit criteria:

- Admin workflows use database-backed data end to end.
- Every sensitive mutation is attributable to an admin and timestamp.

## Phase 7 — Hardening and launch

Status: in progress. Production adapter, health check, safe request logging, auth rate limiting, webhook signature tests, and database backup/restore commands are implemented and verified.

Goal: production readiness.

Deliverables:

- Unit and integration tests for auth, catalog, orders, webhook, and entitlement rules.
- Browser tests for login, checkout redirect, admin CRUD, and mobile layout.
- Accessibility pass: keyboard navigation, focus states, labels, and WCAG AA contrast.
- Security review: secrets, CSRF, rate limits, SSR authorization, webhook replay protection.
- PostgreSQL backup and restore test.
- Error monitoring and structured logs without secrets.
- Choose and configure production adapter/hosting.
- Deployment runbook and rollback procedure.

Exit criteria:

- Critical user flows pass on mobile and desktop.
- No secret is present in client bundles or logs.
- Restore procedure has been tested successfully.

## Execution order

1. Phase 1: PostgreSQL foundation.
2. Phase 2: admin authentication.
3. Phase 3: database-backed catalog.
4. Phase 4: orders and Lynk webhook.
5. Phase 5: fulfillment and customer account.
6. Phase 6: admin console completion.
7. Phase 7: hardening and deployment.

Each phase must finish with its exit criteria and a passing `npm run check` before the next phase begins.
