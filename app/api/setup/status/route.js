import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { authReady } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!authReady()) return NextResponse.json({ error: 'Configure banco, chave de autenticação e endereço HTTPS antes do primeiro acesso.' }, { status: 503 });
  try {
    const ownerExists = (await prisma.user.count()) > 0;
    return NextResponse.json({ ownerExists }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Banco de dados indisponível.' }, { status: 503 });
  }
}
