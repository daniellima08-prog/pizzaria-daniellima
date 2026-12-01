// Testes da validação do admin (V6). Rodar com: npm test
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validarSabor, validarTaxa } = require('../src/services/validarSabor');

const valido = { nome: 'Marguerita', precos: { P: 2800, M: 3800, G: 4800 } };

test('sabor válido não tem erro', () => {
  assert.equal(validarSabor(valido), null);
});

test('preço negativo devolve 400', () => {
  assert.equal(validarSabor({ ...valido, precos: { P: -1, M: 3800, G: 4800 } }).status, 400);
});

test('preço faltando devolve 400', () => {
  assert.equal(validarSabor({ ...valido, precos: { P: 2800, M: 3800 } }).status, 400);
});

test('preço com centavos quebrados (não inteiro) devolve 400', () => {
  assert.equal(validarSabor({ ...valido, precos: { P: 28.5, M: 3800, G: 4800 } }).status, 400);
});

test('nome vazio devolve 400', () => {
  assert.equal(validarSabor({ ...valido, nome: '   ' }).status, 400);
});

test('preço zero é aceito (não negativo)', () => {
  assert.equal(validarSabor({ ...valido, precos: { P: 0, M: 0, G: 0 } }), null);
});

test('taxa: inteiro entre 0 e 10000; negativo ou texto devolvem 400', () => {
  assert.equal(validarTaxa(600), null);
  assert.equal(validarTaxa(-1).status, 400);
  assert.equal(validarTaxa('600').status, 400);
});
