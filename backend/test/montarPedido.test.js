// Testes do montarPedido (V8, refatoração SRP): agora testável sem HTTP nem banco.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { montarPedido } = require('../src/services/montarPedido');
const { SABORES, TAXA_ENTREGA } = require('./dadosExemplo');

const corpo = {
  nome: '  Maria  ',
  telefone: '(85) 98888-1111',
  tipo: 'entrega',
  endereco: ' Rua das Flores, 120 ',
  total: 100, // adulterado: deve ser ignorado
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
