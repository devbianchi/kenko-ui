## Showcase — estabilidade visual e troca de tema
Status: 11/11 IDs done. Blocked / not done: nenhum.

### Behavior map
| ID | Behavior | Code (path:line) | Test (path:line) | Status |
|----|----------|------------------|------------------|--------|
| B1 | Erro de nome/data aparece apenas no campo; resposta sem fields tem fallback; avisos gerais permanecem visíveis. | src/features/showcase/useShowcase.ts:184; src/features/showcase/components/ConversationPanel.tsx:67 | src/features/showcase/tests/ShowcasePage.test.tsx:427; src/features/showcase/components/tests/ShowcaseLayout.test.tsx:66 | done |
| B2 | Criação mostra agora imediatamente; placeholder antigo não marca a conversa nova como indisponível. | src/features/showcase/useShowcase.ts:68; src/features/showcase/useShowcase.ts:282; src/features/showcase/useShowcase.ts:291 | src/features/showcase/tests/ShowcasePage.test.tsx:451 | done |
| B3 | Ocultar preserva os resumos restantes durante atualização; resposta definitiva atualiza horário e conserva detecção de ids omitidos. | src/features/showcase/useShowcase.ts:104; src/features/showcase/useShowcase.ts:282 | src/features/showcase/tests/ShowcasePage.test.tsx:477; src/features/showcase/tests/ShowcasePage.test.tsx:506 | done |
| B4 | Encerrada aparece à esquerda do tempo, na mesma linha abaixo do nome. | src/features/showcase/components/ConversationList.tsx:29 | src/features/showcase/components/tests/ConversationList.test.tsx:49; visual:96 | done |
| B5 | Cartão de encerramento estático e centralizado; somente o botão tem hover. | src/features/showcase/components/ConversationPanel.tsx:107 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:76; visual:103 | done |
| B6 | Mensagens do bot e opções compartilham largura máxima de 26 rem, com adaptação ao viewport. | src/styles.css:65; src/features/showcase/components/ConversationPanel.tsx:80; src/features/showcase/components/ConversationPanel.tsx:112 | visual:74; src/features/showcase/components/tests/ShowcaseLayout.test.tsx:17 | done |
| B7 | Mensagens novas usam scale 1 → 1.02 → 1; histórico continua sem replay. | src/styles.css:34; src/features/showcase/components/ConversationPanel.tsx:82 | src/features/showcase/tests/ShowcasePage.test.tsx:101; src/features/showcase/tests/ShowcasePage.test.tsx:391; visual: animação recebida e histórico de 31 mensagens | done |
| B8 | Tema faz fade de cores de 300 ms no documento inteiro, mantendo os elementos/dados. | src/shared/layout/ThemeToggle.tsx:27; src/styles.css:138 | src/shared/layout/tests/ThemeToggle.test.tsx:26; visual:108 | done |
| B9 | Última escolha vence em cliques rápidos; movimento reduzido dispensa animação; storage bloqueado e ausência da API preservam o controle. | src/shared/layout/ThemeToggle.tsx:15; src/shared/layout/ThemeToggle.tsx:31 | src/shared/layout/tests/ThemeToggle.test.tsx:40; src/shared/layout/tests/ThemeToggle.test.tsx:53; src/shared/layout/tests/ThemeToggle.test.tsx:65; src/shared/layout/tests/AppHeader.test.tsx | done |
| B10 | Padding esquerdo/direito curto e simétrico, inclusive com scrollbar. | src/features/showcase/components/ConversationPanel.tsx:76 | visual:69 | done |
| B11 | Dia bloqueia navegação durante o fade e ignora cliques nesse intervalo; dados e retorno preservados. | src/features/day/pages/DayPage.tsx:63; src/shared/components/FadeTransition.tsx:11 | src/features/day/tests/DayPage.test.tsx:80 | done |

Visual: `C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/showcase-final-check.mjs`.
Resultados/screenshot: `showcase-final-validation.json` e `showcase-final-{1440,768,375}.png` na mesma pasta.

### File map
| File | Role | Change |
|------|------|--------|
| src/features/showcase/useShowcase.ts | hook | Fallback de validação por campo; agora para ids recém-criados; keepPreviousData e distinção de placeholder/omissão definitiva. |
| src/features/showcase/components/ConversationPanel.tsx | component | Erros inline; largura compartilhada; padding simétrico; encerramento estático e centralizado. |
| src/features/showcase/components/ConversationList.tsx | component | Status antes do horário na linha de metadados. |
| src/styles.css | styles | Token de largura de 26 rem; escala inicial 1; fade global do tema por pseudo-elementos nativos. |
| src/shared/layout/ThemeToggle.tsx | shared | Captura/transição nativa; commit síncrono; última intenção; cancelamento; preferência de movimento reduzido e fallback. |
| src/features/showcase/tests/ShowcasePage.test.tsx | test | Data com/sem fields, criação/lista atrasada, ocultação e omissão definitiva. |
| src/features/showcase/components/tests/ShowcaseLayout.test.tsx | test | Avisos não tratados pelo formulário e ação de reiniciar atendimento. |
| src/features/showcase/components/tests/ConversationList.test.tsx | test | Status antes do horário, preservando a linha abaixo do nome. |
| src/shared/layout/tests/ThemeToggle.test.tsx | test | Tema, persistência, cliques rápidos, movimento reduzido, storage bloqueado e API ausente. |
| src/features/day/tests/DayPage.test.tsx | test | Relógio controlado no teste de bloqueio de navegação; remove dependência da carga da máquina. |
| .agents/context/contexto-front.md | documentation | Consolida requisitos visuais aprovados nesta continuação. |
| .agents/context/guia-estilizacao.md | documentation | Registra a solicitação de transição claro/escuro e seu fallback. |
| .agents/plans/completed/showcase-ajustes-finais.md | documentation | Ledger B1–B11 e decisões. |
| .agents/reports/completed/showcase-ajustes-finais.md | documentation | Rastreabilidade e resultados. |

