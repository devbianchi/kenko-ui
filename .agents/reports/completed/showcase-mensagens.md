## Showcase — mensagens, digitação e conversas
Status: 9/9 IDs done. Blocked / not done: nenhum.

Complemento após revisão: a evidência inicial de B8 media somente o painel e não detectava o documento rolável no celular. A correção e a validação no viewport estão em [Showcase — scroll móvel](showcase-scroll-mobile.md); o histórico desta etapa permanece abaixo.

### Behavior map
| ID | Behavior | Code (path:line) | Test (path:line) | Status |
|----|----------|------------------|------------------|--------|
| B1 | Sair tem o mesmo fundo/hover das outras respostas. | src/features/showcase/components/views/ChoiceButton.tsx:4 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:17; probe: fundo antes/depois do hover | done |
| B2 | Nome inteiro na primeira linha; tempo/status abaixo, sem disputar espaço com o nome. | src/features/showcase/components/ConversationList.tsx:27 | src/features/showcase/components/tests/ConversationList.test.tsx:49; probe: 20 conversas com scrollbar | done |
| B3 | Opções usam 0.95em, como a mensagem; ícone usa 1em do texto da opção. | src/features/showcase/components/views/ChoiceButton.tsx:6 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:17; probe: tamanhos computados | done |
| B4 | Usuário aparece antes da digitação; controles ocultos; fade e três pontos; mínimo de 1 s concorrente à API. | src/features/showcase/useShowcase.ts:194; src/features/showcase/components/TypingIndicator.tsx:1; src/features/showcase/components/ConversationPanel.tsx:87 | src/features/showcase/tests/ShowcasePage.test.tsx:325; src/features/showcase/tests/ShowcasePage.test.tsx:351; src/features/showcase/components/tests/ShowcaseLayout.test.tsx:32 | done |
| B5 | Rejeição remove preview e mantém formulário; rede incerta/retry e conversas independentes preservam ações sem duplicação. | src/features/showcase/useShowcase.ts:109; src/features/showcase/useShowcase.ts:194; src/features/showcase/components/ConversationPanel.tsx:108 | src/features/showcase/tests/ShowcasePage.test.tsx:151; src/features/showcase/tests/ShowcasePage.test.tsx:190; src/features/showcase/tests/ShowcasePage.test.tsx:368; src/features/showcase/tests/ShowcasePage.test.tsx:391 | done |
| B6 | Só mensagens recém-recebidas animam em 400 ms, escala .99 → 1.02 → 1; histórico não anima; opções têm fade de 400 ms. | src/features/showcase/useShowcase.ts:74; src/features/showcase/useShowcase.ts:125; src/features/showcase/useShowcase.ts:229; src/features/showcase/components/ConversationPanel.tsx:78; src/styles.css:25 | src/features/showcase/tests/ShowcasePage.test.tsx:101; src/features/showcase/tests/ShowcasePage.test.tsx:284; src/features/showcase/tests/ShowcasePage.test.tsx:391; probe: 31 mensagens sem animação ao reabrir | done |
| B7 | Clínica usa dados da API com negrito, emojis, blocos, recuo e dias fechados; não interpreta Markdown externo. | src/features/showcase/components/views/ViewControls.tsx:21; src/features/showcase/components/views/ViewControls.tsx:100 | src/features/showcase/components/tests/ViewControls.test.tsx:19; src/features/showcase/components/tests/ViewControls.test.tsx:38 | done |
| B8 | Abrir vai ao final; atualização acompanha quem já estava no final; leitura antiga mantém posição. | src/features/showcase/components/ConversationPanel.tsx:35 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:45; probe: distância ao final = 0 ao abrir/reabrir | done |
| B9 | Encerrada fica à direita do tempo; cartão de encerramento tem hover de escala/sombra e botão tem feedback. | src/features/showcase/components/ConversationList.tsx:28; src/features/showcase/components/ConversationPanel.tsx:102 | src/features/showcase/components/tests/ConversationList.test.tsx:49; src/features/showcase/tests/ShowcasePage.test.tsx:300; probe: mesma linha e hover scale 1.02 | done |

### File map
| File | Role | Change |
|------|------|--------|
| src/features/showcase/useShowcase.ts | hook | Preview efêmero, espera mínima concorrente, identificação de mensagens novas e isolamento por conversa. |
| src/features/showcase/components/ConversationPanel.tsx | component | Ordem das mensagens/digitação, controles ocultos preservando formulário, animação condicionada, scroll e hover de encerramento. |
| src/features/showcase/components/ConversationList.tsx | component | Nome em linha própria; tempo/status abaixo, Encerrada à direita do tempo. |
| src/features/showcase/components/TypingIndicator.tsx | component | Status acessível, fade e três pontos animados. |
| src/features/showcase/components/views/ChoiceButton.tsx | component | Remove distinção de hover de Sair; reduz texto/ícone; fade de entrada. |
| src/features/showcase/components/views/ViewControls.tsx | component | Clínica em HTML semântico, emojis e negrito; animação só em recebimento. |
| src/styles.css | styles | Tokens/keyframes específicos do chat; remove token de hover vermelho. |
| src/features/showcase/tests/ShowcasePage.test.tsx | test | Limites de tempo, ordem, resposta lenta, retry, deduplicação, independência e histórico sem replay. |
| src/features/showcase/components/tests/ShowcaseLayout.test.tsx | test | Controles ocultos, ordem, estabilidade dos elementos e scroll. |
| src/features/showcase/components/tests/ConversationList.test.tsx | test | Tempo/status no grupo abaixo do nome; mantém cobertura da expansão exclusiva. |
| src/features/showcase/components/tests/ViewControls.test.tsx | test | Formatação da clínica e dias não consecutivos. |
| .agents/context/contexto-front.md | documentation | Registra apresentação e comportamentos aprovados nesta continuação. |
| .agents/plans/completed/showcase-mensagens.md | documentation | Ledger e decisões da continuação. |
| .agents/reports/completed/showcase-mensagens.md | documentation | Rastreabilidade e validação. |

