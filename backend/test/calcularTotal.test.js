// Testes automatizados com o executor de testes que já vem no Node (node:test).
// Rodar com: npm test
const { test } = require('node:test');
const assert = require('node:assert/strict');

const { calcularTotal } = require('../src/services/calcularTotal');
const { validarPedido } = require('../src/services/validarPedido');

// ---------- calcularTotal ----------

test('Maria: 1 calabresa G com entrega = R$ 55,00', () => {
  const itens = [{ saborId: 1, tamanho: 'G', quantidade: 1 }];
  const resultado = calcularTotal(itens, 'entrega');
  assert.deepEqual(resultado, { subtotal: 5000, taxa: 500, total: 5500 });
});

test('Carlos: 1 mussarela M com retirada = R$ 35,00 (sem taxa)', () => {
  const itens = [{ saborId: 2, tamanho: 'M', quantidade: 1 }];
  const resultado = calcularTotal(itens, 'retirada');
  assert.equal(resultado.taxa, 0);
  assert.equal(resultado.total, 3500);
});

test('Teste da V1: 2 calabresas G + 1 mussarela M = R$ 135,00', () => {
  const itens = [
    { saborId: 1, tamanho: 'G', quantidade: 2 },
    { saborId: 2, tamanho: 'M', quantidade: 1 }
  ];
  assert.equal(calcularTotal(itens, 'retirada').total, 13500);
});

test('trocar a taxa de entrega muda o total (taxa de R$ 7,00)', () => {
  const itens = [{ saborId: 1, tamanho: 'G', quantidade: 1 }];
  assert.equal(calcularTotal(itens, 'entrega', 700).total, 5700);
});

test('usa os preços da lista do servidor, não os do cliente', () => {
  const itens = [{ saborId: 1, tamanho: 'G', quantidade: 1, precoUnitario: 1 }];
  assert.equal(calcularTotal(itens, 'retirada').total, 5000);
});

test('funciona com uma lista de sabores inventada para o teste', () => {
  const listaFalsa = [
    { id: 10, nome: 'Teste', disponivel: true, precos: { P: 100, M: 200, G: 300 } }
  ];
  const itens = [{ saborId: 10, tamanho: 'M', quantidade: 3 }];
  assert.equal(calcularTotal(itens, 'retirada', 500, listaFalsa).total, 600);
});

// ---------- validarPedido ----------

const pedidoValido = {
  nome: 'Maria',
  telefone: '(85) 98888-1111',
  tipo: 'entrega',
  endereco: 'Rua das Flores, 120',
  itens: [{ saborId: 1, tamanho: 'G', quantidade: 1 }]
};

test('pedido válido não tem erro', () => {
  assert.equal(validarPedido(pedidoValido), null);
});

test('Ana: entrega sem endereço devolve 400', () => {
  const pedido = { ...pedidoValido, nome: 'Ana', endereco: '' };
  assert.equal(validarPedido(pedido).status, 400);
});

test('sabor que não existe devolve 404', () => {
  const pedido = { ...pedidoValido, itens: [{ saborId: 99, tamanho: 'G', quantidade: 1 }] };
  assert.equal(validarPedido(pedido).status, 404);
});

test('sabor esgotado devolve 409', () => {
  const pedido = { ...pedidoValido, itens: [{ saborId: 4, tamanho: 'G', quantidade: 1 }] };
  assert.equal(validarPedido(pedido).status, 409);
});

test('quantidade negativa devolve 400', () => {
  const pedido = { ...pedidoValido, itens: [{ saborId: 1, tamanho: 'G', quantidade: -1 }] };
  assert.equal(validarPedido(pedido).status, 400);
});

test('carrinho vazio devolve 400', () => {
  const pedido = { ...pedidoValido, itens: [] };
  assert.equal(validarPedido(pedido).status, 400);
});
