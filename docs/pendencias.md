# Pendências

Itens da revisão do passo 8 da V3 (ver `docs/prompts.md`, linha 009) e o que surgiu na V4.

## Resolvidos na V4

| # | Pendência (V3) | Como foi resolvida |
| :-: | --- | --- |
| 3a | Pedidos ficavam só na memória | Pedidos gravados no MySQL (tabelas `pedidos` e `itens_pedido`) |
| 4 | Sem limite de itens por pedido | Máximo de 20 itens (`MAXIMO_ITENS` em `services/regras.js`) → 400 |
| 5 | Corpo grande demais devolvia 500 | Tratamento de `entity.too.large` → 413 no `app.js` |
| 6 | `saborId` como texto devolvia 404 | `saborId` precisa ser inteiro positivo → 400 |
| 7 | Telefone aceitava números impossíveis | DDD de 11 a 99 sem zero e celular começando com 9 |
| 8 | `calcularTotal` aceitava `saborId` ou `id` | Só `saborId`; lista de sabores e taxa passadas por parâmetro |

## Ainda pendentes

| # | Pendência | Gravidade | Quando resolver | Motivo |
| :-: | --- | :-: | :-: | --- |
| 10 | Anonimização depende de alguém rodar o comando ou clicar no botão do admin toda semana | Média | Futuro | O botão existe desde a V6; falta uma tarefa agendada (ADR-001). |
| 11 | Entre ler o cardápio e gravar o pedido, um sabor pode ficar esgotado | Baixa | Futuro | Desde a V6 o admin muda a disponibilidade; o intervalo é de milissegundos e o pedido aceito nele é aceitável. |
| 12 | "Quebre e conserte" da V6 com um colega | — | Com a turma | Depende de outra pessoa sabotar o projeto. |
| 13 | Senha única do admin e da cozinha (sem usuários individuais) | Média | Futuro | Limites no ADR-005. |
| 14 | Limite de requisições fica na memória (zera ao reiniciar; não vale entre várias instâncias) | Baixa | Futuro | Suficiente para um servidor só; com várias instâncias, usar um armazenamento compartilhado. |
| 15 | Cold start do plano gratuito do Render | Baixa | Futuro | Plano pago ou aceitar a espera (docs/publicacao.md). |
| 16 | Horário de funcionamento é o mesmo para todos os dias (sem domingo ou feriado diferente) | Baixa | Futuro | Limite registrado no ADR-008. |
| 17 | Pagamento é só informativo (sem Pix ou cartão online) | Baixa | Futuro | Decisão do ADR-007: pagamento online exige provedor e cuidados extras de segurança. |
| 18 | A via da cozinha abre a janela de impressão a cada pedido (não imprime sozinha) | Baixa | Futuro | Limite do navegador (ADR-009); impressão automática exigiria um programa instalado na cozinha. |
| 19 | Pull Requests das evoluções da V8 revisados por um colega | — | Com a turma | Depende de outra pessoa; os branches e as issues estão prontos. |
