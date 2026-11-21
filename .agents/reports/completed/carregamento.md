## Carregamento compartilhado
Status: 4/4 IDs done. Blocked / not done: nenhum.

### Behavior map
| ID | Behavior | Code (path:line) | Test (path:line) | Status |
|----|----------|------------------|------------------|--------|
| B1 | Marca e três barras nos dois temas; tamanho reduzido; japonês próximo; sem overflow. | src/shared/components/LoadingScreen.tsx:1 | src/shared/components/tests/QueryState.test.tsx:26,53; Chrome loading-validation.json + screenshots claro/escuro | done |
| B2 | Pulse 1800ms, barras 1400ms com atrasos esquerda-direita; preferência reduzida sem animação. | src/styles.css:5; src/shared/components/LoadingScreen.tsx:5 | Chrome loading-check.mjs:43 (seis layouts e estilos de animação),52 (movimento reduzido) | done |
| B3 | Saída 150ms antes de dados/erro; sem espera com movimento reduzido. | src/shared/components/QueryState.tsx:21 | src/shared/components/tests/QueryState.test.tsx:53,95,106,114,121,135,142; Chrome fade 150ms | done |
| B4 | Cache permanece em refetch; nova consulta cancela saída; cleanup; idle sem indicador. | src/shared/components/QueryState.tsx:18 | src/shared/components/tests/QueryState.test.tsx:53,71,95 | done |

### File map
| File | Role | Change |
|------|------|--------|
| src/shared/components/LoadingScreen.tsx | component | Marca, barras, acessibilidade e fade de saída. |
| src/shared/components/QueryState.tsx | shared | Integra indicador e controla saída sem alterar consultas. |
| src/shared/components/tests/QueryState.test.tsx | test | Nove cenários, incluindo temporização, cancelamento, cache e erros existentes. |
| src/features/calendar/tests/CalendarPage.test.tsx | test | Aguarda card do Dia após o carregamento e mantém a asserção Total4. |
| src/styles.css | styles | Tokens/keyframes de pulse e movimento das barras. |
| .agents/context/contexto-front.md | documentation | Comportamento aprovado de carregamento. |
| .agents/context/guia-estilizacao.md | documentation | Referências e durações compartilhadas. |
| .agents/plans/completed/carregamento.md | documentation | Ledger anterior à implementação e refinamentos pedidos. |
| .agents/reports/completed/carregamento.md | documentation | Rastreabilidade e resultados. |

Decisions: LoadingScreen compartilhado | composição só em QueryState; cores/tipografia existentes | rejected: nova rota, imagens raster na UI, novas dependências.
Decisions: fade-out curto de 150ms antes de montar conteúdo | preserva entrada dos gráficos após saída | rejected: sobreposição e fade-in extra de toda a página.
Decisions: composição cerca de 20% menor; latim/japonês separados por 4px; opacidade base 40%, pulse 35–50% | refinamentos explícitos do usuário | rejected: dimensões/opacidade iniciais.
Obstacles: primeira suíte 211/212, timeout no primeiro link do Calendário | concorrência com build/navegador; latência extra do carregamento | card do Dia passa a ser aguardado; Calendário isolado 8/8; repetição completa com dois workers.
Obstacles: probe Chrome precisou corrigir aspas, espera de Promise na preparação, requisição abortada pelo StrictMode e envelope sem meta | erros no harness externo | loading-check.mjs corrigido; seis layouts, reduced=true, fade=150ms, zero erros JS.
Checks: npm test -- src/shared/components/tests/QueryState.test.tsx --maxWorkers=2 -> 9/9.
Checks: npm test -- src/features/calendar/tests/CalendarPage.test.tsx --maxWorkers=1 -> 8/8.
Checks: Chrome headless, fixtures interceptados, 1440/375/320px, ambos os temas -> seis layouts sem overflow; pulse e atrasos 0/180/360ms; preferência reduzida; saída 150ms; zero erros JS. Capturas inspecionadas: loading-light-1440.png e loading-dark-375.png.
Checks: npm run build -- --outDir C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/kenko-ui-loading-final -> TypeScript + Vite aprovados, 464 módulos.
Checks: npm test -- --maxWorkers=2 -> 25 arquivos, 212/212 testes aprovados (315,16s).
Checks: QueryState após reforçar asserções de cancelamento/cleanup -> 9/9; npx tsc -b após essa mudança de teste -> aprovado.
Checks: git diff --check -> aprovado. Lint: not run, não configurado.
Outside scope (not fixed): alterações anteriores mantidas; referências PNG fornecidas pelo usuário preservadas; API real não utilizada nos testes; fontes remotas bloqueadas no probe, sem alegação de comparação pixel a pixel; saída alternativa de build por restrição já conhecida em dist.
Open: nenhum.
