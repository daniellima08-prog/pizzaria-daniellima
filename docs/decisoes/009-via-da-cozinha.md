# ADR-009 - Dados da via impressa da cozinha

> Rascunho preparado com a IA. Revise com suas palavras.

## Contexto
A cozinha quer uma via em papel de cada pedido (impressora de cupom, 80 mm). Papel não se apaga: a via pode ficar no balcão, no lixo ou com o entregador, e a anonimização de 30 dias (ADR-001) não alcança o papel.

## Alternativas
1. Via com tudo (nome, telefone, endereço, total): mais completa, mas leva dados pessoais para um papel que ninguém controla.
2. Via só com o que a cozinha usa para preparar: número, hora, tipo (entrega ou retirada) e itens.
3. Gerar a via no servidor (PDF): mais controle do layout, mas exige biblioteca nova e mais código.

## Decisão
Opção 2, gerada no navegador com `window.print()` e CSS de impressão (`@media print`), sem biblioteca nova. A regra do que entra na via fica numa função pura (`frontend/via.js`), testada no Node (`backend/test/via.test.js`): mesmo que o pedido tivesse nome, telefone ou endereço, eles não entram. O painel da cozinha já não recebe esses dados do servidor (V5), então a via não tem como vazá-los.

## Consequências
* Melhora: princípio da necessidade (LGPD, Art. 6º, III) também no papel; nada para instalar; funciona com qualquer impressora configurada no computador da cozinha.
* Piora: o entregador não tem o endereço na via (usa a mensagem do WhatsApp ou o admin); o navegador mostra a janela de impressão a cada via (não imprime sozinho); o layout depende do navegador e da impressora.
