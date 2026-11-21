## Review: mudanças atuais da UI — 21/11/2026

Registro histórico da revisão independente. A pendência abaixo foi corrigida posteriormente por solicitação do usuário; implementação e validação estão em [Showcase — scroll móvel](showcase-scroll-mobile.md). O veredito original é preservado; este adendo não constitui uma segunda revisão independente.

Verdict: do not approve — abrir o histórico no fim não funciona no layout móvel.

Escopo: diff completo e arquivos novos; sete planos e sete relatórios novos. Revisão independente. Sem alterações de produção, dependências ou operações Git.

### Must fix

**[P2] REVIEW-MOBILE-01 — rolar o contêiner efetivo ao abrir/reabrir uma conversa.**

`src/features/showcase/components/ConversationPanel.tsx:52` altera somente `panel.scrollTop`. A altura limitada existe apenas em `sm:` (`src/features/showcase/pages/ShowcasePage.tsx:27`); abaixo disso, o painel cresce com o histórico e a rolagem pertence ao documento. Alterar seu scroll interno não leva o visitante à mensagem recente.

Reprodução Chrome, build atual, API interceptada: viewport 320 × 1000, 30 mensagens, selecionar outra conversa e retornar. Resultado: `scrollY=0`, painel com `clientHeight=scrollHeight=2466`; última mensagem em `top=2848.94`, `bottom=2918.38`. Asserção `mobileLatest.visible` falha. O visitante precisa percorrer o histórico inteiro para continuar.

Afeta `showcase-mensagens/B8` e a parte de scroll de `showcase-fade-conversas/B1`. Os relatórios correspondentes (`showcase-mensagens.md:14`, `showcase-fade-conversas.md:7`) declaram conclusão usando distância ao fim do painel. Essa distância também é zero quando o painel não tem overflow; não prova visibilidade no celular.

Não corrigido nesta revisão: exige mudança de comportamento (§5 da skill Reviewer). Opções: limitar a altura do chat também no celular, ou alcançar o fim pelo ancestral que efetivamente rola. A segunda preserva o layout móvel atual; ambas precisam manter a leitura antiga durante atualizações e respeitar movimento reduzido. Corrigir também a evidência de conclusão dos dois IDs.

### Behavior map (verified)

IDs qualificados pelo nome do plano; refinamentos posteriores prevalecem sobre apresentações históricas. “Verificado” abaixo inclui execução na suíte; geometria somente onde indicado como Chrome.

