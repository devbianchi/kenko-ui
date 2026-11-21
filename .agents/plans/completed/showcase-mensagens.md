# Showcase — mensagens e apresentação

Objetivo: aplicar os seis ajustes solicitados preservando contratos, reenvios e dados da API.
Base: alterações da tarefa anterior já presentes no working tree; preservadas.

| ID | Comportamento | Teste |
| --- | --- | --- |
| B1 | Sair tem exatamente a apresentação das demais opções, inclusive no hover. | ShowcaseLayout.test.tsx + probe de estilo no navegador |
| B2 | Kenko BOT fica inteiro na primeira linha; tempo/status ficam abaixo, inclusive com scrollbar. | ConversationList.test.tsx + probe de geometria |
| B3 | Texto e ícone das opções acompanham o tamanho do texto das mensagens; demais estilos preservados. | ShowcaseLayout.test.tsx + probe de tamanho computado |
| B4 | Clique mostra imediatamente uma única entrada provisória do usuário, depois digitação com fade e três pontos; controles ficam ocultos; resposta só aparece após no mínimo 1 s. | ShowcasePage.test.tsx: resposta rápida/lenta, ordem e mínimo |
| B5 | Rejeição remove entrada provisória e conserva formulário; falha incerta/reenvio preservam ação, sem duplicar mensagens; conversas mantêm seus próprios estados. | ShowcasePage.test.tsx: rejeição, rede/retry, alternância e duplo clique |
| B6 | Apenas mensagens recém-recebidas entram em 400 ms com scale 0.99 → 1.02 → 1; abrir/reabrir histórico não anima mensagens; opções usam fade-in de 400 ms; rerenders não repetem; movimento reduzido dispensa os efeitos. | ShowcaseLayout.test.tsx; ShowcasePage.test.tsx + probe CSS/identidade |
| B7 | Clínica usa nome/telefone/horários/especialidades reais, emojis e negrito nos rótulos, quebras e recuo; dias fechados mostram Fechado. | ViewControls.test.tsx: clínica formatada e agrupamento de dias |
| B8 | Abrir conversa vai ao final; novas mensagens acompanham quem já estava no final, sem deslocar leitura antiga. | ShowcaseLayout.test.tsx: scroll; probe com histórico longo |
| B9 | Cartão de encerramento e botão têm hover consistente; Encerrada aparece à direita do tempo abaixo do nome. | ConversationList.test.tsx; ShowcasePage.test.tsx: encerramento; probe de hover |

Decisões: preview efêmero separado da transcrição aceita; API iniciada imediatamente e mínimo visual concorrente de 1 s; controles ocultos conservando montagem do formulário; HTML semântico para formatação da clínica, sem interpretar Markdown externo.
Arquivos novos: TypingIndicator (apresentação da digitação), ViewControls.test.tsx (formatação da clínica), plano/relatório desta continuação. Demais alterações permanecem nos componentes e controlador existentes.
Riscos: testes de resposta rápida usam relógio controlado para o limite exato de 1 s; estado provisório nunca contém nome/nascimento e não entra no histórico persistido antes de aceitação.
