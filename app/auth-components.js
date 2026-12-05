'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import ShapeWaves from './shape-waves';
import SpotlightCard from './SpotlightCard';

async function readJson(response) {
  try { return await response.json(); } catch { return {}; }
}

function setupRequired(payload) {
  if (typeof payload?.needsSetup === 'boolean') return payload.needsSetup;
  if (typeof payload?.setupRequired === 'boolean') return payload.setupRequired;
  if (typeof payload?.ownerNeeded === 'boolean') return payload.ownerNeeded;
  if (typeof payload?.needsOwner === 'boolean') return payload.needsOwner;
  if (typeof payload?.ownerExists === 'boolean') return !payload.ownerExists;
  return null;
}

function errorMessage(payload, fallback) {
  return payload?.message || payload?.error?.message || payload?.error || fallback;
}

export function FioMark({ compact = false }) {
  return <a className={`brand auth-brand ${compact ? 'auth-brand-compact' : ''}`} href="/" aria-label="Fio, página inicial">
    <span className="brand-mark"><svg className="icon" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 16.8c2.7-6 4.5-9.2 6.4-9.2 1.8 0 1.8 8.8 3.6 8.8 1.3 0 2.4-2.2 4.9-7.2" /><circle cx="19.1" cy="8.3" r="1" /></svg></span>
    <span className="brand-word">fio<span>.</span></span>
  </a>;
}

export function AuthFrame({ title, description, children, mode = 'login' }) {
  return <main className={`auth-page auth-page-${mode}`}>
    <ShapeWaves />
    <div className="auth-layout">
      <section className="auth-story" aria-label="Fio">
        <FioMark />
        <div className="auth-story-copy">
          <span className="auth-story-rule" aria-hidden="true" />
          <h1>Seu dinheiro, com tudo no lugar.</h1>
          <p>Um espaço pessoal para acompanhar saldos e conferir o movimento das suas contas.</p>
        </div>
        <span className="auth-story-foot">LIVRO FINANCEIRO PESSOAL</span>
      </section>
      <SpotlightCard className="auth-panel" role="region" aria-labelledby="auth-title" spotlightColor="#D9FF72" intensity={0.16} borderGlow={0.2} proximity={32} flare={false} style={{ '--spotlight-card-surface': 'transparent', '--spotlight-card-border': '#D9FF7240', '--spotlight-card-shadow': 'none', backdropFilter: 'blur(var(--auth-glass-blur, 22px)) saturate(125%)', WebkitBackdropFilter: 'blur(var(--auth-glass-blur, 22px)) saturate(125%)', background: 'linear-gradient(145deg, #1A222CEB, #10161FE6 72%)' }}>
        <div className="auth-panel-brand"><FioMark compact /></div>
        <div className="auth-panel-heading">
          <h2 id="auth-title">{title}</h2>
          <p>{description}</p>
        </div>
        {children}
        <p className="auth-footnote">Suas credenciais protegem o acesso a este espaço pessoal.</p>
      </SpotlightCard>
    </div>
    <span className="auth-corner-note" aria-hidden="true">FIO / PRIVADO</span>
  </main>;
}

