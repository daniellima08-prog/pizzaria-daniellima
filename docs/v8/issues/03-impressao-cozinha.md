# Issue: Impressão da via da cozinha

> Copie este texto ao criar a issue no GitHub (aba Issues → New issue).

**Objetivo:** a cozinha imprime uma via de cada pedido numa impressora de cupom, sem dados pessoais do cliente.

**Critérios de aceite**
- [ ] Cada cartão do painel da cozinha tem o botão "Imprimir via".
- [ ] A via mostra só: número do pedido, hora (fuso de Fortaleza), tipo (ENTREGA/RETIRADA) e itens (quantidade, sabor, tamanho).
- [ ] A via NÃO mostra nome, telefone nem endereço, mesmo que viessem no pedido (ADR-009).
- [ ] Na impressão aparece só a via, com 80 mm de largura; na tela, a via fica escondida.
- [ ] Depois de imprimir ou cancelar, o painel volta ao normal.
- [ ] Testes calculados à mão: pedido nº 42 criado às 23:30 UTC → "Hora: 20:30"; 2 Calabresa G → "2x Calabresa (G)"; nome, telefone e endereço ausentes.
