# ADR-002 - Dados do cliente dentro da tabela de pedidos

> Rascunho preparado com a IA a partir do `docs/seguranca-lgpd.md`. Revise com suas palavras.

## Contexto
Na V4, o nome, o telefone e o endereço do cliente passam a ser gravados no banco. Era preciso decidir onde guardar esses dados.

## Alternativas
1. Uma tabela `clientes` separada, ligada aos pedidos (um cadastro por pessoa).
2. Os dados do cliente como colunas da própria tabela `pedidos`, repetidos a cada pedido.

## Decisão
Opção 2: os dados ficam em `pedidos`. O sistema não precisa de um cadastro permanente de clientes para preparar e entregar um pedido (princípio da necessidade). Guardar por pedido também facilita a anonimização de 30 dias do ADR-001: cada pedido é anonimizado sozinho, sem um cadastro central que continue existindo.

## Consequências
* Melhora: guarda menos dados pessoais; não forma um histórico de consumo por pessoa; a anonimização é simples (um `UPDATE` em `pedidos`).
* Piora: o mesmo cliente tem os dados repetidos em vários pedidos; não dá para fazer "programa de fidelidade" ou "pedir de novo" sem mudar o modelo; um pedido de eliminação precisa achar os pedidos pelo telefone.
