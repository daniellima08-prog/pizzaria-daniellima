// Testes do montarPedido (V8, refatoração SRP): agora testável sem HTTP nem banco.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { montarPedido, problemaNoTroco } = require('../src/services/montarPedido');
const { SABORES, TAXA_ENTREGA } = require('./dadosExemplo');

const corpo = {
  nome: '  Maria  ',
  telefone: '(85) 98888-1111',
  tipo: 'entrega',
  endereco: ' Rua das Flores, 120 ',
  total: 100, // adulterado: deve ser ignorado
  formaPagamento: 'dinheiro',
  trocoPara: 10000,
  itens: [{ saborId: 1, tamanho: 'G', quantidade: 1, precoUnitario: 1 }]
};

test('monta o pedido com preço e total do servidor, ignorando os do cliente', () => {
  const pedido = montarPedido(corpo, SABORES, TAXA_ENTREGA);
  assert.equal(pedido.total, 5500);
  assert.equal(pedido.itens[0].precoUnitario, 5000);
  assert.equal(pedido.itens[0].nome, 'Calabresa');
});

test('limpa espaços e normaliza o telefone', () => {
  const pedido = montarPedido(corpo, SABORES, TAXA_ENTREGA);
  assert.equal(pedido.nome, 'Maria');
  assert.equal(pedido.endereco, 'Rua das Flores, 120');
  assert.equal(pedido.telefone, '5585988881111');
});

test('na retirada o endereço vira null, mesmo se enviado', () => {
  const pedido = montarPedido({ ...corpo, tipo: 'retirada' }, SABORES, TAXA_ENTREGA);
  assert.equal(pedido.endereco, null);
  assert.equal(pedido.taxa, 0);
});

test('V8: guarda forma de pagamento e troco em dinheiro', () => {
  const pedido = montarPedido(corpo, SABORES, TAXA_ENTREGA);
  assert.equal(pedido.formaPagamento, 'dinheiro');
  assert.equal(pedido.trocoPara, 10000);
  assert.equal(problemaNoTroco(pedido), null);
});

test('V8: troco menor que o total devolve 400', () => {
  const pedido = montarPedido({ ...corpo, trocoPara: 5000 }, SABORES, TAXA_ENTREGA);
  assert.equal(problemaNoTroco(pedido).status, 400);
});

test('V8: no pix o troco não é guardado (necessidade)', () => {
  const pedido = montarPedido({ ...corpo, formaPagamento: 'pix' }, SABORES, TAXA_ENTREGA);
  assert.equal(pedido.trocoPara, null);
});
