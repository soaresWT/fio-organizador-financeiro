const pluggyBase = 'https://api.pluggy.ai';
let cachedApiKey;
let keyExpiresAt = 0;

export function isPluggyConfigured() {
  const hasItemId = process.env.PLUGGY_ITEM_IDS?.split(',').some((id) => id.trim());
  return Boolean(process.env.PLUGGY_CLIENT_ID && process.env.PLUGGY_CLIENT_SECRET && hasItemId);
}

async function apiKey() {
  if (!isPluggyConfigured()) throw new Error('Pluggy não configurado.');
  if (cachedApiKey && Date.now() < keyExpiresAt) return cachedApiKey;

  const response = await fetch(`${pluggyBase}/auth`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ clientId: process.env.PLUGGY_CLIENT_ID, clientSecret: process.env.PLUGGY_CLIENT_SECRET }),
    signal: AbortSignal.timeout(15_000),
    cache: 'no-store',
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.apiKey) throw new Error('Falha de autenticação Pluggy.');

  cachedApiKey = data.apiKey;
  keyExpiresAt = Date.now() + 20 * 60 * 1000;
  return cachedApiKey;
}

async function pluggyGet(path) {
  const response = await fetch(`${pluggyBase}${path}`, {
    headers: { 'X-API-KEY': await apiKey() },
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

export async function getFinanceData() {
  if (!isPluggyConfigured()) return { accounts: [], transactions: [], source: 'demo' };

  const itemIds = process.env.PLUGGY_ITEM_IDS.split(',').map((id) => id.trim()).filter(Boolean);
  if (itemIds.length === 0) return { accounts: [], transactions: [], source: 'demo' };

  const accountSets = await Promise.all(itemIds.map((id) => pluggyGet(`/accounts?itemId=${encodeURIComponent(id)}`)));
  const accounts = accountSets.flatMap(asResults);
  const accountNames = new Map(accounts.map((account) => [account.id, account.name || account.institution?.name || account.institutionName || 'Conta']));
  const transactionSets = await Promise.all(accounts.map((account) =>
    pluggyGet(`/transactions?accountId=${encodeURIComponent(account.id)}&pageSize=100`)
  ));
  const transactions = transactionSets.flatMap(asResults).map((transaction) => ({
    ...transaction,
    accountName: transaction.accountName || accountNames.get(transaction.accountId) || 'Conta conectada',
  }));
  return { accounts, transactions, source: 'pluggy' };
}
