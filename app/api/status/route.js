import { NextResponse } from 'next/server';
import { isPluggyConfigured } from '@/lib/finance';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  const configured = await isPluggyConfigured(session.user.id);
  return NextResponse.json({ configured, source: configured ? 'pluggy' : 'demo' }, {
    headers: { 'cache-control': 'no-store' },
  });
}
