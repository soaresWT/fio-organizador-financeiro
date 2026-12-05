import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';

function equalConstantTime(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function proxy(request) {
  if (request.nextUrl.pathname === '/api/health') {
    return NextResponse.next();
  }

  const username = process.env.APP_AUTH_USERNAME;
  const password = process.env.APP_AUTH_PASSWORD;
  if (!username || !password) {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Autenticação da instância não configurada.' }, { status: 503 });
    }
    return NextResponse.next();
  }

  const expected = `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}`;
  if (equalConstantTime(request.headers.get('authorization') || '', expected)) {
    return NextResponse.next();
  }

  return new NextResponse('Autenticação necessária.', {
    status: 401,
    headers: { 'www-authenticate': 'Basic realm="Fio", charset="UTF-8"', 'cache-control': 'no-store' },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
