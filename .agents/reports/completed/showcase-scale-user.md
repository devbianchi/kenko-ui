## Scale das mensagens do usuário
Status: 2/2 IDs done. Blocked / not done: nenhum.

### Behavior map
| ID | Behavior | Code (path:line) | Test (path:line) | Status |
|----|----------|------------------|------------------|--------|
| B1 | Entrada nova do usuário compartilha scale e movimento reduzido do bot. | src/features/showcase/components/ConversationPanel.tsx:82; src/features/showcase/useShowcase.ts:208 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:45; src/features/showcase/tests/ShowcasePage.test.tsx:362 | done |
| B2 | Histórico/reabertura não anima; confirmação/reenvio preservam chave e identidade. | src/features/showcase/useShowcase.ts:79,208 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:45; src/features/showcase/tests/ShowcasePage.test.tsx:406,429 | done |

### File map
| File | Role | Change |
|------|------|--------|
| src/features/showcase/components/ConversationPanel.tsx | component | Animação compartilhada aplicada por chave de entrada, para ambos os autores. |
| src/features/showcase/useShowcase.ts | hook | Marca entrada no envio; reconhece histórico e pendências restauradas. |
| src/features/showcase/components/tests/ShowcaseLayout.test.tsx | test | Ambos os autores usam o efeito apenas em entradas novas; identidade preservada. |
| src/features/showcase/tests/ShowcasePage.test.tsx | test | Animação imediata do preview e ausência na reabertura. |
| .agents/context/contexto-front.md | documentation | Requisito aprovado de scale para ambos os autores. |
| .agents/plans/completed/showcase-scale-user.md | documentation | Ledger prévio. |
| .agents/reports/completed/showcase-scale-user.md | documentation | Evidências e verificações. |

Decisions: reutilizar arriving/known e motion-safe:animate-chat-message | mantém 400ms, easing e reduced motion existentes | rejected: novo efeito CSS ou animação em toda montagem.
Obstacles: nenhum novo; build em saída alternativa pela restrição conhecida de dist.
Checks: npm test -- src/features/showcase/components/tests/ShowcaseLayout.test.tsx src/features/showcase/tests/ShowcasePage.test.tsx --maxWorkers=2 -> 29/29 aprovados.
Checks: npm run build -- --outDir C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/kenko-ui-user-scale -> TypeScript e Vite aprovados, 464 módulos.
Checks: git diff --check -> aprovado. Lint: not run, não configurado. Full suite: not run, alteração restrita ao Showcase, coberta pelos testes da feature.
Outside scope (not fixed): contratos, requisições, transcrição persistida e valores existentes preservados; sem comparação de pixels no navegador nesta correção.
Open: nenhum.
