import { NextResponse } from 'next/server';
import { getFinanceData } from '@/lib/finance';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const session = await getSession();
  if (!session?.user?.id) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  try {
    const refreshBalances = new URL(request.url).searchParams.get('refreshBalances') === 'true';
    const data = await getFinanceData(session.user.id, { refreshBalances });
    return NextResponse.json(data, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Não foi possível atualizar os dados do MeuPluggy.' }, {
      status: 502,
      headers: { 'cache-control': 'no-store' },
    });
  }
}
