# Showcase e troca de tema — ajustes finais

Objetivo: estabilizar a apresentação do Showcase e suavizar a troca de tema, preservando API e funcionalidades.
Base: mudanças anteriores permanecem no working tree; este plano registra apenas a continuação.

| ID | Comportamento | Teste |
| --- | --- | --- |
| B1 | Erros de nome/data aparecem uma vez, junto ao campo, inclusive sem fields na API; falhas gerais continuam visíveis. | ShowcasePage.test.tsx: validação local ao formulário; ShowcaseLayout.test.tsx: aviso geral |
| B2 | Nova conversa já exibe agora, inclusive enquanto a lista atualiza; não recebe status Indisponível por placeholder antigo. | ShowcasePage.test.tsx: criação com lista atrasada |
| B3 | Ocultar preserva horário/status das conversas restantes até a resposta atualizada; omissões reais continuam indicando indisponibilidade. | ShowcasePage.test.tsx: ocultação com lista atrasada e omissão |
| B4 | Encerrada fica à esquerda do horário na mesma linha de metadados. | ConversationList.test.tsx e probe |
| B5 | Encerramento estático e centralizado; somente Iniciar novo atendimento tem hover. | ShowcaseLayout.test.tsx e probe |
| B6 | Balão do bot e opções compartilham máximo de 26 rem e continuam fluidos em telas pequenas; mensagens do usuário preservadas. | ShowcaseLayout.test.tsx e probe 320–1440 px |
| B7 | Mensagens novas usam scale 1 → 1.02 → 1; histórico não repete animação. | ShowcasePage.test.tsx e probe |
| B8 | Troca de tema faz transição de cores na página inteira, sem mudar dados nem as transições dos componentes. | ThemeToggle.test.tsx e probe de snapshots |
| B9 | Tema respeita movimento reduzido, armazenamento bloqueado e último destino em cliques rápidos; fallback funcional sem API de transição. | ThemeToggle.test.tsx e AppHeader.test.tsx |
| B10 | Área de conversa mantém padding curto e igual nos lados esquerdo/direito, com ou sem scrollbar. | Probe de geometria 320–1440 px |
| B11 | Navegação do Dia mantém bloqueio durante saída/entrada e ignora avanço nesse intervalo; funcionalidade anterior preservada. | DayPage.test.tsx: relógio controlado após falha de corrida identificada na suíte completa |

Decisões: manter resumo anterior com keepPreviousData; agora como apresentação local apenas para ids recém-criados; só ocultar banner quando seus campos são tratados pelo formulário. Tema usa transição nativa do documento com fallback imediato, sem dependências e sem reconfigurar os hovers/fades de cada componente.
Arquivos novos: teste do ThemeToggle; este plano e relatório. Demais mudanças ficam no controlador/componentes/estilos existentes.
Riscos: duração/cores de tema exigem navegador; jsdom cobre seleção/persistência/ordenação e fallback. Redução de movimento dispensa o efeito visual.
