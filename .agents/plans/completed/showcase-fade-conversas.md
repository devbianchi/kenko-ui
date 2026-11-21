# Fade entre conversas
Objetivo: suavizar a troca de conversa sem reanimar o histórico nem alterar requisições.
- B1: troca entre ids conserva conversa anterior durante saída de 150ms e entra em 200ms; controles do painel ficam inertes durante transição; destino abre no fim. Teste: ConversationTransition.test.tsx, troca com scroll.
- B2: atualizações no mesmo id não fazem fade; cliques rápidos exibem apenas o último destino; preferência reduzida dispensa animação; conversa vazia/inicial não acrescenta fade. Testes: ConversationTransition.test.tsx; ShowcasePage.test.tsx (conversas independentes).
Decisão: wrapper de feature reutilizando FadeTransition; preservar ConversationPanel e estrutura de grid responsivo; sem duplicar timers ou lógica compartilhada.
Risco: testes com clock falso precisam avançar a transição antes de inspecionar a conversa selecionada.
