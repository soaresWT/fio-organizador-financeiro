import { toNextJsHandler } from 'better-auth/next-js';
import { auth, authReady } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getPool } from '@/lib/sql-pool';

export const dynamic = 'force-dynamic';

const handlers = toNextJsHandler(auth);

export async function GET(request) {
  if (!authReady()) return Response.json({ error: 'Autenticação ainda não configurada.' }, { status: 503 });
  return handlers.GET(request);
}

export async function POST(request) {
  if (!authReady()) return Response.json({ error: 'Autenticação ainda não configurada.' }, { status: 503 });

  const pathname = new URL(request.url).pathname.replace(/\/+$/, '');
  if (!pathname.includes('/sign-up/')) return handlers.POST(request);
  if (pathname !== '/api/auth/sign-up/email') return Response.json({ message: 'Cadastro indisponível.' }, { status: 403 });

  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [731946202]);
    const ownerCount = await prisma.user.count();
    if (ownerCount !== 0) {
      return Response.json({ message: 'A configuração inicial já foi concluída.' }, { status: 403 });
    }
    return await handlers.POST(request);
  } finally {
    try { await client.query('SELECT pg_advisory_unlock($1)', [731946202]); } finally { client.release(); }
  }
}
