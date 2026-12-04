import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import mysql, { type Pool, type RowDataPacket } from 'mysql2/promise';

function localEnv(name: string) {
  try {
    const envFile = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
    return envFile.match(new RegExp(`^${name}=(.+)$`, 'm'))?.[1]?.trim();
  } catch {
    return undefined;
  }
}

export const databaseUrl = process.env.DATABASE_URL?.trim() ?? localEnv('DATABASE_URL');
export const hasDatabase = Boolean(databaseUrl);

export type QueryFn = (<T = RowDataPacket[]>(strings: TemplateStringsArray, ...values: unknown[]) => Promise<T>) & {
  json(value: unknown): { __json: unknown };
};

function createQuery(executor: { execute(query: string, values?: any[]): Promise<[unknown, unknown]> }): QueryFn {
  const queryFn = (async <T>(strings: TemplateStringsArray, ...values: unknown[]) => {
    const query = strings.raw.reduce((result, part, index) => result + part + (index < values.length ? '?' : ''), '');
    const preparedValues = values.map((value) => (value && typeof value === 'object' && '__json' in value
      ? JSON.stringify((value as { __json: unknown }).__json)
      : value));
    const [rows] = await executor.execute(query, preparedValues);
    return rows as T;
  }) as QueryFn;
  queryFn.json = (value) => ({ __json: value });
  return queryFn;
}

function createPool() {
  if (!databaseUrl) return null;
  const url = new URL(databaseUrl);
  return mysql.createPool({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
    waitForConnections: true,
    connectionLimit: 5,
    connectTimeout: 10_000,
    dateStrings: true
  });
}

const pool = createPool();

export const sql = pool ? createQuery(pool) as QueryFn & {
  begin<T>(callback: (transaction: QueryFn) => Promise<T>): Promise<T>;
  json(value: unknown): { __json: unknown };
} : null;

if (sql && pool) {
  sql.json = (value) => ({ __json: value });
  sql.begin = async <T>(callback: (transaction: QueryFn) => Promise<T>) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const result = await callback(createQuery(connection));
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  };
}

export type TransactionSql = QueryFn;
