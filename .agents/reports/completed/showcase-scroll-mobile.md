## Showcase — resolução de REVIEW-MOBILE-01

Status: corrigido e validado em 21/11/2026, por solicitação do usuário após a revisão. Não constitui uma segunda revisão independente.

Retorno atendido: `showcase-mensagens/B8` e scroll de `showcase-fade-conversas/B1`.

### Comportamentos

| ID | Resultado | Código | Evidência |
|---|---|---|---|
| REVIEW-MOBILE-01 | Abrir/reabrir alcança a mensagem recente no documento quando o painel cresce no celular; desktop conserva scroll interno. | src/features/showcase/components/ConversationPanel.tsx:60 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:58,86; Chrome mobile-latest-fixed-check.mjs |
| SCROLL-02 | Atualizações preservam leitura antiga; quem está perto da mensagem recente acompanha novas mensagens. | src/features/showcase/components/ConversationPanel.tsx:46,65 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:86; Chrome mobile-reading-fixed-check.mjs |
| SCROLL-03 | Abertura sem animação de rolagem; listener do documento removido ao desmontar. | src/features/showcase/components/ConversationPanel.tsx:57,70 | src/features/showcase/components/tests/ShowcaseLayout.test.tsx:86; Chrome reducedVisible=true |

Decisão: preservar a altura fluida do painel móvel. Com overflow, rolar o painel; sem overflow, usar a mensagem recente como alvo de scrollIntoView com behavior instant. Observar a rolagem do documento para não puxar visitantes que estão lendo mensagens antigas. Sem novas dependências ou alterações na API.

### Verificação

- Build: `npm run build -- --outDir C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1ffea-1c1e-7a22-8e30-9e8f185587df/kenko-ui-scroll-fixed` — TypeScript e Vite passaram, 465 módulos.
- Suíte final: `npm test -- --maxWorkers=2` — 26 arquivos, 220/220 testes, 272,77 s.
- Chrome, build atual e API interceptada: quatro larguras, 1440/768/375/320 px; fade de 150 ms, histórico sem replay e zero erros JS.
- Reprodução antes da correção: 320 × 1000, scrollY=0; última mensagem em top=2848,94, bottom=2918,38, invisível.
- Após correção: scrollY=1918; mensagem em top=930,94, bottom=1000,38, visível. Probe aceita tolerância de 1 px para arredondamento subpixel do scroll do documento; a tentativa inicial com limite estrito identificou diferença de 0,375 px, não ausência de rolagem.
- Leitura antiga: scrollY permaneceu 0 antes/depois da resposta. Leitura no fim: mensagem nova visível, bottom=1000,13. Movimento reduzido: reabertura visível, sem rolagem animada.
- Lint indisponível: projeto sem configuração/script. API real e comparação pixel a pixel não exercitadas.

Artefatos: `C:/Users/Pichau/.codex/visualizations/2026/11/21/01a1ffea-1c1e-7a22-8e30-9e8f185587df/`: `mobile-latest-fixed-check.mjs`, `mobile-latest-fixed-validation.json`, `mobile-latest-fixed.png`, `mobile-reading-fixed-check.mjs`, `mobile-follow-reading-fixed-validation.json`.

### Organização e histórico

Sete planos e oito relatórios da revisão movidos para `.agents/plans/completed/` e `.agents/reports/completed/`; referências de arquivo atualizadas. Este relatório fecha a pendência, e os relatórios de mensagens/fade recebem complementos com a nova evidência. O parecer original da revisão permanece histórico, com link para esta resolução. O plano de integração e os relatórios anteriores de outros escopos permanecem em seus locais.

Commits organizados por movimento compartilhado, navegação, gráficos, carregamento, Showcase, correção do scroll, tema e documentação. Merge solicitado somente local, com --no-ff; sem push e sem trailer de coautoria, conforme instruções do usuário.
