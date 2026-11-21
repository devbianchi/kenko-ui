## Fade entre conversas
Status: 2/2 IDs done. Blocked / not done: nenhum.

Complemento após revisão: a parte de scroll de B1 precisou alcançar o documento no celular, além do painel no desktop. Correção e nova evidência: [Showcase — scroll móvel](showcase-scroll-mobile.md). A implementação do fade foi preservada.

### Behavior map
| ID | Behavior | Code (path:line) | Test (path:line) | Status |
|----|----------|------------------|------------------|--------|
| B1 | Saída/entrada sequenciais, painel inerte e destino com scroll no final. | src/features/showcase/components/ConversationTransition.tsx:9 | src/features/showcase/components/tests/ConversationTransition.test.tsx:14; probe Chrome | done |
| B2 | Mesmo id sem fade, destino final em cliques rápidos, reduced motion, primeira conversa sem espera. | src/features/showcase/components/ConversationTransition.tsx:5 | src/features/showcase/components/tests/ConversationTransition.test.tsx:35,53; src/features/showcase/tests/ShowcasePage.test.tsx:429 | done |

### File map
| File | Role | Change |
|------|------|--------|
| src/features/showcase/components/ConversationTransition.tsx | component | Adapta FadeTransition à seleção da conversa e preserva grid. |
| src/features/showcase/components/tests/ConversationTransition.test.tsx | test | Temporização, inert, scroll, histórico, cliques rápidos e reduced motion. |
| src/features/showcase/pages/ShowcasePage.tsx | page | Usa o wrapper na área de conversa. |
| src/features/showcase/tests/ShowcasePage.test.tsx | test | Avança fade no cenário com timers falsos de conversas independentes. |
| .agents/context/contexto-front.md | documentation | Comportamento aprovado de troca. |
| .agents/plans/completed/showcase-fade-conversas.md | documentation | Ledger prévio. |
| .agents/reports/completed/showcase-fade-conversas.md | documentation | Rastreabilidade. |

Decisions: wrapper de feature sobre FadeTransition existente | reutiliza snapshot, cancelamento, durações e reduced motion | rejected: duplicar timers no hook ou animar todas as atualizações do painel.
Obstacles: nenhum novo; build em saída alternativa pela restrição conhecida de dist.
Checks: npm test -- src/features/showcase/components/tests/ConversationTransition.test.tsx src/features/showcase/tests/ShowcasePage.test.tsx --maxWorkers=2 -> 25/25 aprovados.
Checks: npm run build -- --outDir C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/kenko-ui-conversation-fade -> TypeScript e Vite aprovados, 465 módulos.
Checks: Chrome headless, conversation-fade-check.mjs -> 1440/768/375/320px sem overflow, painel contido no wrapper; saída 150ms com 30 mensagens anteriores, destino sem sobreposição, retorno com scroll no fim e sem reanimar 30 mensagens; zero erros JS. Evidência: conversation-fade-validation.json na pasta de artefatos da sessão.
Checks: git diff --check -> aprovado. Lint: not run, não configurado. Full suite: not run, mudança restrita ao Showcase, sem alteração do componente compartilhado.
Outside scope (not fixed): sem novas dependências nem mudanças em requisições; probe com fontes fallback e API interceptada, sem alegação de comparação pixel a pixel.
Open: nenhum.
