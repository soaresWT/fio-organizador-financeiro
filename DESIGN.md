---
name: Fio — Finanças pessoais
description: Livro-caixa noturno para entender o saldo e conferir o movimento do mês.
colors:
  signal-lime: "#D9FF72"
  lime-ink: "#10150C"
  canvas-night: "#090C10"
  surface: "#111720"
  surface-rail: "#0D1117"
  surface-summary: "#131A23"
  ink: "#F0F2E9"
  muted: "#A7B0BC"
  quiet: "#8D98A6"
  line: "#28313C"
  line-strong: "#3A4654"
  income: "#B3E995"
  income-surface: "#1B2B20"
  outflow: "#FF9482"
  outflow-surface: "#321F20"
  demo-amber: "#E6B96C"
  notice-surface: "#262116"
  notice-border: "#514126"
  notice-ink: "#F1D69D"
typography:
  display:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "46px"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-1.7px"
  headline:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-1.15px"
  body:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "14px"
    fontWeight: 400
  label:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "12px"
    fontWeight: 400
    fontFeature: "tabular-nums"
rounded:
  control: "8px"
  navigation: "8px"
  brand-mark: "9px"
  panel: "13px"
  balance-summary: "15px"
spacing:
  tight: "4px"
  compact: "8px"
  standard: "12px"
  section: "16px"
  spacious: "24px"
components:
  button-control:
    backgroundColor: "#151B24"
    textColor: "#CBD2DC"
    rounded: "{rounded.control}"
    height: "31px"
    padding: "0 10px"
  input-search:
    backgroundColor: "#0D1219"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "34px"
    padding: "0 8px"
  container-panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "21px 20px"
  navigation-active:
    backgroundColor: "{colors.signal-lime}"
    textColor: "{colors.lime-ink}"
    rounded: "{rounded.navigation}"
    padding: "9px 11px"
    typography: "13px Space Grotesk, weight 650"
  balance-summary:
    backgroundColor: "{colors.surface-summary}"
    textColor: "{colors.ink}"
    rounded: "{rounded.balance-summary}"
    padding: "29px 30px"
---

# Design System: Fio

## Overview

**Creative North Star: “Livro-caixa noturno Fio”**

Fio é uma superfície de leitura financeira com voz de produto contemporâneo. Tinta azul-carvão e texto marfim formam o campo de trabalho; um fio-lime assinala ação e entrada, enquanto o coral identifica saída. O saldo é a âncora da página, as métricas dão contexto e o ledger permite verificar cada valor. A estética é deliberadamente escura, sólida e precisa, com espaço para os números respirarem.

Space Grotesk estabelece a voz da interface; IBM Plex Mono mantém mês e valores alinhados. A marca própria é um traço de fluxo com ponto final. Visor Finance, Piere, Vercel, Resend, Linear e Apple são referências de acabamento, não fontes de logotipos, paletas proprietárias ou telas copiadas.

**Key Characteristics:**
- Livro-caixa noturno com tinta carvão e texto marfim.
- Lime vivo para foco e ação; coral para saídas financeiras.
- Saldo em destaque, valores exatos e ledger como prova dos números.
- Tipografia própria hospedada localmente e numerais tabulares.

## Colors

A paleta combina fundo de tinta, superfícies azul-carvão e sinais cromáticos contidos; as cores são normativas no frontmatter.

### Primary
- **Lime de sinal** (`signal-lime`): navegação ativa, foco, links de ação, marca e barras de entrada no comparativo.
- **Tinta do lime** (`lime-ink`): texto e traço sobre o lime, preservando leitura no estado ativo.

### Secondary
- **Coral de saída** (`outflow`): valores negativos e barras de saída; sempre acompanhado por “Saídas” e sinal negativo.
- **Superfície da saída** (`outflow-surface`): apoio tonal localizado para contextos de saída.

### Tertiary
- **Verde de entrada** (`income`): valores de entrada em saldos e lançamentos; sempre acompanhado por “Entradas” e sinal positivo.
- **Superfície de entrada** (`income-surface`): apoio tonal localizado para contextos de entrada.

