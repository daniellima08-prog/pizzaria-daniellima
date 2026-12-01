// Testes da API inteira (HTTP + banco), como os curl da V3, mas automáticos.
// Rodar com: npm run test:banco   (Docker ligado e "npm run db:criar" feito antes)
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

// Os testes fazem muitos pedidos seguidos: limite alto só aqui (o limite tem teste próprio)
process.env.LIMITE_PEDIDOS_POR_MINUTO = '1000';
process.env.LIMITE_ADMIN_POR_MINUTO = '1000';
const app = require('../src/app');
const { obterPool, fecharPool } = require('../src/db');

let servidor;
let base;
const idsCriados = [];

before(async () => {
  // Porta 0 = o sistema escolhe uma porta livre (não atrapalha o npm run dev)
  servidor = app.listen(0);
  await new Promise((resolver) => servidor.once('listening', resolver));
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(async () => {
  if (idsCriados.length > 0) {
    const marcadores = idsCriados.map(() => '?').join(', ');
    await obterPool().execute(`DELETE FROM itens_pedido WHERE pedido_id IN (${marcadores})`, idsCriados);
    await obterPool().execute(`DELETE FROM pedidos WHERE id IN (${marcadores})`, idsCriados);
  }
  await fecharPool();
  await new Promise((resolver) => servidor.close(resolver));
});

async function enviarPedido(corpo) {
  const resposta = await fetch(`${base}/api/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo)
  });
  const conteudo = await resposta.json();
  if (resposta.status === 201) {
    idsCriados.push(conteudo.id);
  }
  return { status: resposta.status, conteudo };
}

const maria = {
  nome: 'Maria',
  telefone: '(85) 98888-1111',
  tipo: 'entrega',
  endereco: 'Rua das Flores, 120',
  formaPagamento: 'pix',
  itens: [{ saborId: 1, tamanho: 'G', quantidade: 1 }]
};

test('GET /api/sabores devolve o cardápio do banco', async () => {
  const resposta = await fetch(`${base}/api/sabores`);
  const sabores = await resposta.json();
  assert.equal(resposta.status, 200);
  assert.equal(sabores.length, 4);
  assert.deepEqual(sabores[0].precos, { P: 3000, M: 4000, G: 5000 });
  assert.equal(sabores[3].disponivel, false);
});

test('GET /api/configuracoes devolve a taxa do banco', async () => {
  const resposta = await fetch(`${base}/api/configuracoes`);
  assert.deepEqual(await resposta.json(), { taxaEntrega: 500 });
});

test('Maria (entrega): 201 e R$ 55,00, gravado no banco com preço congelado', async () => {
  const { status, conteudo } = await enviarPedido(maria);
  assert.equal(status, 201);
  assert.equal(conteudo.total, 5500);

  const [[pedido]] = await obterPool().execute('SELECT * FROM pedidos WHERE id = ?', [conteudo.id]);
  assert.equal(pedido.total_centavos, 5500);
  assert.equal(pedido.telefone, '5585988881111');
  const [[item]] = await obterPool().execute('SELECT * FROM itens_pedido WHERE pedido_id = ?', [conteudo.id]);
  assert.equal(item.preco_unitario_centavos, 5000);
});

test('Carlos (retirada): 201, R$ 35,00 e endereço NULL no banco', async () => {
  const { status, conteudo } = await enviarPedido({
    nome: 'Carlos', telefone: '85 3222-1111', tipo: 'retirada', endereco: 'Rua que não deve ser guardada', formaPagamento: 'cartao',
    itens: [{ saborId: 2, tamanho: 'M', quantidade: 1 }]
  });
  assert.equal(status, 201);
  assert.equal(conteudo.total, 3500);
  const [[pedido]] = await obterPool().execute('SELECT endereco FROM pedidos WHERE id = ?', [conteudo.id]);
  assert.equal(pedido.endereco, null);
});

test('total adulterado pelo cliente é ignorado: continua R$ 55,00', async () => {
  const adulterado = { ...maria, total: 100, itens: [{ saborId: 1, tamanho: 'G', quantidade: 1, precoUnitario: 1 }] };
  const { status, conteudo } = await enviarPedido(adulterado);
  assert.equal(status, 201);
  assert.equal(conteudo.total, 5500);
});

test('Ana (entrega sem endereço): 400', async () => {
  const { status } = await enviarPedido({ ...maria, nome: 'Ana', endereco: '' });
  assert.equal(status, 400);
});

test('sabor esgotado: 409 / sabor inexistente: 404', async () => {
  assert.equal((await enviarPedido({ ...maria, itens: [{ saborId: 4, tamanho: 'G', quantidade: 1 }] })).status, 409);
  assert.equal((await enviarPedido({ ...maria, itens: [{ saborId: 99, tamanho: 'G', quantidade: 1 }] })).status, 404);
});

test('SQL injection no nome é guardado como texto comum (consulta parametrizada)', async () => {
  const nomeMalicioso = "Robert'); DROP TABLE pedidos;--";
  const { status, conteudo } = await enviarPedido({ ...maria, nome: nomeMalicioso });
  assert.equal(status, 201);
  const [[pedido]] = await obterPool().execute('SELECT nome FROM pedidos WHERE id = ?', [conteudo.id]);
  assert.equal(pedido.nome, nomeMalicioso, 'o texto foi guardado sem ser executado');
  const [tabelas] = await obterPool().query("SHOW TABLES LIKE 'pedidos'");
  assert.equal(tabelas.length, 1, 'a tabela pedidos continua existindo');
});

test('JSON quebrado: 400 / corpo grande demais: 413 (pendência 5)', async () => {
  assert.equal((await enviarPedido('{"nome": "Ana",')).status, 400);
  const enorme = JSON.stringify({ ...maria, endereco: 'x'.repeat(200 * 1024) });
  assert.equal((await enviarPedido(enorme)).status, 413);
});

test('V8: dinheiro com troco é gravado; troco menor que o total: 400', async () => {
  const { status, conteudo } = await enviarPedido({ ...maria, formaPagamento: 'dinheiro', trocoPara: 10000 });
  assert.equal(status, 201);
  const [[pedido]] = await obterPool().execute(
    'SELECT forma_pagamento, troco_para_centavos FROM pedidos WHERE id = ?', [conteudo.id]
  );
  assert.equal(pedido.forma_pagamento, 'dinheiro');
  assert.equal(pedido.troco_para_centavos, 10000);
  assert.equal((await enviarPedido({ ...maria, formaPagamento: 'dinheiro', trocoPara: 1000 })).status, 400);
});

test('V8: sem forma de pagamento: 400', async () => {
  assert.equal((await enviarPedido({ ...maria, formaPagamento: undefined })).status, 400);
});