export function AuthGuard({ children }) {
  const router = useRouter();
  const [state, setState] = useState({ loading: true, error: '' });

  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const [setupResponse, sessionResponse] = await Promise.all([
          fetch('/api/setup/status', { cache: 'no-store' }),
          fetch('/api/auth/get-session', { cache: 'no-store', credentials: 'same-origin' }),
        ]);
        const [setup, session] = await Promise.all([readJson(setupResponse), readJson(sessionResponse)]);
        if (!active) return;
        if (!setupResponse.ok) throw new Error(errorMessage(setup, 'Não foi possível verificar o acesso.'));
        if (setupRequired(setup) === true) return router.replace('/setup');
        if (sessionResponse.ok && (session?.user || session?.session)) return setState({ loading: false, error: '' });
        router.replace('/login');
      } catch (error) {
        if (active) setState({ loading: false, error: error.message || 'Falha ao verificar o acesso.' });
      }
    }
    check();
    return () => { active = false; };
  }, [router]);

  if (state.loading) return <main className="auth-loading"><ShapeWaves /><FioMark /><p>Verificando seu acesso…</p></main>;
  if (state.error) return <main className="auth-loading"><ShapeWaves /><FioMark /><p role="alert">{state.error}</p><button className="auth-secondary" onClick={() => window.location.reload()}>Tentar novamente</button></main>;
  return children;
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/setup/status', { cache: 'no-store' }).then(readJson).then((data) => {
      if (active && setupRequired(data) === true) router.replace('/setup');
    }).catch(() => {});
    return () => { active = false; };
  }, [router]);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth/sign-in/email', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const payload = await readJson(response);
      if (!response.ok || payload?.error) throw new Error(errorMessage(payload, 'E-mail ou senha incorretos.'));
      router.replace('/'); router.refresh();
    } catch (caught) { setError(caught.message || 'Não foi possível entrar.'); }
    finally { setBusy(false); }
  }

  return <AuthFrame title="Entrar no Fio" description="Acesse seu espaço financeiro pessoal.">
    <form className="auth-form" onSubmit={submit}>
      <label className="auth-field"><span>E-mail</span><input type="email" name="email" autoComplete="username" autoCapitalize="none" spellCheck="false" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label className="auth-field"><span>Senha</span><input type="password" name="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}<span aria-hidden="true">↗</span></button>
    </form>
  </AuthFrame>;
}

export function SetupForm() {
  const router = useRouter();
  const [status, setStatus] = useState('checking');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/setup/status', { cache: 'no-store' }).then(async (response) => {
      const data = await readJson(response);
      if (!response.ok) throw new Error(errorMessage(data, 'Não foi possível verificar a configuração.'));
      const required = setupRequired(data);
      if (required === null) throw new Error('Resposta de configuração não reconhecida.');
      if (active) setStatus(required ? 'needed' : 'complete');
    }).catch((caught) => { if (active) { setError(caught.message); setStatus('error'); } });
    return () => { active = false; };
  }, []);

  useEffect(() => { if (status === 'complete') router.replace('/login'); }, [status, router]);

  async function submit(event) {
    event.preventDefault(); setError('');
    if (password !== confirmation) return setError('As senhas não coincidem.');
    setBusy(true);
    try {
      const response = await fetch('/api/auth/sign-up/email', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const payload = await readJson(response);
      if (!response.ok || payload?.error) throw new Error(errorMessage(payload, 'Não foi possível criar o acesso.'));
      router.replace('/'); router.refresh();
    } catch (caught) { setError(caught.message || 'Não foi possível configurar o primeiro acesso.'); }
    finally { setBusy(false); }
  }

  if (status === 'checking') return <main className="auth-loading"><ShapeWaves /><FioMark /><p>Preparando seu espaço…</p></main>;
  if (status === 'error') return <AuthFrame title="Configurar acesso" description="O estado inicial do Fio não pôde ser confirmado." mode="setup"><p className="auth-error" role="alert">{error}</p><button className="auth-secondary" onClick={() => window.location.reload()}>Tentar novamente</button></AuthFrame>;
  return <AuthFrame title="Configure seu acesso" description="Crie a conta que protegerá este espaço pessoal." mode="setup">
    <form className="auth-form" onSubmit={submit}>
      <label className="auth-field"><span>Seu nome</span><input name="name" autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label className="auth-field"><span>E-mail</span><input type="email" name="email" autoComplete="email" autoCapitalize="none" spellCheck="false" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <label className="auth-field"><span>Senha <small>mínimo de 12 caracteres</small></span><input type="password" name="new-password" autoComplete="new-password" minLength={12} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
      <label className="auth-field"><span>Confirmar senha</span><input type="password" name="confirm-password" autoComplete="new-password" minLength={12} maxLength={128} required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Configurando…' : 'Criar meu acesso'}<span aria-hidden="true">↗</span></button>
    </form>
  </AuthFrame>;
}

