# Pendências

Itens encontrados na revisão do passo 8 da V3 (ver `docs/prompts.md`, linha 009)
que foram adiados de propósito. Os itens 1 e 2 da revisão foram corrigidos na V3.

| # | Pendência | Gravidade | Quando resolver | Motivo |
| :-: | --- | :-: | :-: | --- |
| 3 | Pedidos ficam na memória sem limite, e não há limite de requisições por cliente | Média | V4 (memória) e V7 (requisições) | A V4 leva os pedidos para o banco; o limite de requisições só importa quando o sistema estiver na internet. |
| 4 | Não há limite para a quantidade de itens por pedido | Baixa | V4 | Ajuste simples na validação, junto com a revisão do código na V4. |
| 5 | Corpo grande demais (acima de 100 KB) devolve 500 em vez de 413 | Baixa | V4 | Só muda o código de erro; o pedido já é recusado. |
| 6 | `saborId` enviado como texto devolve 404 em vez de 400 | Baixa | V4 | Na V4 os ids passam a vir do banco, bom momento para definir o tipo. |
| 7 | Telefone aceita números impossíveis (ex.: DDD 00) | Baixa | V4 | Validação extra simples; não afeta o cálculo nem a segurança. |
| 8 | `calcularTotal` aceita `saborId` ou `id` e repete validações | Baixa | V4 | Limpeza de código; o comportamento atual está correto. |
