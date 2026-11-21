# Scale das mensagens do usuário
Objetivo: reutilizar a animação de mensagens do bot nas entradas novas do usuário.
- B1: envio mostra imediatamente entrada com o mesmo scale 100→102→100 de 400ms, respeitando movimento reduzido. Teste: ShowcasePage.test.tsx, entrada imediatamente; ShowcaseLayout.test.tsx, animação compartilhada.
- B2: confirmação, reenvio, restauração e reabertura não reanimam entradas existentes. Teste: ShowcasePage.test.tsx, reenvio e conversas independentes; ShowcaseLayout.test.tsx, histórico sem animação.
Decisão: reutilizar arriving/known e o token CSS existente; marcar a entrada no envio, antes de aceitar a resposta, sem novas dependências ou alterações de API.
Risco: manter a chave do preview ao confirmar, para não remontar a mensagem.
