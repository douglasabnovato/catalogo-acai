# 🍔 Garagem Cardápio 

<div align="center">

[![Status do Projeto](https://img.shields.io/badge/STATUS-DEMONSTRA%C3%87%C3%83O-amber?style=for-the-badge)](https://github.com)
[![Tecnologias](https://img.shields.io/badge/React-Vite-blue?style=for-the-badge&logo=react)](https://react.dev)
[![Estilização](https://img.shields.io/badge/TailwindCSS-v4-cyan?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com)
[![Banco de Dados](https://img.shields.io/badge/Supabase-Database-green?style=for-the-badge&logo=supabase)](https://supabase.com)

*Aplicativo de autoatendimento digital (estilo totem/delivery) de demonstração, inspirado na Garagem Lanches, com cardápio imersivo, montador de açaí em camadas e checkout que abre o pedido pronto no WhatsApp.*

> **Site de demonstração.** O pedido não é preparado nem entregue, o WhatsApp é de teste e os preços são de exemplo.

**No ar:** [catalogo-acai.vercel.app](https://catalogo-acai.vercel.app). Escolha os lanches, monte o seu açaí em camadas e envie o pedido pelo WhatsApp.

<img src="./documentacao/imagens/cardapio-computador-2026-12-26.jpg" width="520" alt="Cardápio no computador: abas de categoria, aviso de site de demonstração, busca e os açaís de 300, 400, 500 e 700 ml com preço e o botão Montar copo">
<img src="./documentacao/imagens/cardapio-celular-2026-12-26.jpg" width="200" alt="Cardápio no celular, a 375 px: abas de categoria, aviso de demonstração, busca e os primeiros açaís">

<img src="./documentacao/imagens/checkout-computador-2026-12-26.jpg" width="520" alt="Checkout no computador: Seu pedido com 1 Esfirra Frango com Catupiry, total de R$ 9,50, campos de nome, telefone e endereço vazios e Pix selecionado">

*Capturas do site no ar em 26/12/2026, com preços de exemplo. Nenhum pedido foi enviado.*

<img src="./documentacao/imagens/aba-do-navegador-2026-12-31.png" width="444" alt="Aba do navegador com o G preto no quadrado amarelo ao lado do título Garagem Lanches, no tema claro e no tema escuro do Chrome">
<img src="./public/apple-touch-icon.png" width="90" alt="Ícone do atalho no iPhone: G preto sobre quadrado amarelo cheio">

*Ícone da aba no site no ar em 31/12/2026, no Chrome claro e no escuro. Ao lado, o arquivo do atalho do iPhone (180 × 180 px), ainda sem conferência num aparelho.*

</div>

---

## 🚀 Sobre o Projeto

O **Garagem Lanches** é uma solução completa de cardápio digital desenvolvida para modernizar o atendimento da lanchonete e açaí local. Inspirado nos padrões visuais dos grandes apps de fast-food (como McDonald's) e alinhado à identidade real do estabelecimento (parceria com a Rede Apogeu e copos personalizados), o sistema oferece uma experiência de usuário extremamente fluida, rápida e focada em conversão.

---

## 🎨 Identidade Visual e Inspiração

O projeto foi estruturado com base no material físico e promocional da lanchonete:
* **Paleta de Cores Imersiva:** Fundo grafite escuro premium (`#09090b`), detalhes vibrantes em **Amarelo Ouro** (`#FFC72C`) para chamadas de ação e preços, e tons de **Roxo Açaí** para a customização artesanal de copos.
* **Experiência Visual de Totem:** Carrossel de categorias fluido com ícones dedicados e cards limpos que separam produtos prontos para consumo de itens customizáveis.

---

## ✨ Principais Funcionalidades

* 📱 **Cardápio por Categorias:** Navegação rápida entre Açaís, Salgados, Sanduíches, Combos, Sucos/Vitaminas e itens Para Casa.
* 🥣 **Construtor de Açaí Artesanal:** Modal interativo com 3 acompanhamentos inclusos, adicionais a partir do 4º com preço visível e adição opcional de Whey Protein.
* 🛒 **Carrinho Flutuante e Editável:** Acompanhamento em tempo real, com ajuste de quantidade e remoção de itens antes de enviar.
* 📋 **Checkout Inteligente:** Coleta de dados essenciais do cliente (Nome Completo, WhatsApp/Telefone, tipo de atendimento entre Entrega em Casa ou Retirada no Balcão, e Endereço com Referência).
* 💳 **Pagamento e observação:** O cliente escolhe Pix, cartão ou dinheiro (com "troco para", que não aceita valor menor que o total) e pode deixar uma observação. Tudo vai na mensagem do WhatsApp; o pagamento é feito com a loja.
* 🗄️ **Sem banco de dados:** O site publicado não grava pedidos (decisão de 25/12/2026). O código tem uma integração opcional com o Supabase, desligada.
* 💬 **Disparo via WhatsApp:** Formatação automática de uma mensagem limpa e profissional contendo todos os dados do cliente e os itens do pedido, abrindo num WhatsApp de teste.
* 🎉 **Tela de Sucesso e Reset:** Feedback visual após o envio do pedido e retorno imediato ao cardápio pronto para novos atendimentos.

---

## 🛠️ Tecnologias Utilizadas

Este projeto foi construído utilizando tecnologias modernas de desenvolvimento web:

* **React 19** + **TypeScript** (Desenvolvimento de componentes tipados)
* **Vite** (Empacotador de alta performance)
* **Tailwind CSS v4** (Estilização utilitária avançada)
* **Lucide React** (Biblioteca de ícones modernos)
* **Supabase** (integração opcional, desligada no site: banco de dados com políticas de segurança RLS)
* **Vitest** + **Testing Library** (testes de regras e tela)
* **Playwright** + **axe** (testes no navegador: fluxo, falhas, acessibilidade, alvos de toque e publicação)

---

## ▶️ Como executar

```bash
npm ci
cp -n .env.example .env  # preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (opcional)
npm run dev              # http://localhost:5173
npm run lint
npm test                 # testes Vitest
npm run build            # gera o build em docs/
npx playwright install chromium   # só na primeira vez
npm run test:e2e         # testes Playwright sobre o build (porta 4182; outra com PW_PORT)
```

O `@axe-core/playwright` exige Node 22.12 ou mais novo.

Sem o `.env`, o cardápio funciona e envia os pedidos só pelo WhatsApp.

### Dependências

O `.github/dependabot.yml` abre PRs semanais para npm e GitHub Actions (#20). Regra para mesclar:
- **patch e minor:** vêm agrupados num PR só (`patch-e-minor`); com `build-and-test` e `e2e` verdes, o responsável mescla.
- **versão maior:** só com revisão. Cada PR recebe a análise (o que muda, CI, risco) e o responsável decide; a triagem fica numa issue (#50).

### Supabase

Rode [documentacao/supabase-orders.sql](./documentacao/supabase-orders.sql) no SQL Editor. Ele cria a tabela `orders` com validações e deixa o site **apenas inserir** pedidos; a leitura fica restrita a usuários autenticados da loja, protegendo nomes, telefones e endereços dos clientes.

### Publicação

O site está na Vercel, com o build, o cache e os cabeçalhos definidos no `vercel.json`. O GitHub Pages está desligado. Detalhes em [documentacao/DEPLOY.md](documentacao/DEPLOY.md).

**Demonstração:** https://catalogo-acai.vercel.app

---

## 📊 Estado do MVP & Documentação

| Documento | Conteúdo |
|---|---|
| [documentacao/ANALISE.md](./documentacao/ANALISE.md) | Requisitos, diagnóstico, rubrica e BDD |
| [documentacao/ARQUITETURA.md](./documentacao/ARQUITETURA.md) | C4, FSD, modelo de dados e ADRs |
| [documentacao/MVP.md](./documentacao/MVP.md) | Estado do MVP: 11 de 12 critérios, N2, Finalizado: sim |
| [documentacao/PLANO-DE-ACAO.md](./documentacao/PLANO-DE-ACAO.md) | Tarefas de 27/09/2026 e ciclos de 03/11 e 16/11/2026 (pesquisa, produto e engenharia) |
| [documentacao/DEPLOY.md](./documentacao/DEPLOY.md) | Publicação na Vercel e passo a passo do responsável |
| [documentacao/AVALIACAO.md](./documentacao/AVALIACAO.md) | Evidências e achados de 30/10/2026 |
| [documentacao/PLANO-ESTRATEGICO.md](./documentacao/PLANO-ESTRATEGICO.md) | Plano vigente e execução |

| Momento | Nota MVP | Situação |
|---|---|---|
| Antes (27/09/2026) | 4,54 | Reprovado — carrinho sem remoção, adicionais cobrados sem aviso e modais inacessíveis |
| Depois (27/09/2026) | 8,48 | Aprovado |

---

## Estado e próximos passos (28/12/2026)

No ar em https://catalogo-acai.vercel.app. Nível Vitrine (N2): 11 de 12 critérios atendidos, Finalizado: sim. Critérios e medições: [documentacao/MVP.md](documentacao/MVP.md). Ciclos anteriores: [documentacao/HISTORICO.md](documentacao/HISTORICO.md).

- Do código: Lighthouse no CI com orçamento de LCP ([#19](https://github.com/douglasabnovato/catalogo-acai/issues/19)), limitar de onde o site carrega código ([#74](https://github.com/douglasabnovato/catalogo-acai/issues/74)), avisar se a loja está aberta ([#76](https://github.com/douglasabnovato/catalogo-acai/issues/76)) e migrar para o TypeScript 7 ([#57](https://github.com/douglasabnovato/catalogo-acai/issues/57)).
- Do responsável: conferir as visitas no painel do GoatCounter ([#7](https://github.com/douglasabnovato/catalogo-acai/issues/7)) e chamar uma pessoa para testar o fluxo ([#16](https://github.com/douglasabnovato/catalogo-acai/issues/16)).

**Onde está a documentação**

- [documentacao/MVP.md](documentacao/MVP.md): critérios, evidências e medições.
- [documentacao/PLANO-DE-ACAO.md](documentacao/PLANO-DE-ACAO.md): seção "Ciclo de 16/11/2026", com pesquisa, produto e engenharia.
- [documentacao/DEPLOY.md](documentacao/DEPLOY.md): publicação na Vercel e passo a passo do responsável.

## Licença

[MIT](LICENSE), para o código.
