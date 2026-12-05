import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const migrationName = '20261205213000_initial';
const migrationSql = await readFile(join(root, 'prisma', 'migrations', migrationName, 'migration.sql'), 'utf8');
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não configurada.');

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const client = await pool.connect();
try {
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock($1)', [731946202]);
  await client.query('CREATE TABLE IF NOT EXISTS "_fio_migrations" (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())');
  const result = await client.query('SELECT 1 FROM "_fio_migrations" WHERE name = $1', [migrationName]);
  if (result.rowCount === 0) {
    await client.query(migrationSql);
    await client.query('INSERT INTO "_fio_migrations" (name) VALUES ($1)', [migrationName]);
    console.info('Migração inicial do Fio aplicada.');
  }
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  throw error;
} finally {
  client.release();
  await pool.end();
}
