# Carregamento compartilhado

Objetivo: reproduzir Carregando.png nos dois temas dentro de QueryState, sem alterar consultas.

| ID | Comportamento | Verificação |
|---|---|---|
| B1 | Consulta inicial pendente mostra marca, três barras e status acessível nos dois temas; layout cabe no celular. | QueryState.test.tsx: carregamento; inspeção Chrome claro/escuro/mobile. |
| B2 | Marca e barras pulsam; barras sobem/descem em sequência esquerda-direita; movimento reduzido desativa animações. | Inspeção Chrome das animações e preferência reduzida. |
| B3 | Dados ou erro encerram carregamento com fade-out de 150ms; resultado só aparece depois; movimento reduzido dispensa espera. | QueryState.test.tsx: saída, erro, movimento reduzido. |
| B4 | Dados existentes não são ocultados durante refetch; retorno ao carregamento cancela saída anterior; desmontagem limpa timer; consulta desabilitada permanece vazia. | QueryState.test.tsx: cache, retomada, desmontagem e idle. |

Arquivos: LoadingScreen.tsx (composição visual); QueryState.tsx (ciclo de saída); styles.css (tokens/keyframes); QueryState.test.tsx (comportamentos); contexto-front.md e guia-estilizacao.md (requisito aprovado); relatório carregamento.md (rastreabilidade).

Decisões: utilitários Tailwind e tokens existentes; animação CSS sem dependências; espera curta somente na saída de carregamento sem dados; não alterar FadeTransition para evitar animação adicional de entrada.
Riscos: jsdom não mede pixels/animações; complementar com navegador. Preservar alterações anteriores e os dois PNGs adicionados pelo usuário.

Refinamento B1 aprovado durante a implementação: reduzir composição em cerca de 20% e aproximar japonês e latim (margem 4px).

Refinamento B1/B2: opacidade base de 40% (antes 50%); pulse entre 35% e 50%.