Decisions:
- Manter resumos com keepPreviousData | evita perda transitória de horário/status ao mudar ids | rejeitado: apagar a lista ou inventar novos timestamps para conversas antigas.
- Agora somente como fallback local de conversa criada nesta sessão | criação já tem indicação temporal | rejeitado: alterar dados/contratos da API ou chamar o relógio do navegador de referência do servidor.
- Omissão só é autoritativa em resposta definitiva | placeholder não contém necessariamente o id novo | rejeitado: marcar novos ids como indisponíveis antes da resposta.
- Ocultar banner apenas quando todos os campos são tratados pelo formulário | remove repetição sem perder falhas gerais | rejeitado: ocultar todo aviso de erro.
- Um token de largura para balões/opções/digitação | alinhamento consistente e ajuste futuro centralizado | rejeitado: larguras diferentes por elemento.
- View Transitions no documento com fade de 300 ms | cobre fundos/textos/bordas/gráficos e preserva transições/DOM existentes | rejeitado: sobrescrever transition-property de todos os componentes ou adicionar dependência.
- Ref da última intenção + skipTransition/ready.catch | cliques rápidos terminam no tema pedido e cancelamentos são esperados | rejeitado: depender do estado React anterior à captura.
- Sem API nativa: alternância imediata; movimento reduzido também pula o efeito | controle continua funcional.
- Alterações anteriores preservadas; sem branch/commit/push.

Obstacles:
- Primeiro full run: 208/209, falha no teste de navegação do Dia | user-event disparava o clique depois de o fade terminar sob carga, avançando para dia 12 | relógio controlado e clique dentro da fase bloqueada, mantendo asserções | full final 209/209.
- Build após ajustar o teste: TS6133, waitFor não utilizado | import ficou sem uso com o relógio controlado | remoção em DayPage.test.tsx | build final passou.
- Escrita nativa no contexto: acesso negado em .agents | diretório protegido | edição aplicada pelo mecanismo de patch autorizado | contexto atualizado e diff verificado.
- Encerramento inicial do probe: socket CDP fechava antes da resposta de Browser.close | instrumentação, após asserções passarem | fechamento sem aguardar resposta do socket encerrado | probe final exit 0.
- Dist permanece sem escrita neste ambiente | limitação já registrada na tarefa anterior | build em saída alternativa permitida | TypeScript/Vite passaram.

Checks:
- `npm test -- src/shared/layout/tests/ThemeToggle.test.tsx src/shared/layout/tests/AppHeader.test.tsx src/features/showcase/components/tests/ConversationList.test.tsx --maxWorkers=2` -> 14/14.
- `npm test -- src/features/showcase/tests/ShowcasePage.test.tsx src/features/showcase/components/tests/ShowcaseLayout.test.tsx --maxWorkers=2` -> 26/26.
- `npm test -- src/shared/layout/tests/ThemeToggle.test.tsx` -> 4/4 após tratar cancelamento da captura.
- Final: `npm test -- --maxWorkers=4` -> 25 arquivos, 209/209 testes, exit 0, 233,33 s.
- Final: `npm run build -- --outDir C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/kenko-ui-theme-final` -> TypeScript e Vite passaram; 463 módulos, 8,93 s na build final.
- Lint -> indisponível: sem configuração/script no projeto.
- `git diff --check` -> passou.
- Teste visual Chrome -> exit 0; 320/375/768/1440 px com scrollbar, sem overflow; padding 14/14 px no celular, 21/21 px no tablet e 22,356/22,356 px no desktop.
- Teste visual -> bot/opções 416 px no desktop; escala 1/1.02/1 em 400 ms; histórico sem replay; encerramento alinhado ao centro sem escala no hover, botão com opacity 0.9; Encerrada antes do tempo.
- Teste visual -> snapshot global de tema em 300 ms, progresso intermediário 0.5, mesma mensagem/DOM após troca, cliques rápidos e movimento reduzido funcionais; zero erros.

Outside scope (not fixed): permissões de dist e configuração de lint.
Open: nenhuma pendência de produto. Transição de tema depende de View Transitions; navegadores sem suporte mantêm alternância imediata. Rede substituída por fixtures; API real não exercitada. Inspeção em Chrome com fontes de fallback, sem comparação pixel a pixel.
