## Refinamento visual, Showcase e animações
Status: 12/12 IDs done. Blocked / not done: nenhum.

### Behavior map
| ID | Behavior | Code (path:line) | Test (path:line) | Status |
|----|----------|------------------|------------------|--------|
| B1 | Usuário à direita, compacto e em degradê; bot à esquerda, com largura preservada; textos longos quebram. | src/features/showcase/components/ConversationPanel.tsx:45 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:17; probe:72 | done |
| B2 | Sair compartilha apresentação das respostas; hover vermelho claro, bloqueio e encerramento preservados. | src/features/showcase/components/views/ChoiceButton.tsx:4; src/features/showcase/components/ConversationPanel.tsx:85 | src/features/showcase/tests/ShowcasePage.test.tsx:293; src/features/showcase/components/tests/ShowcaseLayout.test.tsx:17; probe:68 | done |
| B3 | Saída/entrada sequenciais; snapshot mantém rota, parâmetros e busca; Voltar e navegação rápida conservam o destino correto. | src/shared/layout/PageTransition.tsx:5; src/shared/components/FadeTransition.tsx:11 | src/shared/layout/tests/PageTransition.test.tsx:32; src/shared/layout/tests/PageTransition.test.tsx:53 | done |
| B4 | Barras crescem da origem; linhas são desenhadas; pontos e heatmap aparecem; valores e tooltips preservados. | src/shared/components/ColumnChart.tsx:7; src/features/analytics/components/CompletionChart.tsx:29; src/features/analytics/components/Heatmap.tsx:7 | src/shared/components/tests/Motion.test.tsx:18; src/shared/components/tests/Motion.test.tsx:34; src/features/day/components/tests/BarCharts.test.tsx; src/features/analytics/components/tests/AnalyticsCharts.test.tsx | done |
| B5 | KPIs de Analytics e Dia entram com fade de 400 ms; rerender comum preserva elementos. | src/features/analytics/pages/AnalyticsPage.tsx:30; src/features/day/pages/DayPage.tsx:92 | src/shared/components/tests/Motion.test.tsx:55; src/shared/components/tests/Motion.test.tsx:74 | done |
| B6 | Home aguarda resposta do novo mês/ano; período e números trocam juntos após saída; API conserva URLs e contagem de requisições. | src/features/home/api.ts:6; src/features/home/pages/HomePage.tsx:23 | src/features/home/tests/HomePage.test.tsx:282; src/shared/components/tests/FadeTransition.test.tsx:9 | done |
| B7 | Lista/chat sem overflow horizontal; espaço inferior após controles, inclusive com scroll; limite de 320 px corrigido na origem. | src/features/showcase/components/ConversationList.tsx:14; src/features/showcase/components/ConversationPanel.tsx:45; index.html:14 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:17; probe:72 | done |
| B8 | Só uma ação de ocultar expandida; alternar/fechar/Escape/ocultar preservam seleção e chamadas. | src/features/showcase/components/ConversationList.tsx:14 | src/features/showcase/components/tests/ConversationList.test.tsx:12; src/features/showcase/components/tests/ConversationList.test.tsx:36; src/features/showcase/tests/ShowcasePage.test.tsx:248 | done |
| B9 | Movimento reduzido dispensa animação; timers cancelados em interrupção/desmontagem; valores iguais não reiniciam entrada. | src/shared/components/FadeTransition.tsx:30; src/shared/utils/motion.ts:6; src/shared/hooks/useChartDuration.ts:5 | src/shared/components/tests/FadeTransition.test.tsx:23; src/shared/components/tests/FadeTransition.test.tsx:35; src/shared/components/tests/Motion.test.tsx:18; probe:109 | done |
| B10 | Espaçamento da Home permanece associado ao conteúdo exibido até sua saída. | src/shared/layout/PageTransition.tsx:11 | src/shared/layout/tests/PageTransition.test.tsx:32; probe:80 | done |
| B11 | Dia usa um único fade central; setas bloqueadas durante a transição e liberadas ao final. | src/features/day/pages/DayPage.tsx:63; src/shared/components/FadeTransition.tsx:6 | src/features/day/tests/DayPage.test.tsx:80; probe:107 | done |
| B12 | Duração relativa ao eixo; redução final de 150 ms; barras começam juntas na mesma velocidade, menores param antes. | src/shared/utils/motion.ts:12; src/shared/hooks/useChartDuration.ts:5; src/features/analytics/components/HorizontalBars.tsx:24 | src/shared/components/tests/Motion.test.tsx:87; src/shared/components/tests/Motion.test.tsx:108; src/shared/components/tests/Motion.test.tsx:120; probe:94 | done |