export function SettingsClient() {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [itemIds, setItemIds] = useState('');
  const [busy, setBusy] = useState(false);
  const [testBusy, setTestBusy] = useState(false);
  const [diagnostic, setDiagnostic] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/settings/pluggy', { cache: 'no-store', credentials: 'same-origin' }).then(async (response) => {
      const data = await readJson(response);
      if (!response.ok) throw new Error(errorMessage(data, 'Não foi possível carregar as configurações.'));
      if (active) {
        setConfigured(Boolean(data.configured ?? data.isConfigured));
        setClientId(typeof data.clientId === 'string' ? data.clientId : '');
        setItemIds(typeof data.itemIds === 'string' ? data.itemIds : '');
      }
    }).catch((caught) => { if (active) setError(caught.message || 'Falha ao carregar as configurações.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function save(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/settings/pluggy', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ clientId: clientId.trim(), clientSecret, itemIds }),
      });
      const data = await readJson(response);
      if (!response.ok) throw new Error(errorMessage(data, 'Não foi possível salvar a integração.'));
      setConfigured(Boolean(data.configured ?? data.isConfigured ?? true));
      setClientSecret(''); setNotice('Credenciais atualizadas.');
    } catch (caught) { setError(caught.message || 'Não foi possível salvar as credenciais.'); }
    finally { setBusy(false); }
  }

  async function testConnection() {
    setTestBusy(true); setError(''); setNotice(''); setDiagnostic(null);
    try {
      const response = await fetch('/api/settings/pluggy/test', {
        method: 'POST', credentials: 'same-origin', cache: 'no-store',
      });
      const data = await readJson(response);
      if (!response.ok) throw new Error(errorMessage(data, 'Não foi possível testar a conexão.'));
      setDiagnostic(data);
    } catch (caught) { setError(caught.message || 'Não foi possível testar a conexão.'); }
    finally { setTestBusy(false); }
  }

  function diagnosticMessage(item) {
    if (item.itemRequestFailed) return 'Falha de rede ao consultar esta conexão.';
    if (!item.itemFound) return item.itemHttpStatus === 404
      ? 'ID não encontrado ou não acessível com estas credenciais.'
      : `Pluggy não confirmou a conexão (HTTP ${item.itemHttpStatus ?? '—'}).`;
    if (item.accountRequestFailed) return 'Falha de rede ao buscar as contas.';
    if (item.accountHttpStatus !== 200) return `Não foi possível listar as contas (HTTP ${item.accountHttpStatus ?? '—'}).`;
    if (item.consentExpired) return `Autorização expirada${item.consentExpiresAt ? ` em ${new Date(item.consentExpiresAt).toLocaleDateString('pt-BR')}` : ''}.`;
    return item.accountsCount === 0 ? 'Conexão encontrada, mas retornou zero contas.' : `${item.accountsCount} conta${item.accountsCount === 1 ? '' : 's'} encontrada${item.accountsCount === 1 ? '' : 's'}.`;
  }

  return <main className="settings-page">
    <header className="settings-topbar"><FioMark compact /><a href="/">Voltar à visão geral</a></header>
    <div className="settings-content">
      <div className="settings-heading"><span className="section-label">ESPAÇO PESSOAL</span><h1>Configurações</h1><p>Gerencie o acesso e a conexão das suas contas.</p></div>
      <SpotlightCard className="settings-section" role="region" aria-labelledby="pluggy-title" spotlightColor="#D9FF72" intensity={0.12} borderGlow={0.18} proximity={32} flare={false} style={{ '--spotlight-card-surface': '#111720', '--spotlight-card-border': '#D9FF721A', '--spotlight-card-shadow': 'none' }}>
        <div className="settings-section-head"><div><h2 id="pluggy-title">Conexão MeuPluggy</h2><p>Use suas credenciais e os IDs de conexão do MeuPluggy para carregar os dados das contas.</p></div><span className={`settings-status ${configured ? 'is-ready' : ''}`}><i />{configured ? 'Configurado' : 'Não configurado'}</span></div>
        {loading ? <p className="settings-message">Carregando conexão…</p> : <form className="settings-form" onSubmit={save}>
          <label className="auth-field"><span>Client ID</span><input name="pluggy-client-id" autoComplete="off" spellCheck="false" required value={clientId} onChange={(event) => setClientId(event.target.value)} /></label>
          <label className="auth-field"><span>Client Secret</span><input name="pluggy-client-secret" type="password" autoComplete="new-password" required={!configured} value={clientSecret} onChange={(event) => setClientSecret(event.target.value)} placeholder={configured ? 'Deixe vazio para manter o atual' : ''} /></label>
          <label className="auth-field"><span>IDs de conexão <small>até cinco, separados por vírgula</small></span><input name="pluggy-item-ids" autoComplete="off" spellCheck="false" required value={itemIds} onChange={(event) => setItemIds(event.target.value)} placeholder="Ex.: id-da-conexao" /></label>
          <p className="settings-help">O segredo fica criptografado no servidor e nunca é exibido. Para atualizar os IDs de conexão, deixe o Client Secret vazio; ele será mantido. Informe um novo segredo apenas se quiser substituí-lo.</p>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {notice && <p className="settings-success" role="status">{notice}</p>}
          <button className="auth-secondary settings-test" type="button" onClick={testConnection} disabled={testBusy || busy || !configured}>{testBusy ? 'Testando conexão…' : 'Testar conexão Pluggy'}</button>
          <p className="settings-help">O teste usa as credenciais e IDs já salvos. Salve alterações antes de testar.</p>
          {diagnostic && <section className="settings-diagnostic" aria-live="polite" aria-label="Resultado do teste Pluggy">
            <p className="settings-diagnostic-title">{diagnostic.error === 'pluggy_auth_failed' ? 'A Pluggy não autenticou as credenciais ou não respondeu.' : diagnostic.authenticated ? 'Teste concluído' : 'Não há configuração Pluggy salva.'}</p>
            {diagnostic.items?.length > 0 && <ol>{diagnostic.items.map((item) => <li key={item.number}>
              <strong>Conexão {item.number}:</strong> {diagnosticMessage(item)}
              {item.connector && <span> Instituição: {item.connector}.</span>}
              {item.connectionStatus && <span> Status: {item.connectionStatus}.</span>}
              {item.consentExpiresAt && !item.consentExpired && <span> Autorização válida até {new Date(item.consentExpiresAt).toLocaleDateString('pt-BR')}.</span>}
              {typeof item.transactionsCount === 'number' && <span> {item.transactionsFailed > 0
                ? `Falha ao buscar transações em ${item.transactionsFailed} conta${item.transactionsFailed === 1 ? '' : 's'}${Object.keys(item.transactionFailureStatuses || {}).length ? ` (HTTP ${Object.keys(item.transactionFailureStatuses).join(', ')}).` : '.'}`
                : `${item.transactionsCount} transações consultadas.`}</span>}
            </li>)}</ol>}
            <p className="settings-help">O teste mostra estados e quantidades de contas e transações; não exibe saldos, descrições nem credenciais.</p>
          </section>}
          <button className="auth-submit settings-submit" type="submit" disabled={busy || !itemIds.trim() || (!configured && (!clientId.trim() || !clientSecret))}>{busy ? 'Salvando…' : 'Salvar credenciais'}<span aria-hidden="true">↗</span></button>
        </form>}
      </SpotlightCard>
    </div>
  </main>;
}
