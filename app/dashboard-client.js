'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import SpotlightCard from './SpotlightCard';

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const compactMonthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'UTC' });

function dateStamp(day, month) {
  return `${month.getUTCFullYear()}-${String(month.getUTCMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function monthFromKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 15));
}

function makeDemoData(monthKey) {
  const month = monthFromKey(monthKey);
  const previousMonth = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 1, 15));
  return {
    source: 'demo',
    accounts: [
      { name: 'Nubank', type: 'Conta corrente', balance: 8420.55 },
      { name: 'Itaú Unibanco', type: 'Conta corrente', balance: 3850.2 },
      { name: 'Banco Inter', type: 'Conta corrente', balance: 1240 },
    ],
    transactions: [
      { description: 'Salário', category: 'Renda', accountName: 'Nubank', date: dateStamp(5, month), amount: 6850, type: 'CREDIT' },
      { description: 'Mercado da Vila', category: 'Alimentação', accountName: 'Nubank', date: dateStamp(4, month), amount: 286.42, type: 'DEBIT' },
      { description: 'Aluguel', category: 'Moradia', accountName: 'Itaú Unibanco', date: dateStamp(3, month), amount: 1850, type: 'DEBIT' },
      { description: 'Spotify', category: 'Assinaturas', accountName: 'Banco Inter', date: dateStamp(2, month), amount: 21.9, type: 'DEBIT' },
      { description: 'Farmácia São João', category: 'Saúde', accountName: 'Nubank', date: dateStamp(1, month), amount: 74.6, type: 'DEBIT' },
      { description: 'Freelance · Projeto Aurora', category: 'Renda', accountName: 'Itaú Unibanco', date: dateStamp(28, previousMonth), amount: 1250, type: 'CREDIT' },
      { description: 'Restaurante Sabiá', category: 'Alimentação', accountName: 'Banco Inter', date: dateStamp(27, previousMonth), amount: 93.5, type: 'DEBIT' },
    ],
  };
}

function categoryFor(transaction) {
  const raw = typeof transaction.category === 'string' ? transaction.category : '';
  const text = `${transaction.description || ''} ${raw}`.toLocaleLowerCase('pt-BR');
  if (/sal[aá]rio|renda|freelance|pix recebido/.test(text)) return 'Renda';
  if (/aluguel|condom[ií]nio|casa|moradia/.test(text)) return 'Moradia';
  if (/mercado|restaurante|ifood|alimenta|padaria/.test(text)) return 'Alimentação';
  if (/uber|99|combust[ií]vel|transporte/.test(text)) return 'Transporte';
  if (/farm[aá]cia|sa[uú]de|m[eé]dico/.test(text)) return 'Saúde';
  if (/netflix|spotify|assinatura/.test(text)) return 'Assinaturas';
  return raw || 'Outros';
}

function amountOf(transaction) {
  const raw = Number(transaction.amount ?? transaction.amountInAccountCurrency ?? 0);
  const type = String(transaction.type || '').toUpperCase();
  if (type === 'CREDIT' || type === 'INCOME') return Math.abs(raw);
  if (type === 'DEBIT' || type === 'EXPENSE') return -Math.abs(raw);
  return raw;
}

function dateKey(value) {
  if (!value) return '';
  const raw = String(value);
  if (/^\d{4}-\d{2}/.test(raw)) return raw.slice(0, 7);
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? '' : `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function descriptionOf(transaction) {
  return transaction.description || transaction.merchant?.name || transaction.descriptionRaw || 'Transação';
}

function accountOf(transaction) {
  return typeof transaction.accountName === 'string'
    ? transaction.accountName
    : typeof transaction.account === 'string'
      ? transaction.account
      : transaction.account?.name || transaction.account?.institution?.name || 'Conta conectada';
}

function bankLogo(name = '') {
  const normalized = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (normalized.includes('nubank')) return { src: '/logos/nubank.svg', label: 'Nubank' };
  if (normalized.includes('itau')) return { src: '/logos/itau.svg', label: 'Itaú' };
  if (normalized.includes('inter')) return { src: '/logos/inter.svg', label: 'Banco Inter' };
  return null;
}

function isCreditAccount(account) {
  return String(account?.type || '').toUpperCase() === 'CREDIT'
    || String(account?.subtype || '').toUpperCase() === 'CREDIT_CARD';
}

function accountDescription(account) {
  if (isCreditAccount(account)) {
    const balance = Number(account.balance ?? 0);
    const dueDate = account.creditData?.balanceDueDate;
    const status = balance > 0 ? 'Fatura em aberto' : balance < 0 ? 'Crédito a favor' : 'Fatura paga';
    return dueDate && balance > 0 ? `${status} · vence ${formatDate(dueDate)}` : status;
  }
  const subtype = String(account?.subtype || '').toUpperCase();
  if (subtype === 'CHECKING_ACCOUNT') return 'Conta corrente';
  if (subtype === 'SAVINGS_ACCOUNT') return 'Poupança';
  if (String(account?.type || '').toUpperCase() === 'BANK') return 'Conta bancária';
  return account?.type || 'Conta bancária';
}

function formatPeriod(date) {
  const full = monthFormatter.format(date).replace(/^\p{L}/u, (letter) => letter.toLocaleUpperCase('pt-BR'));
  return full;
}

function formatSmallPeriod(date) {
  const month = compactMonthFormatter.format(date).replace('.', '');
  return `${month[0].toLocaleUpperCase('pt-BR')}${month.slice(1)} ${date.getUTCFullYear()}`;
}

function formatDate(value) {
  if (!value) return '—';
  const raw = String(value);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T12:00:00`) : new Date(value);
  return Number.isNaN(date.valueOf()) ? '—' : shortDate.format(date).replace('.', '');
}

function Icon({ name, size = 18 }) {
  const paths = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="5" rx="1.5" /><rect x="13.5" y="11.5" width="7" height="9" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    arrows: <><path d="M7 7h12m0 0-3-3m3 3-3 3M17 17H5m0 0 3-3m-3 3 3 3" /></>,
    bank: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 9h17M7 15h4" /></>,
    chart: <><path d="M4 19.5V5m0 14.5h16M7.5 15l3.2-4.2 3.1 2.3L19 7" /><path d="M16 7h3v3" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.2" /><path d="m15.3 15.3 4.2 4.2" /></>,
    refresh: <><path d="M20 11a8 8 0 0 0-14.6-4L4 9m0-5v5h5M4 13a8 8 0 0 0 14.6 4L20 15m0 5v-5h-5" /></>,
    chevronLeft: <path d="m14.5 5-7 7 7 7" />,
    chevronRight: <path d="m9.5 5 7 7-7 7" />,
    up: <path d="M12 18V6m0 0L7 11m5-5 5 5" />,
    down: <path d="M12 6v12m0 0 5-5m-5 5-5-5" />,
    plus: <path d="M12 5v14M5 12h14" />,
    wallet: <><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M16 12h5m-15-7 1.5-2h11L20 5" /><circle cx="16" cy="12" r=".7" /></>,
    external: <><path d="M14 5h5v5m0-5-9 9" /><path d="M18 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
    flow: <><path d="M4 16.8c2.7-6 4.5-9.2 6.4-9.2 1.8 0 1.8 8.8 3.6 8.8 1.3 0 2.4-2.2 4.9-7.2" /><circle cx="19.1" cy="8.3" r="1" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4L17 17.4a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V4a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2.9Z" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
  };
  return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const navigation = [
  { href: '#inicio', label: 'Visão geral', short: 'Início', icon: 'grid' },
  { href: '#transacoes', label: 'Transações', short: 'Movimentos', icon: 'arrows' },
  { href: '#contas', label: 'Contas', short: 'Contas', icon: 'bank' },
  { href: '#planejamento', label: 'Planejamento', short: 'Categorias', icon: 'chart' },
];

export default function Dashboard({ initialMonth }) {
  const [data, setData] = useState(() => makeDemoData(initialMonth));
  const [selectedMonth, setSelectedMonth] = useState(() => monthFromKey(initialMonth));
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState('demo');
  const [smallScreen, setSmallScreen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 380px)');
    const update = () => setSmallScreen(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [initialMonth]);

  const loadData = useCallback(async (manual = false) => {
    setLoading(true);
    try {
      const [statusResponse, financeResponse] = await Promise.all([
        fetch('/api/status', { cache: 'no-store' }),
        fetch(`/api/finance${manual ? '?refreshBalances=true' : ''}`, { cache: 'no-store' }),
      ]);
      const status = await statusResponse.json();
      const finance = await financeResponse.json();
      if (!statusResponse.ok) throw new Error(status.error || 'Não foi possível verificar a conexão.');
      if (!financeResponse.ok) throw new Error(finance.error || 'Não foi possível atualizar os dados.');
      if (status.configured && finance.source === 'pluggy') {
        setData(finance);
        setSource('pluggy');
        const transactionWarning = finance.transactionsUnavailable > 0
          ? `Não foi possível carregar transações de ${finance.transactionsUnavailable} conta${finance.transactionsUnavailable === 1 ? '' : 's'}; os saldos continuam disponíveis.`
          : '';
        if (!manual) setNotice(transactionWarning);
        else if (!finance.accounts?.length) setNotice('Pluggy não retornou contas para esses IDs de conexão.');
        else if (finance.balanceRefresh?.updated > 0) {
          const preserved = finance.balanceRefresh.failed + finance.balanceRefresh.skipped;
          setNotice([`Saldo consultado em tempo real para ${finance.balanceRefresh.updated} conta${finance.balanceRefresh.updated === 1 ? '' : 's'}.${preserved ? ` ${preserved} mantiveram o último saldo sincronizado.` : ''}`, transactionWarning].filter(Boolean).join(' '));
        } else if (finance.balanceRefresh?.attempted > 0) {
          setNotice(['Pluggy não retornou um novo saldo ao vivo; mantive o último valor sincronizado.', transactionWarning].filter(Boolean).join(' '));
        } else {
          setNotice(['Essas conexões não oferecem consulta de saldo em tempo real; mantive o último valor sincronizado pela Pluggy.', transactionWarning].filter(Boolean).join(' '));
        }
      } else {
        setData(makeDemoData(initialMonth));
        setSource('demo');
        setNotice('');
      }
    } catch (error) {
      setData(makeDemoData(initialMonth));
      setSource('demo');
      setNotice(`${error.message} Os valores de demonstração continuam visíveis.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const periodKey = `${selectedMonth.getUTCFullYear()}-${String(selectedMonth.getUTCMonth() + 1).padStart(2, '0')}`;
  const monthlyTransactions = useMemo(() => (data.transactions || [])
    .filter((transaction) => dateKey(transaction.date || transaction.createdAt) === periodKey)
    .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt)), [data.transactions, periodKey]);
  const filteredTransactions = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');
    return monthlyTransactions.filter((transaction) =>
      `${descriptionOf(transaction)} ${categoryFor(transaction)} ${accountOf(transaction)}`.toLocaleLowerCase('pt-BR').includes(normalizedQuery));
  }, [monthlyTransactions, query]);
  const accounts = data.accounts || [];
  const balance = accounts.reduce((sum, account) => sum + (isCreditAccount(account) ? 0 : Number(account.balance ?? account.availableBalance ?? 0)), 0);
  const income = monthlyTransactions.reduce((sum, transaction) => sum + Math.max(amountOf(transaction), 0), 0);
  const expenses = monthlyTransactions.reduce((sum, transaction) => sum + Math.max(-amountOf(transaction), 0), 0);
  const biggestFlow = Math.max(income, expenses);
  const categories = useMemo(() => {
    const grouped = new Map();
    monthlyTransactions.forEach((transaction) => {
      const amount = amountOf(transaction);
      if (amount < 0) grouped.set(categoryFor(transaction), (grouped.get(categoryFor(transaction)) || 0) - amount);
    });
    return [...grouped].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [monthlyTransactions]);
  const maxCategory = Math.max(0, ...categories.map(([, amount]) => amount));

  function shiftMonth(delta) {
    setSelectedMonth((month) => new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + delta, 15)));
  }

  function showConnectionHelp() {
    setNotice('Conecte primeiro suas contas no MeuPluggy. Configure as credenciais locais conforme o README para exibir seus dados.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="app-shell" id="inicio">
      <aside className="sidebar">
        <a className="brand" href="#inicio" aria-label="Fio, início">
          <span className="brand-mark"><Icon name="flow" size={23} /></span>
          <span className="brand-word">fio<span>.</span></span>
        </a>
        <div className="workspace-label">ESPAÇO PESSOAL</div>
        <nav className="primary-nav" aria-label="Navegação principal">
          {navigation.map((item, index) => <a key={item.href} className={`nav-item ${index === 0 ? 'active' : ''}`} href={item.href} aria-current={index === 0 ? 'page' : undefined}><Icon name={item.icon} /><span>{item.label}</span></a>)}
          <a className="nav-item" href="/settings"><Icon name="settings" /><span>Configurações</span></a>
        </nav>
        <div className="sidebar-bottom">
          <span className="avatar">F</span><div><strong>Meu espaço</strong><small>Finanças pessoais</small></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <a className="mobile-brand" href="#inicio" aria-label="Fio, início"><span className="brand-mark"><Icon name="flow" size={21} /></span><span className="brand-word">fio<span>.</span></span></a>
          <div className="breadcrumb">Meu espaço <span>/</span> <strong>Visão geral</strong></div>
          <div className="top-actions"><span className={`sync-state ${source === 'pluggy' ? 'is-connected' : ''}`}><i className="status-dot" /><span>{source === 'pluggy' ? 'Conectado ao MeuPluggy' : 'Modo demonstração'}</span></span><a className="top-action-link" href="/settings" aria-label="Configurações"><Icon name="settings" size={16} /></a><button className="top-action-link" type="button" aria-label="Sair" onClick={async () => { await fetch('/api/auth/sign-out', { method: 'POST', credentials: 'same-origin' }); window.location.assign('/login'); }}><Icon name="logout" size={16} /></button><span className="avatar avatar-small" aria-hidden="true">F</span></div>
        </header>

        {notice && <div className={`notice ${source === 'pluggy' ? 'notice-error' : ''}`} role="status"><span className="notice-dot" /><p>{notice}</p>{source === 'demo' && <button className="notice-close" onClick={() => setNotice('')} aria-label="Fechar aviso"><Icon name="close" size={16} /></button>}</div>}

        <section className="page-heading" aria-labelledby="page-title">
          <div><h1 id="page-title">Visão geral</h1><p className="subtitle">Seu dinheiro, com tudo no lugar.</p></div>
          <div className="period-control" aria-label="Período exibido">
            <button className="period-arrow" onClick={() => shiftMonth(-1)} aria-label="Mês anterior"><Icon name="chevronLeft" size={17} /></button>
            <span id="month-label" aria-live="polite">{smallScreen ? formatSmallPeriod(selectedMonth) : formatPeriod(selectedMonth)}</span>
            <button className="period-arrow" onClick={() => shiftMonth(1)} aria-label="Próximo mês"><Icon name="chevronRight" size={17} /></button>
            <button className="refresh-button" onClick={() => loadData(true)} disabled={loading} aria-label="Atualizar dados" aria-busy={loading}><Icon name="refresh" size={16} /><span>{loading ? 'Atualizando' : 'Atualizar'}</span></button>
          </div>
        </section>

        {source === 'demo' && <div className="demo-strip"><span className="demo-mark">D</span><span><strong>Demonstração</strong><span>Valores fictícios para explorar o Fio.</span></span><button onClick={showConnectionHelp}>Como conectar <Icon name="external" size={14} /></button></div>}

        <SpotlightCard className="overview" role="region" aria-label="Resumo financeiro do mês" spotlightColor="#D9FF72" intensity={0.12} borderGlow={0.16} proximity={32} flare={false} style={{ '--spotlight-card-surface': '#131A23', '--spotlight-card-border': '#D9FF7218', '--spotlight-card-shadow': 'none' }}>
          <div className="balance-block"><span className="section-label">SALDO EM CONTAS</span><strong className="balance-amount">{money.format(balance)}</strong><span className="balance-caption">saldo disponível; faturas de cartão ficam separadas</span></div>
          <div className="flow-summary">
            <div className="flow-metric"><span className="metric-label"><i className="metric-dot income-dot" />Entradas</span><strong className="income-text">{money.format(income)}</strong><small>neste mês</small></div>
            <div className="flow-metric"><span className="metric-label"><i className="metric-dot expense-dot" />Saídas</span><strong className="expense-text">{money.format(expenses)}</strong><small>neste mês</small></div>
          </div>
        </SpotlightCard>

        <SpotlightCard className="flow-panel" role="region" aria-labelledby="flow-title" spotlightColor="#D9FF72" intensity={0.1} borderGlow={0.12} proximity={32} flare={false} style={{ '--spotlight-card-surface': '#111720', '--spotlight-card-border': '#D9FF7214', '--spotlight-card-shadow': 'none' }}>
          <div className="section-heading"><div><h2 id="flow-title">Fluxo do mês</h2><p>Entradas e saídas no período selecionado</p></div><span className="flow-key"><i className="metric-dot income-dot" /> Entradas <i className="metric-dot expense-dot" /> Saídas</span></div>
          {biggestFlow > 0 ? <div className="flow-chart" role="img" aria-label={`Entradas: ${money.format(income)}. Saídas: ${money.format(expenses)}.`}>
            <div className="bar-row"><span>Entradas</span><div className="bar-track"><div className="bar-fill income-fill" style={{ transform: `scaleX(${income ? income / biggestFlow : 0})` }} /></div><strong>{money.format(income)}</strong></div>
            <div className="bar-row"><span>Saídas</span><div className="bar-track"><div className="bar-fill expense-fill" style={{ transform: `scaleX(${expenses ? expenses / biggestFlow : 0})` }} /></div><strong>{money.format(expenses)}</strong></div>
          </div> : <p className="flow-empty">Sem movimentações neste período.</p>}
        </SpotlightCard>

        <section className="work-grid">
          <SpotlightCard className="ledger-section" role="article" id="transacoes" aria-labelledby="transactions-title" spotlightColor="#D9FF72" intensity={0.08} borderGlow={0.1} proximity={28} flare={false} style={{ '--spotlight-card-surface': '#111720', '--spotlight-card-border': '#D9FF7212', '--spotlight-card-shadow': 'none' }}>
            <div className="section-heading ledger-heading"><div><h2 id="transactions-title">Transações</h2><p>Movimentações recentes das suas contas</p></div><label className="search-box"><Icon name="search" size={15} /><span className="sr-only">Buscar transação</span><input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder="Buscar" /></label></div>
            <div className="table-wrap"><table><thead><tr><th scope="col">DESCRIÇÃO</th><th scope="col">CATEGORIA</th><th scope="col">CONTA</th><th scope="col">DATA</th><th scope="col" className="right">VALOR</th></tr></thead><tbody>
              {filteredTransactions.length ? filteredTransactions.map((transaction, index) => {
                const amount = amountOf(transaction);
                return <tr key={`${transaction.id || descriptionOf(transaction)}-${index}`}><td><span className="transaction-name"><i className={`transaction-mark ${amount >= 0 ? 'transaction-in' : ''}`}><Icon name={amount >= 0 ? 'up' : 'down'} size={14} /></i><span className="transaction-copy"><strong>{descriptionOf(transaction)}</strong><small className="mobile-date">{formatDate(transaction.date || transaction.createdAt)}</small></span></span></td><td className="category-name">{categoryFor(transaction)}</td><td className="account-cell">{accountOf(transaction)}</td><td className="date-cell">{formatDate(transaction.date || transaction.createdAt)}</td><td className={`right amount-cell ${amount >= 0 ? 'inflow' : 'outflow'}`}>{amount >= 0 ? '+' : '−'} {money.format(Math.abs(amount))}</td></tr>;
              }) : <tr><td colSpan="5" className="empty-state">{monthlyTransactions.length ? 'Nenhuma transação corresponde à busca.' : 'Nenhuma transação encontrada neste período.'}</td></tr>}
            </tbody></table></div>
            <div className="table-footer"><span>{filteredTransactions.length} {filteredTransactions.length === 1 ? 'transação' : 'transações'}</span>{query && <button className="text-button" onClick={() => setQuery('')}>Limpar busca</button>}</div>
          </SpotlightCard>

          <SpotlightCard className="context-column" role="complementary" aria-label="Contas e categorias" spotlightColor="#D9FF72" intensity={0.08} borderGlow={0.1} proximity={28} flare={false} style={{ '--spotlight-card-surface': '#111720', '--spotlight-card-border': '#D9FF7212', '--spotlight-card-shadow': 'none' }}>
            <section className="context-section" id="contas" aria-labelledby="accounts-title"><div className="section-heading"><div><h2 id="accounts-title">Contas e cartões</h2><p>Saldos disponíveis e faturas abertas</p></div><button className="icon-action" onClick={showConnectionHelp} aria-label="Como conectar uma conta"><Icon name="plus" size={17} /></button></div>
              <div className="accounts-list">{accounts.length ? accounts.slice(0, 5).map((account, index) => {
                const name = account.name || account.institution?.name || account.institutionName || 'Conta';
                const logo = bankLogo(name);
                const credit = isCreditAccount(account);
                const amount = Number(account.balance ?? account.availableBalance ?? 0);
                return <div className="account-row" key={`${name}-${index}`}>
                  <span className={`bank-logo ${logo ? '' : 'bank-logo-unknown'}`}>{logo ? <img src={logo.src} alt={logo.label} width="36" height="36" /> : <Icon name="wallet" size={19} />}</span>
                  <span className="account-meta"><strong>{name}</strong><small>{accountDescription(account)}</small></span>
                  <strong className={`account-value ${credit && amount > 0 ? 'credit-liability' : ''}`}>{credit && amount > 0 ? `− ${money.format(amount)}` : money.format(amount)}</strong>
                </div>;
              }) : <p className="empty-state">Conecte uma conta para ver os saldos.</p>}</div>
            </section>
            <section className="context-section categories-section" id="planejamento" aria-labelledby="categories-title"><div className="section-heading"><div><h2 id="categories-title">Gastos por categoria</h2><p>Onde você mais gastou</p></div></div>
              <div className="category-list">{categories.length ? categories.map(([name, amount]) => <div className="category-row" key={name}><span>{name}</span><strong>{money.format(amount)}</strong><div className="category-track"><div className="category-fill" style={{ width: `${amount / maxCategory * 100}%` }} /></div></div>) : <p className="empty-state">As categorias aparecem quando houver despesas no período.</p>}</div>
            </section>
          </SpotlightCard>
        </section>

        <footer className="app-footer"><span>Os dados financeiros não são salvos neste app.</span><button className="footer-link" onClick={showConnectionHelp}>Sobre a conexão MeuPluggy <Icon name="external" size={13} /></button></footer>
      </main>

      <nav className="mobile-nav" aria-label="Navegação móvel">{navigation.map((item, index) => <a key={item.href} className={index === 0 ? 'active' : ''} href={item.href} aria-current={index === 0 ? 'page' : undefined}><Icon name={item.icon} size={18} /><span>{item.short}</span></a>)}</nav>
    </div>
  );
}
