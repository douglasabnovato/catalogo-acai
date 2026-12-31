# Histórico do README

## Estado e próximos passos, conferido em 12/12/2026

Trecho que saiu do README em 28/12/2026, sem mudança no texto, fora o nível do título e os caminhos dos links.

No ar em https://catalogo-acai.vercel.app (`curl -sI` → HTTP 200 em 12/12/2026). Nível Vitrine (N2): 11 de 12 critérios atendidos, Finalizado: sim. Falta, com o responsável, conferir visitas no painel do GoatCounter, cuja conta responde desde 25/12 (#7). Alertas do Dependabot abertos: 0 em 26/12/2026. A correção dos 3 de 25/12/2026, todos de desenvolvimento, chegou à `main`: o nº 23 (`minimatch`, baixo, desde 06/12/2026), o nº 24 (`cross-spawn` 7.0.6, alto, desde 10/12/2026, corrigido na 7.1.0) e o nº 25 (`cross-spawn`, alto, desde 13/12/2026, corrigido na 7.1.1). Antes, alertas abertos: 0 em 18/11/2026 (os 16 de 16/11/2026 foram corrigidos pelos PRs #45 e #47, já na `main`). A `main` exige os jobs `build-and-test` e `e2e` verdes.

**O que foi feito**

- O site avisa que é demonstração no cardápio, antes do envio e depois dele (25/12/2026, #3).
- Cartão com título, descrição e imagem ao compartilhar o link, cache longo só nos arquivos com hash no nome e cabeçalhos básicos de segurança, com teste em `e2e/publicacao.pw.ts` (25/12/2026). Valem no site depois da publicação.
- Com um diálogo aberto, o cardápio atrás dele fica inerte (`inert`): sem foco e fora da árvore de acessibilidade. O axe passa a contar os itens que não decide sozinho (`incomplete`), com o contraste medido no teste (ciclo de 18/11/2026, #34; na sprint-19 pelo PR #51, na `main` desde 19/11/2026).
- Capturas do site publicado no topo do README: cardápio a 375 px e checkout a 1280 px, com dados fictícios (#53).
- Link do site no topo do README (#56, PR #67, na sprint de 11/12/2026).
- Busca por nome no cardápio (#17, PR #62, na `main` em 07/12/2026).
- LCP medido de novo no site publicado depois da sprint-19: mediana 1,22 s (ciclo de 18/11/2026, #37).
- Regra do Dependabot no README, seção "Dependências" (ciclo de 18/11/2026, #20).

- Alertas do Dependabot ligados pelo responsável em 16/11/2026: 15 dos 16 corrigidos só no `package-lock.json`, sem versão maior (PR #45); o `minimatch` do `typescript-eslint` saiu com a versão menor 8.73.0 do `typescript-eslint` (PR #47, #44).
- axe (WCAG A e AA) no navegador, no celular e no desktop, e percurso só com teclado: `e2e/acessibilidade.pw.ts` (ciclo de 16/11/2026, #18).
- Botões do carrinho e fechar do montador com 44×44 px, com teste: `e2e/alvos.pw.ts` (ciclo de 16/11/2026, #31).
- Falhas testadas no navegador: formulário com erro, carrinho vazio e link de reserva com a nova aba bloqueada: `e2e/falhas.pw.ts` (ciclo de 16/11/2026).
- `.github/dependabot.yml` para npm e GitHub Actions (#20) e `vercel.json` com o build (ciclo de 16/11/2026).
- `MVP.md` revisto contra a régua: o critério 9 volta a Parcial enquanto os alertas do Dependabot estão desligados (ciclo de 16/11/2026).
- GoatCounter ligado ao código `douglasabnovato`, só no site publicado (PR #30).
- Fluxo principal no navegador com Playwright e job `e2e` no CI (PR #30).
- Forma de pagamento (Pix, cartão ou dinheiro), troco validado e observação no pedido (PR #22).

**O que queremos fazer**

- Do responsável: fechar a #32 (alertas ligados, 0 abertos em 18/11/2026) e a #21 (proteção da `main` com `build-and-test` e `e2e`), criar a conta do GoatCounter com o código `douglasabnovato` (#7), chamar uma pessoa para testar o fluxo (#16) e decidir os PRs do Dependabot de versão maior (#50).
- Do código (próximos passos): Lighthouse no CI com orçamento de LCP (#19). Em 12/12/2026 há 2 issues `proximo-passo` abertas, a #19 e a #53, que fecha quando a sprint chegar à `main`.
- Com o responsável: levar à `main` a correção dos alertas nº 23 (`minimatch` 11.0.10), nº 24 e nº 25 (`cross-spawn` 7.1.2). Eles fecham no GitHub nesse momento.
