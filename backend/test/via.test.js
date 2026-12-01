// Testes da via impressa da cozinha (V8). Rodar com: npm test
// A função fica no front (frontend/via.js) e também roda no Node.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { montarLinhasDaVia } = require('../../frontend/via.js');

const pedido = {
  id: 42,
  criadoEm: '2026-12-01T23:30:00Z', // 20:30 em Fortaleza
  tipo: 'entrega',
  itens: [{ nome: 'Calabresa', tamanho: 'G', quantidade: 2 }],
  // Mesmo que viessem, estes dados NÃO podem ir para a via:
  nome: 'Maria',
  telefone: '5585988881111',
  endereco: 'Rua das Flores, 120'
};

test('a via tem número, hora de Fortaleza, tipo e itens', () => {
  const texto = montarLinhasDaVia(pedido).join('\n');
  assert.match(texto, /Pedido nº 42/);
  assert.match(texto, /Hora: 20:30/);
  assert.match(texto, /Tipo: ENTREGA/);
  assert.match(texto, /2x Calabresa \(G\)/);
});

test('a via NÃO tem nome, telefone nem endereço (LGPD)', () => {
  const texto = montarLinhasDaVia(pedido).join('\n');
  assert.doesNotMatch(texto, /Maria/);
  assert.doesNotMatch(texto, /98888/);
  assert.doesNotMatch(texto, /Flores/);
});
