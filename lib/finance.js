const pluggyBase = 'https://api.pluggy.ai';
import { createHash } from 'node:crypto';
import { prisma } from './prisma';
import { decrypt } from './secrets';

const apiKeyCache = new Map();

export async function getPluggySettings(userId) {
  const settings = await prisma.pluggySettings.findUnique({ where: { userId } });
  if (!settings) return null;
  const itemIds = decrypt(settings.encryptedItemIds).split(',').map((id) => id.trim()).filter(Boolean);
  return {
    clientId: decrypt(settings.encryptedClientId),
    clientSecret: decrypt(settings.encryptedClientSecret),
    itemIds,
  };
}

export async function isPluggyConfigured(userId) {
  if (!userId) return false;
  const settings = await prisma.pluggySettings.findUnique({ where: { userId }, select: { id: true } });
  return Boolean(settings);
}

async function apiKey(settings) {
  const cacheKey = createHash('sha256').update(`${settings.clientId}:${settings.clientSecret}:${settings.itemIds.join(',')}`).digest('hex');
  const cached = apiKeyCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) return cached.apiKey;

  const response = await fetch(`${pluggyBase}/auth`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ clientId: settings.clientId, clientSecret: settings.clientSecret }),
    signal: AbortSignal.timeout(15_000),
    cache: 'no-store',
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.apiKey) throw new Error('Falha de autenticação Pluggy.');

  apiKeyCache.set(cacheKey, { apiKey: data.apiKey, expiresAt: Date.now() + 20 * 60 * 1000 });
  return data.apiKey;
}

async function pluggyGet(path, settings) {
  const response = await fetch(`${pluggyBase}${path}`, {
    headers: { 'X-API-KEY': await apiKey(settings) },
    signal: AbortSignal.timeout(15_000),
    cache: 'no-store',
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error('Falha ao consultar Pluggy.');
  return data;
}

function asResults(data) {
  return Array.isArray(data) ? data : Array.isArray(data.results) ? data.results : [];
}

export async function getFinanceData(userId, { refreshBalances = false } = {}) {
  const settings = await getPluggySettings(userId);
  if (!settings || settings.itemIds.length === 0) return { accounts: [], transactions: [], source: 'demo' };

  const accountSets = await Promise.all(settings.itemIds.map((id) => pluggyGet(`/accounts?itemId=${encodeURIComponent(id)}`, settings)));
  let accounts = accountSets.flatMap(asResults);
  let balanceRefresh;

  if (refreshBalances) {
    const openFinanceItems = new Set();
    await Promise.all(settings.itemIds.map(async (id) => {
      try {
        const item = await pluggyGet(`/items/${encodeURIComponent(id)}`, settings);
        if (item?.connector?.isOpenFinance === true) openFinanceItems.add(id);
      } catch {
        // Keep the stored balance when Pluggy cannot confirm real-time support.
      }
    }));

    balanceRefresh = { attempted: 0, updated: 0, failed: 0, skipped: 0 };
    accounts = await Promise.all(accounts.map(async (account) => {
      if (account.type !== 'BANK' || !openFinanceItems.has(account.itemId)) {
        balanceRefresh.skipped += 1;
        return account;
      }

      balanceRefresh.attempted += 1;
      try {
        const current = await pluggyGet(`/accounts/${encodeURIComponent(account.id)}/balance`, settings);
        if (!Number.isFinite(current.balance)) throw new Error('Saldo em tempo real inválido.');
        balanceRefresh.updated += 1;
        return {
          ...account,
          balance: current.balance,
          bankData: {
            ...account.bankData,
            ...(Number.isFinite(current.closingBalance) ? { closingBalance: current.closingBalance } : {}),
            ...(Number.isFinite(current.automaticallyInvestedBalance) ? { automaticallyInvestedBalance: current.automaticallyInvestedBalance } : {}),
          },
        };
      } catch {
        balanceRefresh.failed += 1;
        return account;
      }
    }));
  }

  const accountNames = new Map(accounts.map((account) => [account.id, account.name || account.institution?.name || account.institutionName || 'Conta']));
  const transactionSets = await Promise.all(accounts.map((account) =>
    pluggyGet(`/transactions?accountId=${encodeURIComponent(account.id)}&pageSize=100`, settings)
  ));
  const transactions = transactionSets.flatMap(asResults).map((transaction) => ({
    ...transaction,
    accountName: transaction.accountName || accountNames.get(transaction.accountId) || 'Conta conectada',
  }));
  return { accounts, transactions, source: 'pluggy', ...(balanceRefresh ? { balanceRefresh } : {}) };
}
