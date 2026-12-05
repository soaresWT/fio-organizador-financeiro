import { createServer } from 'node:http';
import { readFile, access } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const publicDir = join(root, 'public');
const envPath = join(root, '.env');

try {
  await access(envPath);
  const envText = await readFile(envPath, 'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/i);
    if (!match || match[1] in process.env) continue;
    process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
  }
} catch {}

const port = Number(process.env.PORT || 3000);
const pluggyBase = 'https://api.pluggy.ai';
let cachedApiKey;
let keyExpiresAt = 0;

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

function configured() {
  return Boolean(process.env.PLUGGY_CLIENT_ID && process.env.PLUGGY_CLIENT_SECRET && process.env.PLUGGY_ITEM_IDS);
}

async function apiKey() {
  if (!configured()) throw new Error('Integração Pluggy não configurada. Preencha as variáveis no arquivo .env.');
  if (cachedApiKey && Date.now() < keyExpiresAt) return cachedApiKey;
  const response = await fetch(`${pluggyBase}/auth`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ clientId: process.env.PLUGGY_CLIENT_ID, clientSecret: process.env.PLUGGY_CLIENT_SECRET }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.apiKey) throw new Error(data.message || `Falha de autenticação Pluggy (${response.status}).`);
  cachedApiKey = data.apiKey;
  keyExpiresAt = Date.now() + 20 * 60 * 1000;
  return cachedApiKey;
}

async function pluggyGet(path) {
  const response = await fetch(`${pluggyBase}${path}`, { headers: { 'X-API-KEY': await apiKey() } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Falha ao consultar Pluggy (${response.status}).`);
  return data;
}

function asResults(data) {
  return Array.isArray(data) ? data : Array.isArray(data.results) ? data.results : [];
}

async function pluggyData() {
  const itemIds = process.env.PLUGGY_ITEM_IDS.split(',').map((id) => id.trim()).filter(Boolean);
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

const mimeTypes = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);
  if (url.pathname === '/api/status') return json(res, 200, { configured: configured(), source: configured() ? 'pluggy' : 'demo' });
  if (url.pathname === '/api/finance') {
    try {
      return json(res, 200, configured() ? await pluggyData() : { accounts: [], transactions: [], source: 'demo' });
    } catch (error) {
      return json(res, 502, { error: error.message || 'Falha na integração Pluggy.' });
    }
  }

  const relative = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
  const file = resolve(publicDir, relative);
  if (file !== publicDir && !file.startsWith(`${publicDir}${sep}`)) return json(res, 403, { error: 'Acesso negado.' });
  try {
    const content = await readFile(file);
    res.writeHead(200, { 'content-type': mimeTypes[extname(file)] || 'application/octet-stream' });
    res.end(content);
  } catch {
    json(res, 404, { error: 'Não encontrado.' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Fio disponível em http://127.0.0.1:${port}`);
});