Probe: `C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/kenko-visual-check.mjs`.
Evidência: `visual-validation.json`, `showcase-{1440,768,375,320}.png` e `analytics.png` na mesma pasta.

### File map
| File | Role | Change |
|------|------|--------|
| README.md | documentation | Descreve transições e duração relativa dos gráficos. |
| index.html | shared | Remove mínimo global que excedia o viewport com scrollbar vertical. |
| src/styles.css | styles | Tokens/keyframes de fade, crescimento, desenho e hover de saída. |
| src/shared/components/FadeTransition.tsx | shared | Snapshot genérico, fases, cancelamento, movimento reduzido e contexto de bloqueio. |
| src/shared/components/MonthTransition.tsx | component | Reutiliza FadeTransition com a interface existente. |
| src/shared/components/ColumnChart.tsx | component | Colunas crescem juntas; duração proporcional à altura. |
| src/shared/utils/motion.ts | shared | Classes, assinatura de dados e cálculo compartilhado de duração. |
| src/shared/hooks/useChartDuration.ts | hook | Mede dimensão de layout na entrada/dados novos; evita medir escala animada. |
| src/shared/layout/AppLayout.tsx | shared | Integra a transição central; espaçamento sai do layout vivo. |
| src/shared/layout/PageTransition.tsx | shared | Congela outlet/localização/espaçamento e remonta conteúdo por caminho. |
| src/features/analytics/components/CompletionChart.tsx | component | Desenho normalizado de linhas e pontos progressivos; duração relativa à largura. |
| src/features/analytics/components/Heatmap.tsx | component | Entrada progressiva por faixa. |
| src/features/analytics/components/HorizontalBars.tsx | component | Tempo proporcional ao comprimento total, incluindo séries empilhadas. |
| src/features/analytics/pages/AnalyticsPage.tsx | page | KPIs com fade; chaves por valores evitam repetir animação para placeholders. |
| src/features/analytics/tests/AnalyticsPage.test.tsx | test | Cenário longo de filtros/histórico recebe timeout local de 10 s. |
| src/features/day/components/DayPeriodChart.tsx | component | Crescimento compartilhado e duração proporcional dos períodos. |
| src/features/day/pages/DayPage.tsx | page | Fade dos KPIs; remove fade de rota duplicado; usa bloqueio central. |
| src/features/day/tests/DayPage.test.tsx | test | Exercita a transição central, retorno assíncrono e apenas um ancestral em transição. |
| src/features/home/api.ts | data access | Mantém mês junto dos dados no cache local; endpoint e corpo HTTP preservados. |
| src/features/home/pages/HomePage.tsx | page | Snapshot de período/dados; fade após resposta efetiva. |
| src/features/home/tests/HomePage.test.tsx | test | Respostas atrasadas, mês/ano e navegação assíncrona; timeout local para cenário longo. |
| src/features/showcase/components/ConversationList.tsx | component | Largura intrínseca corrigida; estado único de expansão e Escape. |
| src/features/showcase/components/ConversationPanel.tsx | component | Transcrição usa painel inteiro; largura do bot preservada; usuário à direita; padding final. |
| src/features/showcase/components/views/ChoiceButton.tsx | component | Saída compartilha resposta e recebe hover vermelho claro. |
| src/features/showcase/useShowcase.ts | hook | Tipo explícito da seleção representa estado/ação/aviso ausentes; sem alteração de execução. |
| src/features/showcase/components/tests/ConversationList.test.tsx | test | Exclusividade, fechamento, foco e id enviado à ocultação. |
| src/features/showcase/components/tests/ShowcaseLayout.test.tsx | test | Transcrição longa, respostas no mesmo grupo e bloqueio de Sair. |
| src/shared/components/tests/FadeTransition.test.tsx | test | Snapshot, dados atualizados, interrupção, desmontagem e movimento reduzido. |
| src/shared/components/tests/Motion.test.tsx | test | Identidade estável, KPIs, tooltips, medidas e durações coordenadas. |
| src/shared/layout/tests/PageTransition.test.tsx | test | Localização, histórico, espaçamento e destino final. |
| .agents/plans/completed/refinamento-visual.md | documentation | Ledger B1–B12 e decisões aprovadas durante a tarefa. |
| .agents/reports/completed/refinamento-visual.md | documentation | Rastreabilidade e resultados finais. |

