// Testes do painel da cozinha com o banco (V5). Rodar com: npm run test:banco
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

// Os testes fazem muitos pedidos seguidos: limite alto só aqui (o limite tem teste próprio)
process.env.LIMITE_PEDIDOS_POR_MINUTO = '1000';
process.env.LIMITE_ADMIN_POR_MINUTO = '1000';
const app = require('../src/app');
const { obterPool, fecharPool } = require('../src/db');
const { criarPedido } = require('../src/data/pedidosDados');

// V6: senha de teste da cozinha (definida DEPOIS de carregar o app, que lê o .env)
process.env.SENHA_COZINHA = 'senha-de-teste-cozinha-123';

let servidor;
let base;
const idsCriados = [];

function cabecalhos(extra = {}) {
  return { Authorization: `Bearer ${process.env.SENHA_COZINHA}`, ...extra };
}

before(async () => {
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

async function novoPedido(tipo = 'entrega') {
  const { id } = await criarPedido({
    nome: 'Teste Cozinha',
    telefone: '5585900000003',
    tipo,
    endereco: tipo === 'entrega' ? 'Rua Fictícia, 3' : null,
    itens: [{ saborId: 1, nome: 'Calabresa', tamanho: 'G', quantidade: 2, precoUnitario: 5000 }],
    subtotal: 10000,
    taxa: tipo === 'entrega' ? 500 : 0,
    total: tipo === 'entrega' ? 10500 : 10000
  });
  idsCriados.push(id);
  return id;
}

async function mudarStatus(id, status) {
  const resposta = await fetch(`${base}/api/pedidos/${id}/status`, {
    method: 'PATCH',
    headers: cabecalhos({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ status })
  });
  return { status: resposta.status, conteudo: await resposta.json() };
}

test('a lista da cozinha mostra o pedido novo SEM nome, telefone e endereço', async () => {
  const id = await novoPedido();
  const resposta = await fetch(`${base}/api/pedidos?status=novo,em_preparo`, { headers: cabecalhos() });
  assert.equal(resposta.status, 200);
  const pedidos = await resposta.json();
  const pedido = pedidos.find((p) => p.id === id);
  assert.ok(pedido, 'o pedido novo deveria aparecer');
  assert.equal(pedido.proximoStatus, 'em_preparo');
  assert.equal(pedido.itens[0].quantidade, 2);
  assert.equal(pedido.nome, undefined);
  assert.equal(pedido.telefone, undefined);
  assert.equal(pedido.endereco, undefined);
});

test('avança passo a passo até "entregue" e sai da lista', async () => {
  const id = await novoPedido('entrega');
  assert.equal((await mudarStatus(id, 'em_preparo')).status, 200);
  assert.equal((await mudarStatus(id, 'pronto')).status, 200);
  assert.equal((await mudarStatus(id, 'entregue')).status, 200);

  const resposta = await fetch(`${base}/api/pedidos?status=novo,em_preparo,pronto`, { headers: cabecalhos() });
  const pedidos = await resposta.json();
  assert.equal(pedidos.find((p) => p.id === id), undefined, 'pedido finalizado sai da lista');
});

test('pular etapa ou voltar devolve 409', async () => {
  const id = await novoPedido();
  assert.equal((await mudarStatus(id, 'pronto')).status, 409);
  await mudarStatus(id, 'em_preparo');
  assert.equal((await mudarStatus(id, 'novo')).status, 409);
});

test('status inexistente devolve 400; pedido inexistente devolve 404', async () => {
  const id = await novoPedido();
  assert.equal((await mudarStatus(id, 'voando')).status, 400);
  assert.equal((await mudarStatus(999999, 'em_preparo')).status, 404);
  const resposta = await fetch(`${base}/api/pedidos?status=voando`, { headers: cabecalhos() });
  assert.equal(resposta.status, 400);
});

test('V6: sem senha ou com senha errada, a cozinha recebe 401', async () => {
  const semSenha = await fetch(`${base}/api/pedidos`);
  assert.equal(semSenha.status, 401);
  const senhaErrada = await fetch(`${base}/api/pedidos`, { headers: { Authorization: 'Bearer errada' } });
  assert.equal(senhaErrada.status, 401);
  const id = await novoPedido();
  const patch = await fetch(`${base}/api/pedidos/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'em_preparo' })
  });
  assert.equal(patch.status, 401);
});