| Plano / IDs | Comportamento final | Código (path:line) | Teste (path:line) / evidência | Verificado |
|---|---|---|---|---|
| carregamento/B1–B2 | Marca/barras, temas, pulse, sequência e reduced motion | src/shared/components/LoadingScreen.tsx:1; src/styles.css:5 | src/shared/components/tests/QueryState.test.tsx:53; Chrome `loading-validation.json` | Sim, 6 layouts |
| carregamento/B3–B4 | Saída 150 ms, cache, interrupção, cleanup e idle | src/shared/components/QueryState.tsx:18 | src/shared/components/tests/QueryState.test.tsx:53,71,95 | Sim |
| refinamento-visual/B1,B2,B7 | Alinhamento, resposta Sair, contenção e espaço inferior | src/features/showcase/components/ConversationPanel.tsx:76; src/features/showcase/components/views/ChoiceButton.tsx:4 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:17; Chrome `showcase-final-validation.json` | Sim; hover final comum, sem vermelho |
| refinamento-visual/B3,B9,B10 | Snapshot de rota/busca/espaçamento, interrupção, reduced motion e timers | src/shared/layout/PageTransition.tsx:5; src/shared/components/FadeTransition.tsx:11 | src/shared/layout/tests/PageTransition.test.tsx:32,53; src/shared/components/tests/FadeTransition.test.tsx:9,23,35,55 | Sim |
| refinamento-visual/B4,B5,B12 | Gráficos, KPIs, identidade estável e durações proporcionais | src/shared/utils/motion.ts:2; src/shared/hooks/useChartDuration.ts:5; src/shared/components/ColumnChart.tsx:7 | src/shared/components/tests/Motion.test.tsx:18,34,45,55,74,87,108,120 | Sim; pixels dos gráficos não revalidados nesta revisão |
| refinamento-visual/B6 | Home troca período e dados após resposta | src/features/home/api.ts:6; src/features/home/pages/HomePage.tsx:23 | src/features/home/tests/HomePage.test.tsx:282 | Sim, mês e ano |
| refinamento-visual/B8 | Exclusividade, Escape e ocultação | src/features/showcase/components/ConversationList.tsx:14 | src/features/showcase/components/tests/ConversationList.test.tsx:12,36 | Sim |
| refinamento-visual/B11; showcase-ajustes-finais/B11 | Um fade no Dia; setas bloqueadas durante entrada/saída | src/features/day/pages/DayPage.tsx:63 | src/features/day/tests/DayPage.test.tsx:80 | Sim |
| showcase-mensagens/B1–B3 | Sair, nome/metadados, fonte/ícone | src/features/showcase/components/views/ChoiceButton.tsx:4; src/features/showcase/components/ConversationList.tsx:27 | src/features/showcase/components/tests/ConversationList.test.tsx:49; Chrome `showcase-final-validation.json` | Sim |
| showcase-mensagens/B4–B5 | Preview, digitação concorrente, rejeição/retry e isolamento | src/features/showcase/useShowcase.ts:202; src/features/showcase/components/ConversationPanel.tsx:108 | src/features/showcase/tests/ShowcasePage.test.tsx:151,190,362,392,409,438 | Sim |
| showcase-mensagens/B6; showcase-scale-user/B1–B2 | Scale dos dois autores; identidade e histórico sem replay | src/features/showcase/useShowcase.ts:133,208; src/features/showcase/components/ConversationPanel.tsx:82 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:45; src/features/showcase/tests/ShowcasePage.test.tsx:362,409,438 | Sim; Chrome 400 ms e histórico com 31 mensagens |
| showcase-mensagens/B7 | Clínica sem interpretar Markdown externo; dias fechados/consecutivos | src/features/showcase/components/views/ViewControls.tsx:21,100 | src/features/showcase/components/tests/ViewControls.test.tsx:19,38; Chrome | Sim |
| showcase-mensagens/B8 | Abrir no fim; acompanhar somente leitura próxima do fim | src/features/showcase/components/ConversationPanel.tsx:46 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:58; Chrome `mobile-latest-check.mjs:84` | Parcial: falha móvel |
| showcase-mensagens/B9; showcase-ajustes-finais/B4–B7,B10 | Metadados, encerramento estático, largura 26 rem, escala inicial 1 e padding simétrico | src/features/showcase/components/ConversationList.tsx:29; src/features/showcase/components/ConversationPanel.tsx:78,107; src/styles.css:40 | src/features/showcase/components/tests/ConversationList.test.tsx:49; src/features/showcase/components/tests/ShowcaseLayout.test.tsx:89; Chrome | Sim; decisões finais substituem hover/status antigos |
| showcase-ajustes-finais/B1 | Validação junto ao campo, com/sem fields; aviso geral preservado | src/features/showcase/useShowcase.ts:188; src/features/showcase/components/ConversationPanel.tsx:69 | src/features/showcase/tests/ShowcasePage.test.tsx:151,478; src/features/showcase/components/tests/ShowcaseLayout.test.tsx:79 | Sim |
| showcase-ajustes-finais/B2–B3 | Agora imediato; placeholder conserva resumos; omissão definitiva | src/features/showcase/useShowcase.ts:108,288,295 | src/features/showcase/tests/ShowcasePage.test.tsx:502,528,557 | Sim |
| showcase-ajustes-finais/B8–B9 | Tema, último clique, reduced motion, storage bloqueado e fallback | src/shared/layout/ThemeToggle.tsx:28; src/styles.css:148 | src/shared/layout/tests/ThemeToggle.test.tsx:26,40,53,65; Chrome | Sim; fade 300 ms, DOM preservado |
| showcase-aviso-conexao/B1–B2 | Aviso após opções; recuperação com id/bloqueio corretos | src/features/showcase/components/ConversationPanel.tsx:117 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:98 | Sim |
| showcase-aviso-conexao/B3 | Pendência restaurada sobrevive a GET; só resposta conclusiva libera | src/features/showcase/useShowcase.ts:313 | src/features/showcase/tests/ShowcasePage.test.tsx:234 | Sim |
| showcase-fade-conversas/B1 | Snapshot anterior, saída/entrada e inert; destino no fim | src/features/showcase/components/ConversationTransition.tsx:5 | src/features/showcase/components/tests/ConversationTransition.test.tsx:14; Chrome | Fade sim; scroll móvel falha |
| showcase-fade-conversas/B2 | Mesmo id, seleção rápida, primeira conversa e reduced motion | src/features/showcase/components/ConversationTransition.tsx:5 | src/features/showcase/components/tests/ConversationTransition.test.tsx:35,53 | Sim |

Missing from implementer ledger: nenhum requisito novo; REVIEW-MOBILE-01 detalha falha em IDs existentes.

### Tests added or strengthened (by me)

