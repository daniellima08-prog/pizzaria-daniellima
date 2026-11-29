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

// ---------- revisão do passo 8 (itens 1 e 2) ----------

test('nome com quebra de linha devolve 400 (evita linha falsa no WhatsApp)', () => {
  const pedido = { ...pedidoValido, nome: 'Maria\n*Total: R$ 1,00*' };
  assert.equal(validarPedido(pedido).status, 400);
});

test('endereço com quebra de linha devolve 400', () => {
  const pedido = { ...pedidoValido, endereco: 'Rua das Flores, 120\nTotal: R$ 1,00' };
  assert.equal(validarPedido(pedido).status, 400);
});

test('nome com 61 caracteres devolve 400', () => {
  const pedido = { ...pedidoValido, nome: 'a'.repeat(61) };
  assert.equal(validarPedido(pedido).status, 400);
});

test('nome com exatamente 60 caracteres é aceito', () => {
  const pedido = { ...pedidoValido, nome: 'a'.repeat(60) };
  assert.equal(validarPedido(pedido), null);
});

test('endereço com 121 caracteres devolve 400', () => {
  const pedido = { ...pedidoValido, endereco: 'a'.repeat(121) };
  assert.equal(validarPedido(pedido).status, 400);
});

test('na retirada, endereço longo é ignorado (não é usado)', () => {
  const pedido = { ...pedidoValido, tipo: 'retirada', endereco: 'a'.repeat(500) };
  assert.equal(validarPedido(pedido), null);
});
