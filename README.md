# Fio — Organizador Financeiro

Aplicativo local e de código aberto para organizar finanças pessoais. A primeira integração é com o conector **MeuPluggy**, destinado ao uso pessoal gratuito.

## Escopo inicial

- Visão mensal de saldos, entradas e saídas.
- Lista de transações com busca e categorias básicas.
- Importação de contas e transações do MeuPluggy pelo servidor local.
- Modo demonstrativo com dados fictícios quando a integração ainda não está configurada.

Este projeto é para uso pessoal. O MeuPluggy permite até cinco conexões pessoais e não permite uso comercial. Um produto oferecido a outras pessoas precisa seguir o plano empresarial da Pluggy.

## Requisitos

- Node.js 20.9 ou mais recente (Node 22 recomendado).
- Conta MeuPluggy e uma aplicação Pluggy configurada com o conector MeuPluggy.
- Docker para executar pelo container.

## Executar localmente

1. Copie `.env.example` para `.env`.
2. Opcionalmente preencha `PLUGGY_CLIENT_ID`, `PLUGGY_CLIENT_SECRET` e `PLUGGY_ITEM_IDS`. Sem essas variáveis o app usa dados demonstrativos.
3. Execute `npm ci`, `npm run dev` e abra `http://localhost:3000`.

Em produção, configure `APP_AUTH_USERNAME` e `APP_AUTH_PASSWORD` com valores próprios e fortes. O app retorna erro de configuração em produção se essas variáveis estiverem vazias. A autenticação HTTP Basic protege páginas e APIs; `/api/health` é público e retorna somente o estado do processo. Use HTTPS no proxy reverso do Coolify, restrinja o acesso ao serviço e não publique a porta HTTP diretamente na internet. Não reutilize a senha da Pluggy como senha da instância.

O `PLUGGY_CLIENT_SECRET` é lido apenas pelo servidor e nunca deve ser incluído no navegador ou no repositório. No Coolify, informe as variáveis como segredos de runtime. O app não persiste saldos nem transações em disco; chamadas autenticadas vão à API da Pluggy.

## Container / Coolify

O `Dockerfile` constrói o app Next.js em modo standalone e escuta em `0.0.0.0:3000`. No Coolify, use o Dockerfile do repositório, configure a porta interna `3000` e o health check HTTP `GET /api/health`. Configure as variáveis de autenticação e, se aplicável, as três variáveis Pluggy. O container usa Node 22 e executa como usuário sem privilégios.

Para validar a imagem localmente: `docker build -t fio-local .` e `docker run --rm -p 3000:3000 --env APP_AUTH_USERNAME=... --env APP_AUTH_PASSWORD=... fio-local`. Essas instruções preparam a implantação, mas não publicam nem alteram servidor remoto.

## Como configurar o MeuPluggy

1. Conecte as contas em Meu Pluggy.
2. No Dashboard da Pluggy, conecte o conector MeuPluggy à aplicação demo.
3. Copie o `itemId` de cada conexão e as credenciais da aplicação para o `.env`.

O acesso às contas via MeuPluggy sincroniza diariamente. A autorização da aplicação expira após um ano e precisa ser renovada no MeuPluggy.

## Limitações do protótipo

- Sem banco de dados local ainda; os dados são consultados na Pluggy durante a sessão.
- Categorias são inferidas por regras simples e ainda não são editáveis.
- O modo demonstrativo usa dados fictícios.
- O MVP é de uso individual e não implementa contas multiusuário, sincronização própria nem exportação. Para executá-lo em um servidor acessível pela internet, mantenha HTTPS e Basic Auth habilitados.
- A consulta atual lê até 100 transações por conta em uma única página da API; não há histórico/paginação completa.

## Identidade visual

- Tipografias Space Grotesk e IBM Plex Mono são servidas localmente em `public/fonts/`; os arquivos de licença SIL Open Font License estão na mesma pasta.

## Referências

- [Uso pessoal com MeuPluggy](https://v2.docs.pluggy.ai/pt/docs/guides/meu-pluggy-personal-use)
- [Guia da API MeuPluggy](https://meu.pluggy.ai/api-guide)