### Neutral
- **Tinta noturna** (`canvas-night`): fundo geral do produto.
- **Carvão de superfície** (`surface`): painéis, ledger e contexto; trilho de navegação e resumo usam superfícies próprias mais escuras/mais claras dentro da mesma família.
- **Marfim** (`ink`): títulos, descrições prioritárias e valores neutros.
- **Neblina** (`muted`) e **ardósia baixa** (`quiet`): descrições, metadados e texto de menor prioridade.
- **Costura** (`line`) e **costura marcada** (`line-strong`): contornos e divisórias; estruturam a densidade sem sombra de cartão.
- **Âmbar de demonstração** (`demo-amber`): ponto de estado quando a fonte de dados é demo.
- **Âmbar de aviso** (`notice-surface`, `notice-border`, `notice-ink`): aviso explícito de que valores são fictícios e orientação para conectar MeuPluggy.

**The Signal-Only Lime Rule.** Lime aparece como sinal de seleção, ação e entrada; não vira preenchimento decorativo de grandes áreas.

**The Direction Rule.** Entrada e saída continuam identificáveis por texto e sinal, mesmo quando a cor não está disponível.

## Typography

**Display Font:** Space Grotesk (hospedada localmente; fallback sans-serif)
**Body Font:** Space Grotesk (hospedada localmente; fallback sans-serif)
**Label/Mono Font:** IBM Plex Mono (hospedada localmente; fallback monospace)

**Character:** Space Grotesk dá presença limpa e contemporânea a uma leitura cotidiana. IBM Plex Mono organiza mês e valores monetários com ritmo estável e numerais tabulares.

### Hierarchy
- **Display** (500, 46 px, linha 1.08, espaço entre letras −1.7 px): saldo total em telas largas; reduz para 38 px no celular e 34 px em telas de até 360 px.
- **Headline** (600, 30 px, linha 1.25, espaço entre letras −1.15 px): título principal em desktop; reduz para 25 px no celular e 22 px em telas de até 360 px.
- **Title** (550, 16 px): títulos de painéis e seções; no celular usam 15 px.
- **Body** (400, 14 px): texto corrente e navegação no desktop; descrições de apoio variam entre 11 e 13 px segundo sua função.
- **Label** (400, 12 px IBM Plex Mono, algarismos tabulares): mês e valores de fluxo; rótulos de tabela usam caixa alta e espaçamento amplo em Space Grotesk.

**The Exact-Value Rule.** Gráficos podem comparar proporções, mas cada valor financeiro permanece escrito e conferível em algarismos tabulares.

## Layout

Desktop usa trilho lateral fixo de 222 px e conteúdo centralizado até 1600 px. A ordem é marca/estado, página/período, saldo e métricas, comparação do fluxo, ledger e contexto de contas/categorias. O saldo recebe a voz tipográfica mais forte; os painéis de fluxo e ledger são superfície de trabalho, não uma sequência de cartões idênticos. A coluna do ledger é mais larga do que a coluna de contexto.

Até 1100 px, o resumo e as margens se compactam. Até 850 px, o resumo empilha saldo e fluxo, o trilho lateral reduz a 64 px e o ledger ocupa a largura disponível, com contas e categorias lado a lado. Até 600 px, o trilho some, a marca Fio permanece no cabeçalho e uma navegação fixa inferior põe quatro destinos ao alcance do polegar. Saldo e fluxo empilham; as seções de contexto ficam verticais.

No celular, a tabela conserva descrição, data e valor, sem rolagem horizontal; categoria e conta cedem espaço. Abaixo de 360 px, o período e os controles se compactam, o título reduz e o saldo diminui para manter a primeira leitura dentro da largura. A navegação inferior respeita a área segura do dispositivo.

## Elevation & Depth

O sistema é plano na maior parte do tempo. Profundidade vem de superfícies carvão com ligeiras mudanças tonais e linhas de um pixel, não de elevação genérica ou cartões empilhados. A única sombra notável é um brilho estreito no símbolo lime da marca, que funciona como assinatura.

### Shadow Vocabulary
- **Brilho do símbolo Fio** (`0 3px 12px #D9FF7220`): acompanha apenas o quadrado da marca; não se aplica a painéis ou controles.

**The Border-First Rule.** Separe áreas de trabalho com superfície e divisória; não adicione sombras a cada bloco para simular profundidade.

## Shapes

O arredondamento é moderado e funcional. Painéis principais usam cantos suaves (13 px); o resumo de saldo tem um raio ligeiramente maior (15 px), controles e navegação mantêm curvas compactas (8 px) e o símbolo de marca é quadrado arredondado (9 px). Contornos finos definem a tabela e os campos; clipping aparece somente onde barras e superfícies precisam conter o preenchimento. Evite formas arredondadas em excesso que façam a página parecer uma coleção de pílulas.

