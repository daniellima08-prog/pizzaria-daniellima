# Issue: Forma de pagamento (informativa)

> Copie este texto ao criar a issue no GitHub (aba Issues → New issue).

**Objetivo:** o cliente informa como vai pagar (Pix, dinheiro ou cartão na entrega/retirada) e, se for dinheiro, para quanto precisa de troco. O sistema NÃO recebe pagamento online.

**Critérios de aceite**
- [ ] O formulário tem as 3 formas; o campo de troco só aparece para dinheiro.
- [ ] Sem forma de pagamento → 400. Forma inexistente → 400.
- [ ] Troco menor que o total → 400. Troco é ignorado em Pix e cartão.
- [ ] A forma e o troco ficam gravados no pedido (migration nova, sem editar as antigas).
- [ ] A mensagem do WhatsApp mostra a forma de pagamento.
- [ ] Nenhum dado de cartão é pedido ou guardado.
- [ ] Testes calculados à mão: troco de R$ 100,00 para pedido de R$ 55,00 é aceito; troco de R$ 10,00 é recusado.
