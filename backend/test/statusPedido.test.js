// Testes da regra de transição de status (V5). Rodar com: npm test
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { proximoStatus, validarTransicao } = require('../src/services/statusPedido');

test('caminho da entrega: novo -> em_preparo -> pronto -> entregue', () => {
  assert.equal(proximoStatus('novo', 'entrega'), 'em_preparo');
  assert.equal(proximoStatus('em_preparo', 'entrega'), 'pronto');
  assert.equal(proximoStatus('pronto', 'entrega'), 'entregue');
  assert.equal(proximoStatus('entregue', 'entrega'), null);
});

test('caminho da retirada termina em "retirado"', () => {
  assert.equal(proximoStatus('pronto', 'retirada'), 'retirado');
  assert.equal(proximoStatus('retirado', 'retirada'), null);
});

test('transição válida não tem erro', () => {
  assert.equal(validarTransicao('novo', 'em_preparo', 'entrega'), null);
});

test('pular etapa devolve 409', () => {
  assert.equal(validarTransicao('novo', 'pronto', 'entrega').status, 409);
});

test('voltar devolve 409', () => {
  assert.equal(validarTransicao('pronto', 'em_preparo', 'entrega').status, 409);
});

test('pedido finalizado não muda mais (409)', () => {
  assert.equal(validarTransicao('entregue', 'novo', 'entrega').status, 409);
});

test('retirada não pode virar "entregue" (409)', () => {
  assert.equal(validarTransicao('pronto', 'entregue', 'retirada').status, 409);
});

test('status que não existe devolve 400', () => {
  assert.equal(validarTransicao('novo', 'voando', 'entrega').status, 400);
});
