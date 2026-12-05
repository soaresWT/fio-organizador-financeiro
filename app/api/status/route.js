import { NextResponse } from 'next/server';
import { isPluggyConfigured } from '@/lib/finance';

export const dynamic = 'force-dynamic';

export function GET() {
  const configured = isPluggyConfigured();
  return NextResponse.json({ configured, source: configured ? 'pluggy' : 'demo' }, {
    headers: { 'cache-control': 'no-store' },
  });
}
