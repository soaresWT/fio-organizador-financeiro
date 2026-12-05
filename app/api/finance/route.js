import { NextResponse } from 'next/server';
import { getFinanceData } from '@/lib/finance';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getFinanceData();
    return NextResponse.json(data, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Não foi possível atualizar os dados do MeuPluggy.' }, {
      status: 502,
      headers: { 'cache-control': 'no-store' },
    });
  }
}
