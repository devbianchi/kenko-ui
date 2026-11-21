# Refinamento visual e movimento

Objetivo: corrigir Showcase e dar continuidade visual à navegação e aos indicadores sem alterar a API.

| ID | Comportamento observável | Teste previsto |
| --- | --- | --- |
| B1 | Mensagem do usuário ocupa o lado direito do painel; bot e respostas conservam largura e lado esquerdo, inclusive com texto longo. | ShowcaseLayout.test.tsx: geometria em navegador e conteúdo acessível |
| B2 | Sair usa a mesma resposta visual, hover vermelho claro, envio e bloqueio preservados. | ShowcasePage.test.tsx: sair; ShowcaseLayout.test.tsx: saída bloqueada |
| B3 | Trocar de página faz saída e entrada sequenciais, sem duas páginas interativas; voltar e navegação rápida terminam na última rota. | PageTransition.test.tsx: navegação, histórico e interrupção |
| B4 | Barras crescem da origem, linhas são desenhadas e pontos/heatmap aparecem; dados, zeros e tooltips permanecem corretos. | Motion.test.tsx; AnalyticsCharts.test.tsx; BarCharts.test.tsx |
| B5 | KPIs de Analytics e Dia entram suavemente e rerenders comuns não reiniciam animações. | Motion.test.tsx; testes das páginas |
| B6 | Mês e ano na Home mantêm valores anteriores durante saída e mostram novos após entrada; resposta lenta não troca números abruptamente. | HomePage.test.tsx: resposta atrasada e mudança de ano; FadeTransition.test.tsx |
| B7 | Lista e chat cabem no contêiner; mensagens têm espaço inferior mesmo com scroll. | ShowcaseLayout.test.tsx; inspeção de layout em navegador |
| B8 | Só um menu de ocultar fica aberto; alternar, fechar e ocultar preservam seleção/histórico. | ConversationList.test.tsx: expansão exclusiva e ocultação |
| B9 | Movimento reduzido dispensa animações; atualização rápida e desmontagem cancelam timers pendentes. | FadeTransition.test.tsx; Motion.test.tsx |
| B10 | Ao entrar/sair da Home, o espaço entre cabeçalho e conteúdo permanece o da página exibida até sua saída terminar. | PageTransition.test.tsx: espaçamento durante navegação; verificação em navegador |
| B11 | Navegação entre dias tem um único fade, com setas bloqueadas durante a troca e liberadas ao final. | DayPage.test.tsx: avança e volta um dia; navegador: uma transição ancestral |
| B12 | A duração depende do tamanho do eixo (2 ms/px, limites 400–1600 ms, reduzida em 150 ms conforme ajuste final); barras iniciam juntas na mesma velocidade, menores param antes, inclusive empilhadas e colunas. | Motion.test.tsx: eixo medido e durações proporcionais; navegador: frentes iguais antes da primeira parada |

Decisões: generalizar o fade já usado por MonthTransition; congelar localização junto do outlet durante saída; animar geometria com tokens CSS e chaves por conteúdo, sem dependências. Home aguarda dados reais antes do fade.
Refinamentos solicitados durante a implementação: espaçamento da Home pertence ao snapshot; remover fade próprio do Dia; restaurar navegação com saída de 150 ms/entrada de 200 ms; KPIs em 400 ms com cubic-bezier(0.4, 0, 0.2, 1); barras com velocidade linear comum e duração proporcional à distância; linhas com duração relativa ao eixo e curva suave.
Arquivos novos: FadeTransition (sequenciamento compartilhado), PageTransition (snapshot de rota), motion (configuração de entrada), testes dedicados. Arquivos existentes mantêm responsabilidades.
Riscos: jsdom não mede pixels; verificar geometria em navegador disponível. Snapshots de rota precisam manter parâmetros e pesquisas coerentes. Respostas antigas não podem substituir períodos mais recentes.
