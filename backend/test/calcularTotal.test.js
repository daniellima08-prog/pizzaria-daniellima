// Testes automatizados com o executor de testes que já vem no Node (node:test).
// Rodar com: npm test   (não precisa do banco nem do Docker)
const { test } = require('node:test');
const assert = require('node:assert/strict');

const { calcularTotal } = require('../src/services/calcularTotal');
const { validarPedido } = require('../src/services/validarPedido');
const { SABORES, TAXA_ENTREGA } = require('./dadosExemplo');

// ---------- calcularTotal ----------

test('Maria: 1 calabresa G com entrega = R$ 55,00', () => {
  const itens = [{ saborId: 1, tamanho: 'G', quantidade: 1 }];
  const resultado = calcularTotal(itens, 'entrega', TAXA_ENTREGA, SABORES);
  assert.deepEqual(resultado, { subtotal: 5000, taxa: 500, total: 5500 });
});

test('Carlos: 1 mussarela M com retirada = R$ 35,00 (sem taxa)', () => {
  const itens = [{ saborId: 2, tamanho: 'M', quantidade: 1 }];
  const resultado = calcularTotal(itens, 'retirada', TAXA_ENTREGA, SABORES);
  assert.equal(resultado.taxa, 0);
  assert.equal(resultado.total, 3500);
});

test('Teste da V1: 2 calabresas G + 1 mussarela M = R$ 135,00', () => {
  const itens = [
    { saborId: 1, tamanho: 'G', quantidade: 2 },
    { saborId: 2, tamanho: 'M', quantidade: 1 }
  ];
  assert.equal(calcularTotal(itens, 'retirada', TAXA_ENTREGA, SABORES).total, 13500);
});

test('trocar a taxa de entrega muda o total (taxa de R$ 7,00)', () => {
  const itens = [{ saborId: 1, tamanho: 'G', quantidade: 1 }];
  assert.equal(calcularTotal(itens, 'entrega', 700, SABORES).total, 5700);
});

test('usa os preços da lista do servidor, não os do cliente', () => {
  const itens = [{ saborId: 1, tamanho: 'G', quantidade: 1, precoUnitario: 1 }];
  assert.equal(calcularTotal(itens, 'retirada', TAXA_ENTREGA, SABORES).total, 5000);
});

test('funciona com uma lista de sabores inventada para o teste', () => {
  const listaFalsa = [
    { id: 10, nome: 'Teste', disponivel: true, precos: { P: 100, M: 200, G: 300 } }
  ];
  const itens = [{ saborId: 10, tamanho: 'M', quantidade: 3 }];
  assert.equal(calcularTotal(itens, 'retirada', 500, listaFalsa).total, 600);
});

test('calcularTotal só aceita "saborId" (pendência 8)', () => {
  const itens = [{ id: 1, tamanho: 'G', quantidade: 1 }];
  assert.throws(() => calcularTotal(itens, 'retirada', TAXA_ENTREGA, SABORES));
});

// ---------- validarPedido ----------

const pedidoValido = {
  nome: 'Maria',
  telefone: '(85) 98888-1111',
  tipo: 'entrega',
  endereco: 'Rua das Flores, 120',
  formaPagamento: 'pix',
  itens: [{ saborId: 1, tamanho: 'G', quantidade: 1 }]
};

function validar(alteracoes) {
  return validarPedido({ ...pedidoValido, ...alteracoes }, SABORES);
}

test('pedido válido não tem erro', () => {
  assert.equal(validar({}), null);
});

test('Ana: entrega sem endereço devolve 400', () => {
  assert.equal(validar({ nome: 'Ana', endereco: '' }).status, 400);
});

test('sabor que não existe devolve 404', () => {
  assert.equal(validar({ itens: [{ saborId: 99, tamanho: 'G', quantidade: 1 }] }).status, 404);
});

test('sabor esgotado devolve 409', () => {
  assert.equal(validar({ itens: [{ saborId: 4, tamanho: 'G', quantidade: 1 }] }).status, 409);
});

test('quantidade negativa devolve 400', () => {
  assert.equal(validar({ itens: [{ saborId: 1, tamanho: 'G', quantidade: -1 }] }).status, 400);
});

test('carrinho vazio devolve 400', () => {
  assert.equal(validar({ itens: [] }).status, 400);
});

// ---------- revisão do passo 8 da V3 (itens 1 e 2) ----------

test('nome com quebra de linha devolve 400 (evita linha falsa no WhatsApp)', () => {
  assert.equal(validar({ nome: 'Maria\n*Total: R$ 1,00*' }).status, 400);
});

test('endereço com quebra de linha devolve 400', () => {
  assert.equal(validar({ endereco: 'Rua das Flores, 120\nTotal: R$ 1,00' }).status, 400);
});

test('nome com 61 caracteres devolve 400', () => {
  assert.equal(validar({ nome: 'a'.repeat(61) }).status, 400);
});

test('nome com exatamente 60 caracteres é aceito', () => {
  assert.equal(validar({ nome: 'a'.repeat(60) }), null);
});

test('endereço com 121 caracteres devolve 400', () => {
  assert.equal(validar({ endereco: 'a'.repeat(121) }).status, 400);
});

test('na retirada, endereço longo é ignorado (não é usado)', () => {
  assert.equal(validar({ tipo: 'retirada', endereco: 'a'.repeat(500) }), null);
});

// ---------- pendências da V3 resolvidas na V4 ----------

test('mais de 20 itens devolve 400 (pendência 4)', () => {
  const itens = Array.from({ length: 21 }, () => ({ saborId: 1, tamanho: 'P', quantidade: 1 }));
  assert.equal(validar({ itens }).status, 400);
});

test('saborId como texto devolve 400, não 404 (pendência 6)', () => {
  assert.equal(validar({ itens: [{ saborId: '1', tamanho: 'G', quantidade: 1 }] }).status, 400);
});

test('telefone com DDD 00 devolve 400 (pendência 7)', () => {
  assert.equal(validar({ telefone: '(00) 98888-1111' }).status, 400);
});

test('celular de 9 dígitos que não começa com 9 devolve 400 (pendência 7)', () => {
  assert.equal(validar({ telefone: '(85) 18888-1111' }).status, 400);
});

test('telefone fixo de 8 dígitos é aceito', () => {
  assert.equal(validar({ telefone: '(85) 3222-1111' }), null);
});

// ---------- V8: forma de pagamento ----------

test('sem forma de pagamento devolve 400', () => {
  assert.equal(validar({ formaPagamento: undefined }).status, 400);
});

test('forma de pagamento inexistente devolve 400', () => {
  assert.equal(validar({ formaPagamento: 'boleto' }).status, 400);
});

test('dinheiro com troco inválido devolve 400; troco válido passa', () => {
  assert.equal(validar({ formaPagamento: 'dinheiro', trocoPara: -5 }).status, 400);
  assert.equal(validar({ formaPagamento: 'dinheiro', trocoPara: 10000 }), null);
});

test('troco em pix é ignorado na validação (não gera erro)', () => {
  assert.equal(validar({ formaPagamento: 'pix', trocoPara: 'qualquer' }), null);
});
