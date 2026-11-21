# Aviso de conexão no Showcase

Objetivo: posicionar o aviso de resultado incerto após as opções, sem card próprio.

- B1: falha de conexão mostra aviso e recuperação após todas as opções, sem fundo/sombra; demais avisos e erros de formulário conservados. Teste: ShowcaseLayout.test.tsx, aviso incerto após opções; aviso geral existente.
- B2: Reenviar e Atualizar estado continuam enviando o id correto e ficam desabilitados durante envio. Teste: ShowcaseLayout.test.tsx, aviso incerto após opções.
- B3: ação pendente restaurada ao reabrir a página mantém aviso de recuperação, mesmo sem notificação em memória; GET com falha ou sucesso não apaga a recuperação; reenvio idêntico confirmado remove bloqueio/aviso. Teste: ShowcasePage.test.tsx, restaura recuperação de ação pendente após reabrir.

Decisão: separar apresentação do aviso incerto das demais notificações; não alterar estado, API nem recuperação de ações pendentes.
Risco: jsdom não valida pixels; conferir utilitários de apresentação no diff. Mudanças anteriores preservadas.
