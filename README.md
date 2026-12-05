# Fio — Organizador Financeiro

Aplicativo local e de código aberto para organizar finanças pessoais. A primeira integração é com o conector **MeuPluggy**, destinado ao uso pessoal gratuito.

## Escopo inicial

- Visão mensal de saldos, entradas e saídas.
- Lista de transações com busca e categorias básicas.
- Importação de contas e transações do MeuPluggy pelo servidor.
- Modo demonstrativo com dados fictícios quando a integração ainda não está configurada.
- Login Better Auth de dono único; o cadastro inicial fecha depois da primeira conta.
- Credenciais Pluggy guardadas no PostgreSQL com criptografia AES-256-GCM.

Este projeto é para uso pessoal. O MeuPluggy permite até cinco conexões pessoais e não permite uso comercial. Um produto oferecido a outras pessoas precisa seguir o plano empresarial da Pluggy.

## Requisitos

- Node.js 20.9 ou mais recente (Node 22 recomendado).
- Conta MeuPluggy e uma aplicação Pluggy configurada com o conector MeuPluggy.
- Docker para executar pelo container.

## Executar localmente

1. Copie `.env.example` para `.env` e configure `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` e `APP_ENCRYPTION_KEY`.
2. Execute `npm ci`, `npm run db:generate` e `npm run dev`; a migração inicial é aplicada ao iniciar.
3. Abra `http://localhost:3000/setup` e crie a conta proprietária; depois entre em `/login`.

Em produção, configure o endereço HTTPS exato em `BETTER_AUTH_URL`, uma chave longa e aleatória em `BETTER_AUTH_SECRET`, uma chave aleatória base64 de 32 bytes em `APP_ENCRYPTION_KEY` e a URL interna do PostgreSQL em `DATABASE_URL`. Use HTTPS antes de criar a conta ou salvar credenciais bancárias. `/api/health` é público e retorna somente o estado do processo. Não há SMTP: verificação de e-mail e recuperação de senha não estão habilitadas.

As credenciais Pluggy são informadas depois do login em Configurações e criptografadas antes de serem gravadas no PostgreSQL. A chave `APP_ENCRYPTION_KEY` precisa ser preservada: sem ela, essas credenciais não podem ser descriptografadas. Saldos e transações são consultados na Pluggy e não são persistidos.

## Container / Coolify

O `Dockerfile` constrói o app Next.js em modo standalone, aplica as migrações no boot e escuta em `0.0.0.0:3000`. No Coolify, use o Dockerfile do repositório, configure a porta interna `3000` e o health check `GET /api/health`. O PostgreSQL deve permanecer privado e estar na rede interna do app. O container usa Node 22 e executa como usuário sem privilégios.

Para validar a imagem localmente, configure as quatro variáveis do servidor e execute `docker build -t fio-local .` e `docker run --rm -p 3000:3000 --env-file .env fio-local`.

## Como configurar o MeuPluggy

1. Conecte as contas em Meu Pluggy.
2. No Dashboard da Pluggy, conecte o conector MeuPluggy à aplicação demo.
3. Copie os `itemId`s e as credenciais da aplicação MeuPluggy para Configurações dentro do Fio.

O acesso às contas via MeuPluggy sincroniza diariamente. A autorização da aplicação expira após um ano e precisa ser renovada no MeuPluggy.

## Limitações do protótipo

- O banco guarda usuário, sessões e credenciais Pluggy cifradas; saldos e transações são consultados na Pluggy.
- Categorias são inferidas por regras simples e ainda não são editáveis.
- O modo demonstrativo usa dados fictícios.
- O MVP é de uso individual, com apenas uma conta proprietária; não oferece SMTP, recuperação de senha, sincronização própria nem exportação. Para uso público/por terceiros com MeuPluggy, confirme o plano permitido pela Pluggy.
- A consulta atual lê até 100 transações por conta em uma única página da API; não há histórico/paginação completa.

## Identidade visual

- Tipografias Space Grotesk e IBM Plex Mono são servidas localmente em `public/fonts/`; os arquivos de licença SIL Open Font License estão na mesma pasta.

## Referências

- [Uso pessoal com MeuPluggy](https://v2.docs.pluggy.ai/pt/docs/guides/meu-pluggy-personal-use)
- [Guia da API MeuPluggy](https://meu.pluggy.ai/api-guide)
