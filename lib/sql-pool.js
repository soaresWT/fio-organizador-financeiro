import { Pool } from 'pg';

const globalForPool = globalThis;

export function getPool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não configurada.');
  if (!globalForPool.fioPgPool) globalForPool.fioPgPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  return globalForPool.fioPgPool;
}
