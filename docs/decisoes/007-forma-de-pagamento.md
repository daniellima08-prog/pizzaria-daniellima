# ADR-007 - Forma de pagamento sem pagamento online

> Rascunho preparado com a IA. Revise com suas palavras.

## Contexto
O cardápio de referência mostra a forma de pagamento. O Seu João precisa saber se leva maquininha ou troco, mas o projeto não tem pagamento online.

## Alternativas
1. Pagamento online (cartão/Pix pelo site) com um provedor de pagamento.
2. Forma de pagamento só informativa, gravada no pedido, paga na entrega ou retirada.
3. Não registrar nada (o cliente avisa pelo WhatsApp).

## Decisão
Opção 2: colunas `forma_pagamento` (pix, dinheiro, cartao) e `troco_para_centavos` em `pedidos`, por uma migration nova (003). As formas ficam numa tabela de regras (`FORMAS_PAGAMENTO` em `services/regras.js`): uma forma nova é uma linha nova, sem mexer na validação.

## Consequências
* Melhora: o Seu João sabe como cada pedido será pago; nenhum dado de cartão passa pelo sistema (menos risco e nenhuma exigência de segurança de pagamento); o troco é validado (maior ou igual ao total).
* Piora: o pagamento não é garantido (o cliente pode mudar de ideia); não há confirmação de Pix; pedidos antigos ficam com a forma de pagamento vazia (NULL).
