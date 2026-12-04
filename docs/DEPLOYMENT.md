# Velora Store deployment

## Runtime

The production database is MySQL. Set `DATABASE_URL` to a MySQL connection string.

Build and run with Node.js:

```sh
npm ci
npm run db:migrate
npm run db:seed
npm run build
npm start
```

The Node adapter listens on `HOST` and `PORT` (defaults are supplied by the adapter). Set `ORIGIN` to the public HTTPS URL in production.

Required server environment:

- `DATABASE_URL`
- `LYNK_API_KEY`
- `LYNK_MERCHANT_KEY`
- `ORIGIN`

## Operations

- Health check: `GET /api/health`
- Lynk webhook: `POST /api/webhooks/lynk`
- Backup: `npm run db:backup` (requires `mysqldump`)
- Restore (destructive and explicit): `CONFIRM_RESTORE=YES npm run db:restore -- backups/file.dump`

Keep `.env`, database dumps, and API credentials out of version control. Configure the reverse proxy to terminate TLS and forward requests to the Node process.