- `src/shared/components/tests/FadeTransition.test.tsx:35` — refinamento-visual/B3,B9 — bloqueio nos 199 ms de entrada e cancelamento do timer anterior durante nova navegação — proven by mutation (duração zero e remoção de cleanup falham).
- `src/features/showcase/tests/ShowcasePage.test.tsx:375` — showcase-scale-user/B2 — aceitação mantém o mesmo artigo do preview e não reaplica a animação — proven by mutation (chave diferente e replay ao aceitar falham).
- `src/features/showcase/tests/ShowcasePage.test.tsx:424` — showcase-scale-user/B2 — retry preserva identidade/classe; aceitação conserva o artigo sem replay — proven by mutation (mesmas mutações acima).
- `src/features/home/tests/HomePage.test.tsx:298` — refinamento-visual/B6 — drena a notificação da consulta e verifica snapshot/bloqueio aos 149 ms, trocando período/números aos 150 ms — proven by mutation (renderizar dados novos diretamente passou antes do reforço; agora falha nos dois períodos).
- `mobile-latest-check.mjs:84`, nos artefatos desta revisão — showcase-mensagens/B8 — última mensagem precisa estar visível no viewport móvel ao reabrir — **fails on current code**.

Test gaps (not added): não criar um teste Vitest fingindo geometria responsiva. jsdom não aplica layout Tailwind; os testes existentes simulam scrollHeight/clientHeight e não detectam o ancestral que rola. O probe real do Chrome preserva a reprodução falha. Sem instalação de infraestrutura E2E.

### Tradeoffs

- Snapshot por `UNSAFE_LocationContext`: mantém localização e outlet coerentes na versão atual; não garante compatibilidade com futuras versões do Router; revalidar em upgrades.
- Espera mínima concorrente de 1 s: envio começa imediatamente e preview continua separado do histórico; resultado visual, inclusive erro, é adiado por esse mínimo aprovado.
- View Transitions: fade global preserva DOM; navegadores sem suporte alternam imediatamente; teste Chrome não cobre todos os motores.
- Resumos anteriores: evita indisponibilidade transitória ao mudar a lista; não garante status em tempo real entre leituras.

### Refactor log (fixed by me)

`src/features/home/tests/HomePage.test.tsx:298` — asserção antes da notificação assíncrona → relógio controlado após resposta e limites 149/150 ms — remove falso positivo demonstrado pela mutação — produção inalterada; dois casos passam e rejeitam a implementação mutante.

### Checks

- `npm run build -- --outDir C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1ffea-1c1e-7a22-8e30-9e8f185587df/kenko-ui-review-build` — passou: TypeScript e Vite, 465 módulos.
- `npm test -- --maxWorkers=2` — execução final após todos os reforços passou: 26 arquivos, 219/219 testes, 241,33 s. Primeira execução: 219/219, 217,97 s; repetição justificada pela lacuna da Home descoberta nas mutações.
- Lint — indisponível, sem script/configuração.
- Chrome sobre a build atual, preview 4173 e API interceptada: `conversation-fade-check.mjs`, `loading-check.mjs`, `showcase-final-check.mjs` — passaram. Sem overflow nas larguras verificadas, zero erros JS; carregamento claro/escuro, temas, reduced motion, tipografia, digitação e histórico conferidos. Capturas de carregamento claro/escuro e Showcase móvel inspecionadas.
- Chrome `mobile-latest-check.mjs` — falhou na asserção de visibilidade descrita em REVIEW-MOBILE-01.
- Mutation checks: 19/19 mutações finais rejeitadas por asserções; `mutations-verified.json` e logs `mutation-*.log`. Proteções: bloqueio/cleanup do fade, identidade/replay de preview, recuperação/bloqueio de pendência, validação, placeholders, digitação mínima, clique duplicado, saída/reduced motion de loading, snapshot da rota, assinatura dos gráficos, dias da clínica, última escolha/reduced motion do tema e período/dados da Home. Cada arquivo restaurado byte a byte, `git diff` comparado antes/depois e hashes finais conferidos. A mutação sobrevivente da Home motivou o reforço acima e falhou na repetição.
- `git diff --check` — passou após os reforços; nenhuma mutação ficou na árvore.

Not verified: API real, comparação pixel a pixel com fontes remotas, outros motores de navegador. Rede substituída por fixtures. Não reexecutados os probes históricos de geometria dos gráficos; suíte verifica valores, tooltips, identidade e cálculos de duração.

Artefatos: `C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1ffea-1c1e-7a22-8e30-9e8f185587df/`. Reprodução falha: `mobile-latest-check.mjs`, `mobile-latest-validation.json`, `mobile-latest.png`. Scripts anteriores reutilizados em cópias, com saída própria e URL do preview atual; evidências originais preservadas.

Return list: **REVIEW-MOBILE-01 / showcase-mensagens/B8 / showcase-fade-conversas/B1** — abrir/reabrir histórico longo no celular deve apresentar a mensagem mais recente; atualizações não devem deslocar quem lê mensagens antigas. Validar com a posição da mensagem no viewport e atualizar os dois relatórios; distância interna zero é insuficiente.

Sound: build e suíte passam; não aprovam a regressão móvel reproduzida no navegador.