Decisions:
- Preview separado da transcrição aceita | imediato e removível em rejeição | rejeitado: persistir antes de saber o resultado.
- Promise.allSettled com requisição e timer concorrentes | API inicia imediatamente; respostas lentas não ganham outro segundo | rejeitado: atrasar o envio ou esperar mais 1 s depois da resposta.
- Controles ocultos mantendo montagem | formulário conserva valores ao rejeitar | rejeitado: desmontar todo ViewControls durante envio.
- Chaves de mensagens conhecidas + flags efêmeras por conversa | só recebimentos novos animam; seleção limpa flags do histórico | rejeitado: animação indiscriminada em todo mount ou flags persistidas no storage.
- Scroll por abertura/atualização, acompanhando apenas quem está até 40 px do final | histórico abre no final e leitura antiga não salta | rejeitado: forçar scroll em todo rerender.
- HTML semântico para a clínica | negrito/estrutura sem dependência nem interpretação de conteúdo externo | rejeitado: parser Markdown ou dados fixos do exemplo.
- Tokens de chat reutilizam fade-in e easing existentes | ajustes específicos sem alterar animações dos painéis | rejeitado: dependências novas ou mudanças nos gráficos.
- Working tree anterior preservado; sem branch/commit/push.

Obstacles:
- Quatro testes temporais travaram com user-event e fake timers | interação aguardava tarefas do relógio simulado | fireEvent com act somente nos testes de fronteira temporal; demais testes seguem com user-event | todos os specs passaram.
- Espera assíncrona padrão de 1 s era igual ao novo mínimo visual | limite do harness | timeout de findBy de 2,5 s restrito ao arquivo, restaurado após cada teste; cenário longo de reserva em 10 s | testes de rejeição, reserva e retry passaram.
- Probe inicial: arredondamento subpixel do SVG e fixtures incompletos (revisão/metadados) | instrumentação local | tolerância de 0,05 px para ícone e fixtures corrigidos | probe final sem erros.
- Pasta dist já bloqueada desde tarefa anterior | ambiente | build em saída alternativa permitida, sem alterar permissões/configuração | TypeScript e Vite passaram.

Checks:
- `npm test -- src/features/showcase/tests/ShowcasePage.test.tsx src/features/showcase/components/tests/ConversationList.test.tsx src/features/showcase/components/tests/ShowcaseLayout.test.tsx src/features/showcase/components/tests/ViewControls.test.tsx --maxWorkers=2` -> 23/23 testes na etapa anterior ao novo teste de scroll; histórico sem replay e ajustes de animação incluídos.
- `npm test -- src/features/showcase/components/tests/ShowcaseLayout.test.tsx` -> 3/3, incluindo novo scroll; total de 24 testes distintos desta área validados.
- Final: `npm run build -- --outDir C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/kenko-showcase-final` -> TypeScript e Vite passaram, 463 módulos.
- Lint -> indisponível: projeto sem configuração/script.
- Full suite -> não executada nesta continuação: alteração restrita à feature Showcase, sem infraestrutura de testes/API/estado compartilhado entre features; revisão executa conforme skill.
- `git diff --check` -> passou.
- Probe Chrome: 320/375/768/1440 px; 20 conversas com scrollbar; nome inteiro e metadados abaixo; Encerrada à direita do tempo; opções 14,1588 px, ícone 14,1562 px; Sair sem mudança de fundo no hover.
- Probe Chrome: preview antes de digitação, três pontos e controles ocultos; resposta rápida apresentada após 1063,7 ms; animação de mensagem em 400 ms com as três escalas; opções com fade de 400 ms.
- Probe Chrome: histórico de 31 mensagens sem animações ao reabrir e scroll no final; clínica com todos os rótulos em negrito; hover do encerramento com escala 1.02; movimento reduzido respeitado; zero erros.

Outside scope (not fixed): permissões de dist e configuração de lint; alterações da tarefa anterior mantidas.
Open: nenhuma pendência de produto. Rede substituída por fixtures; API real não exercitada. Chrome headless usa fontes de fallback: layout inspecionado sem comparação pixel a pixel.

Evidências: `C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1feaf-64d2-7111-8a02-b724740661cc/showcase-followup-check.mjs`, `showcase-followup-validation.json` e `showcase-followup-{1440,768,375}.png`.