## Components

### Buttons
- **Shape:** controles compactos de cantos arredondados (8 px), com contorno e fundo escuro.
- **Controls:** setas do período, atualização e ação contextual usam superfície de controle e texto claro; a atualização preserva rótulo no desktop e ícone compacto no celular.
- **Hover / Focus:** hover clareia levemente a superfície e realça o lime; foco de teclado tem contorno lime visível, afastado do alvo.
- **Primary / Ghost:** não há botão primário de envio nesta tela; links de texto usam lime e não ganham preenchimento permanente.

### Cards / Containers
- **Corner Style:** painéis de cantos moderados (13 px); o resumo principal é um pouco mais amplo (15 px).
- **Background:** carvão para ledger/contexto e um tom diferenciado para resumo do saldo.
- **Shadow Strategy:** sem sombra de painel; use costuras e mudanças tonais.
- **Border:** linha escura fina; divisórias internas seguem a mesma família.
- **Internal Padding:** ledger desktop em torno de 20 px, com redução para 11 px no mobile; resumo reduz de 29 × 30 px para 20 × 17 px no mobile.

### Inputs / Fields
- **Style:** busca em carvão mais profundo que a superfície circundante, contorno sutil e cantos de 8 px.
- **Focus:** borda e halo de foco lime. Placeholder é mais discreto que o texto digitado.
- **Behavior:** campo de busca acompanha o título de Transações e reduz largura no celular, mantendo alvo e rótulo acessível.

### Navigation
- **Desktop:** trilho escuro com ícones de traço e rótulos; destino atual recebe preenchimento lime e conteúdo de alto contraste. Hover revela uma superfície tonal sem alterar seleção.
- **Mobile:** marca no topo, estado de conexão e avatar permanecem visíveis; a navegação inferior fixa tem quatro destinos e realça o ativo com lime.

### Balance Summary
O saldo total é a âncora tipográfica, acompanhado da descrição de que soma os saldos das contas conectadas. Entradas e saídas ficam em duas colunas com rótulo, ponto semântico, valor mono e indicação “neste mês”. Em telas estreitas, o saldo fica acima das duas métricas.

### Monthly Flow
Duas barras horizontais de mesma escala com rótulo, cor semântica e valor exato à direita. Lime assinala entrada e coral saída; a trilha neutra mostra a proporção, sem substituir a comparação textual.

### Transaction Ledger
Tabela com descrição, categoria, conta, data e valor no desktop. Linhas se separam por costura fina e respondem ao hover com uma mudança tonal leve. Ícone e sinal reforçam direção, e o valor fica alinhado à direita em mono. No celular, permanecem descrição, data e valor.

### Account and Category Context
Contas mostram instituição, tipo e saldo em linhas compactas; categorias mostram nome, total e barra proporcional lime. Cores de avatar institucional são pequenas pistas auxiliares e não substituem o nome da instituição.

## Do's and Don'ts

### Do:
- **Do** manter saldo, mês e estado de demonstração reconhecíveis na primeira leitura.
- **Do** usar Space Grotesk para interface e IBM Plex Mono para mês e valores tabulares.
- **Do** comunicar entradas e saídas com rótulo e sinal além da cor.
- **Do** manter a marca e o período visíveis no celular, sem rolagem horizontal da tabela.
- **Do** manter os avisos demo explícitos: os valores são sintéticos e a conexão real depende do MeuPluggy configurado.
- **Do** conservar as fontes locais e seus arquivos de licença OFL em `public/fonts/`.

### Don't:
- **Don't** copiar logotipos, telas ou paletas proprietárias das marcas de referência.
- **Don't** trocar a identidade noturna por superfícies claras, vidro ou gradientes; o carvão sólido é a direção aprovada.
- **Don't** usar lime como preenchimento ornamental amplo nem coral para outro estado que não saída financeira.
- **Don't** apresentar valores de demonstração como conectados ou reais; hoje não há conta Pluggy real verificada.
- **Don't** sugerir persistência local dos saldos ou transações: o app informa que não salva esses dados.
- **Don't** esconder valores exatos dentro de gráficos proporcionais nem depender apenas da cor para separar entradas e saídas.
