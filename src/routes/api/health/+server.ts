import { json } from '@sveltejs/kit';
import { hasDatabase, sql } from '../../../lib/server/db';

export async function GET() {
  if (!hasDatabase || !sql) return json({ status: 'degraded', database: 'not_configured' }, { status: 503 });

  try {
    await sql`select 1`;
    return json({ status: 'ok', database: 'ok' });
  } catch {
    return json({ status: 'degraded', database: 'unavailable' }, { status: 503 });
  }
}
