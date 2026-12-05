import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { decrypt, encrypt, encryptionReady } from '@/lib/secrets';
import { randomUUID } from 'node:crypto';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSession();
  if (!session?.user?.id) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });

  try {
    const settings = await prisma.pluggySettings.findUnique({ where: { userId: session.user.id } });
    return NextResponse.json({
      configured: Boolean(settings),
      clientId: settings ? decrypt(settings.encryptedClientId) : '',
      itemIds: settings ? decrypt(settings.encryptedItemIds) : '',
    }, { headers: { 'cache-control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Não foi possível ler as configurações criptografadas.' }, { status: 503 });
  }
}

export async function PUT(request) {
  const session = await getSession();
  if (!session?.user?.id) return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  if (!encryptionReady()) return NextResponse.json({ error: 'Criptografia do servidor ainda não configurada.' }, { status: 503 });

  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 }); }

  let existing;
  try {
    existing = await prisma.pluggySettings.findUnique({ where: { userId: session.user.id } });
  } catch {
    return NextResponse.json({ error: 'Não foi possível carregar a configuração atual.' }, { status: 503 });
  }

  let clientId;
  let clientSecret;
  let itemIds;
  try {
    const submittedClientId = typeof body.clientId === 'string' ? body.clientId.trim() : '';
    const submittedClientSecret = typeof body.clientSecret === 'string' ? body.clientSecret.trim() : '';
    const submittedItemIds = typeof body.itemIds === 'string'
      ? body.itemIds.split(',').map((id) => id.trim()).filter(Boolean)
      : [];

    clientId = submittedClientId || (existing ? decrypt(existing.encryptedClientId) : '');
    clientSecret = submittedClientSecret || (existing ? decrypt(existing.encryptedClientSecret) : '');
    itemIds = submittedItemIds.length
      ? submittedItemIds
      : (existing ? decrypt(existing.encryptedItemIds).split(',').map((id) => id.trim()).filter(Boolean) : []);
  } catch {
    return NextResponse.json({ error: 'Não foi possível ler a configuração atual. Confira a chave de criptografia do servidor.' }, { status: 503 });
  }

  if (!clientId || !clientSecret || !itemIds.length || clientId.length > 512 || clientSecret.length > 2048 || itemIds.length > 5 || itemIds.some((id) => id.length > 512)) {
    return NextResponse.json({ error: 'Informe Client ID, Client Secret e até cinco IDs de conexão válidos.' }, { status: 400 });
  }

  try {
    await prisma.pluggySettings.upsert({
      where: { userId: session.user.id },
      create: {
        id: randomUUID(), userId: session.user.id,
        encryptedClientId: encrypt(clientId), encryptedClientSecret: encrypt(clientSecret), encryptedItemIds: encrypt(itemIds.join(',')),
      },
      update: {
        encryptedClientId: encrypt(clientId), encryptedClientSecret: encrypt(clientSecret), encryptedItemIds: encrypt(itemIds.join(',')),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Não foi possível salvar as configurações da Pluggy.' }, { status: 503 });
  }

  return NextResponse.json({ configured: true });
}