Decisions:
- FadeTransition generaliza MonthTransition | sequência reutilizada na navegação/Home/Calendário | rejeitado: lógica separada por página.
- Snapshot contém localização e espaçamento | evita texto/dados de rotas diferentes e salto da Home | rejeitado: trocar só a opacidade do outlet vivo.
- Dia recebe bloqueio pelo contexto da transição | elimina duas sequências de fade | rejeitado: manter wrappers de fade sobrepostos.
- Barras: duração global = clamp(2 × pixels, 400, 1600) − 150 ms; duração individual = duração global × fração do eixo | mesma velocidade e paradas individuais | rejeitado: duração única para todas as barras e stagger de início.
- Linhas usam duração global; KPIs mantêm 400 ms; navegação retorna a 150 ms/200 ms | incorpora ajustes finais solicitados | rejeitado: alongar o fade da navegação.
- Medida somente na entrada/dados novos | rerenders e resize após conclusão não repetem a animação | rejeitado: observer permanente sem necessidade funcional.
- API da Home associa mês à resposta somente no cache da UI | placeholder mantém período e dados coerentes | rejeitado: animar valores antigos sob o novo mês.
- Nenhuma dependência adicionada; alterações deixadas no working tree.

Obstacles:
- Specs de Home/Dia esperavam navegação instantânea | comportamento agora assíncrono | assertions usam findBy e teste do Dia usa PageTransition | suíte final 189/189.
- Build inicial: TS2322 para null no fixture do Showcase | tipo inferido não expressava ausência de ação/aviso | SelectedConversation explícito em useShowcase.ts | TypeScript da build final passou.
- Primeiras suítes completas: timeout de 5 s em um cenário de Home e depois em um cenário de Analytics | muitos passos/interações sob execução concorrente | timeout local de 10 s nesses dois cenários, assertions preservadas | suíte final 189/189.
- npm run build e build em dist/refinement-check: EPERM em dist/assets e mkdir | pasta dist sem escrita neste ambiente | saída alternativa em diretório permitido, sem alterar configuração/permissões | build final passou.
- Probe inicial: resolução de imports TS, processo GPU do Chrome, stylesheet remoto e envelope dos fixtures | ambiente/harness | resolver local, Chrome headless, stylesheet externo substituído e meta nas respostas de teste | execução final do probe.
- Probe de espaçamento com espera de 50 ms variava sob carga | relógio real podia ultrapassar saída de 150 ms | captura pela mudança de classe via MutationObserver | execução final do probe.

Checks:
- `npm test -- src/shared/components/tests/MonthTransition.test.tsx src/features/showcase/tests/ShowcasePage.test.tsx` -> 16/16.
- `npm test -- src/shared/components/tests/Motion.test.tsx src/features/showcase/components/tests/ShowcaseLayout.test.tsx src/features/home/tests/HomePage.test.tsx` -> 34/34 na etapa correspondente.
- `npm test -- src/shared/components/tests/Motion.test.tsx src/shared/layout/tests/PageTransition.test.tsx` -> 7/7 na etapa correspondente.
- Outros specs de AnalyticsCharts/BarCharts/FadeTransition/ConversationList/Dia executados no ciclo; expectativas síncronas corrigidas e incluídas na suíte final.
- Final: `npm test -- --maxWorkers=4` -> 23 arquivos, 189/189 testes, exit 0, 221,66 s.
- Final: `npm run build -- --outDir C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/kenko-build-final` -> TypeScript e Vite passaram; 462 módulos.
- Lint -> indisponível: projeto não possui configuração/script.
- `git diff --check` -> passou.
- Probe Chrome: 320/375/768/1440 px, scroll inferior, alinhamento, hover de Sair, espaçamento da Home, uma saída/entrada no Dia, duração de linha e frentes coordenadas, movimento reduzido.
- Exemplo final a 1440 px: linha 833 ms; funil 557/487/418/348/279 ms; frentes antes da primeira parada com diferença inferior a 1 px.

Outside scope (not fixed): permissões da pasta dist; configuração de lint.
Open: nenhuma pendência de produto. API real não exercitada: rede substituída por fixtures nos testes e no probe. Inspeção de layout em Chrome com fontes de fallback; sem comparação pixel a pixel. React Router usa o contexto de localização exportado com prefixo UNSAFE para manter o snapshot; revisar compatibilidade em atualização futura da biblioteca.
