import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { testPluggyConnections } from '@/lib/finance';

export const dynamic = 'force-dynamic';

export async function POST() {
  const session = await getSession();
  if (!session?.user?.id) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });

  try {
    const result = await testPluggyConnections(session.user.id);
    return NextResponse.json(result, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Não foi possível testar a conexão com a Pluggy.' }, {
      status: 502,
      headers: { 'cache-control': 'no-store' },
    });
  }
}
