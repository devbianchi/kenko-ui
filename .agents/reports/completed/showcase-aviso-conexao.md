## Aviso de conexão no Showcase
Status: 3/3 IDs done. Blocked / not done: nenhum.

### Behavior map
| ID | Behavior | Code (path:line) | Test (path:line) | Status |
|----|----------|------------------|------------------|--------|
| B1 | Aviso incerto após opções, sem fundo/sombra; outros avisos preservados. | src/features/showcase/components/ConversationPanel.tsx:94,113 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:66,85 | done |
| B2 | Reenviar/Atualizar estado preservam id e bloqueio durante envio. | src/features/showcase/components/ConversationPanel.tsx:117 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:85 | done |
| B3 | Pendência restaurada conserva recuperação após GET com falha/sucesso; reenvio confirmado desbloqueia. | src/features/showcase/useShowcase.ts:32,305 | src/features/showcase/tests/ShowcasePage.test.tsx:234 | done |

### File map
| File | Role | Change |
|------|------|--------|
| src/features/showcase/components/ConversationPanel.tsx | component | Aviso incerto como rodapé após controles, sem aparência de card. |
| src/features/showcase/components/tests/ShowcaseLayout.test.tsx | test | Ordem do DOM, callbacks com id correto e botões bloqueados durante envio. |
| src/features/showcase/useShowcase.ts | hook | Recuperação derivada da pendência restaurada quando não há aviso em memória. |
| src/features/showcase/tests/ShowcasePage.test.tsx | test | Recarga com pendência, GET com falha/sucesso e reenvio idempotente confirmado. |
| .agents/context/contexto-front.md | documentation | Apresentação aprovada do aviso. |
| .agents/plans/completed/showcase-aviso-conexao.md | documentation | Ledger anterior à edição. |
| .agents/reports/completed/showcase-aviso-conexao.md | documentation | Resultado e verificações. |

Decisions: aviso incerto separado das notificações gerais | escopo restrito à mensagem solicitada | rejected: mover/remover cards de todos os erros.
Decisions: aviso derivado da pendência persistida | impede bloqueio sem recuperação após recarga, sem duplicar persistência | rejected: liberar opções antes de esclarecer a ação ou criar outra chave no storage.
Obstacles: nenhum novo; build usa saída alternativa pela restrição conhecida de dist.
Checks: npm test -- src/features/showcase/components/tests/ShowcaseLayout.test.tsx --maxWorkers=1 -> 6/6 aprovados.
Checks: npm test -- src/features/showcase/tests/ShowcasePage.test.tsx --maxWorkers=1 -> 22/22 aprovados.
Checks: npm run build -- --outDir C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/kenko-ui-showcase-recovery -> TypeScript e Vite aprovados, 464 módulos.
Checks: git diff --check -> aprovado. Lint: not run, não configurado. Full suite: not run, mudança restrita ao Showcase; testes focados da feature cobrem os comportamentos.
Outside scope (not fixed): contratos e regras de idempotência preservados; sem comparação de pixels no navegador nesta correção.
Open: nenhum.
