// Testes do admin com o banco (V6). Rodar com: npm run test:banco
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

// Os testes fazem muitos pedidos seguidos: limite alto só aqui (o limite tem teste próprio)
process.env.LIMITE_PEDIDOS_POR_MINUTO = '1000';
process.env.LIMITE_ADMIN_POR_MINUTO = '1000';
const app = require('../src/app');
const { obterPool, fecharPool } = require('../src/db');

// Senha de teste (definida DEPOIS de carregar o app, que lê o .env)
process.env.SENHA_ADMIN = 'senha-de-teste-admin-123';

let servidor;
let base;
let taxaOriginal;
const saboresCriados = [];
const pedidosCriados = [];

before(async () => {
  servidor = app.listen(0);
  await new Promise((resolver) => servidor.once('listening', resolver));
  base = `http://127.0.0.1:${servidor.address().port}`;
  const [[linha]] = await obterPool().query("SELECT valor FROM configuracoes WHERE chave = 'taxa_entrega'");
  taxaOriginal = linha.valor;
});

after(async () => {
  const pool = obterPool();
  if (pedidosCriados.length > 0) {
    const m = pedidosCriados.map(() => '?').join(', ');
    await pool.execute(`DELETE FROM itens_pedido WHERE pedido_id IN (${m})`, pedidosCriados);
    await pool.execute(`DELETE FROM pedidos WHERE id IN (${m})`, pedidosCriados);
  }
  if (saboresCriados.length > 0) {
    const m = saboresCriados.map(() => '?').join(', ');
    await pool.execute(`DELETE FROM precos WHERE sabor_id IN (${m})`, saboresCriados);
    await pool.execute(`DELETE FROM sabores WHERE id IN (${m})`, saboresCriados);
  }
  await pool.execute("UPDATE configuracoes SET valor = ? WHERE chave = 'taxa_entrega'", [taxaOriginal]);
  await fecharPool();
  await new Promise((resolver) => servidor.close(resolver));
});

async function admin(metodo, caminho, corpo, senha = process.env.SENHA_ADMIN) {
  const opcoes = { method: metodo, headers: { Authorization: `Bearer ${senha}` } };
  if (corpo !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(corpo);
  }
  const resposta = await fetch(`${base}/api/admin${caminho}`, opcoes);
  return { status: resposta.status, conteudo: await resposta.json() };
}

async function cardapio() {
  return (await fetch(`${base}/api/sabores`)).json();
}

async function pedir(saborId) {
  const resposta = await fetch(`${base}/api/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome: 'Teste Admin', telefone: '85988880000', tipo: 'retirada', formaPagamento: 'pix',
      itens: [{ saborId, tamanho: 'G', quantidade: 1 }]
    })
  });
  const conteudo = await resposta.json();
  if (resposta.status === 201) {
    pedidosCriados.push(conteudo.id);
  }
  return { status: resposta.status, conteudo };
}

async function novoSabor(nome) {
  const r = await admin('POST', '/sabores', { nome, precos: { P: 2000, M: 3000, G: 4000 } });
  if (r.status === 201) {
    saboresCriados.push(r.conteudo.id);
  }
  return r;
}

test('sem senha ou com senha errada: 401', async () => {
  assert.equal((await fetch(`${base}/api/admin/sabores`)).status, 401);
  assert.equal((await admin('GET', '/sabores', undefined, 'errada')).status, 401);
});

test('cria sabor (201) e ele aparece no cardápio do cliente', async () => {
  const r = await novoSabor('Teste Marguerita');
  assert.equal(r.status, 201);
  const sabor = (await cardapio()).find((s) => s.id === r.conteudo.id);
  assert.deepEqual(sabor.precos, { P: 2000, M: 3000, G: 4000 });
});

test('nome repetido (mesmo com outra caixa de letra): 409', async () => {
  await novoSabor('Teste Napolitana');
  assert.equal((await novoSabor('teste napolitana')).status, 409);
});

test('preço negativo, nome vazio ou preço faltando: 400', async () => {
  assert.equal((await admin('POST', '/sabores', { nome: 'X', precos: { P: -1, M: 1, G: 1 } })).status, 400);
  assert.equal((await admin('POST', '/sabores', { nome: '', precos: { P: 1, M: 1, G: 1 } })).status, 400);
  assert.equal((await admin('POST', '/sabores', { nome: 'X', precos: { P: 1, M: 1 } })).status, 400);
});

test('sabor que não existe: 404', async () => {
  assert.equal((await admin('PUT', '/sabores/999999', { nome: 'X', precos: { P: 1, M: 1, G: 1 } })).status, 404);
  assert.equal((await admin('PATCH', '/sabores/999999/disponibilidade', { disponivel: false })).status, 404);
});

test('esgotar vale na hora: o pedido desse sabor recebe 409', async () => {
  const { conteudo } = await novoSabor('Teste Quatro Queijos');
  assert.equal((await admin('PATCH', `/sabores/${conteudo.id}/disponibilidade`, { disponivel: false })).status, 200);
  assert.equal((await cardapio()).find((s) => s.id === conteudo.id).disponivel, false);
  assert.equal((await pedir(conteudo.id)).status, 409);
});

test('desativar tira do cardápio (pedido recebe 404) sem apagar o histórico', async () => {
  const { conteudo } = await novoSabor('Teste Atum');
  const pedido = await pedir(conteudo.id);
  assert.equal(pedido.status, 201);

  assert.equal((await admin('PATCH', `/sabores/${conteudo.id}/ativo`, { ativo: false })).status, 200);
  assert.equal((await cardapio()).find((s) => s.id === conteudo.id), undefined);
  assert.equal((await pedir(conteudo.id)).status, 404);

  const [[item]] = await obterPool().execute('SELECT nome_sabor FROM itens_pedido WHERE pedido_id = ?', [pedido.conteudo.id]);
  assert.equal(item.nome_sabor, 'Teste Atum', 'o pedido antigo continua com o sabor');
});

test('mudar o preço NÃO muda o pedido antigo (preço congelado)', async () => {
  const { conteudo } = await novoSabor('Teste Baiana');
  const pedido = await pedir(conteudo.id);
  assert.equal((await admin('PUT', `/sabores/${conteudo.id}`, { nome: 'Teste Baiana', precos: { P: 2000, M: 3000, G: 9900 } })).status, 200);

  const [[item]] = await obterPool().execute('SELECT preco_unitario_centavos FROM itens_pedido WHERE pedido_id = ?', [pedido.conteudo.id]);
  assert.equal(item.preco_unitario_centavos, 4000);
  assert.equal((await cardapio()).find((s) => s.id === conteudo.id).precos.G, 9900);
});

test('taxa de entrega: muda pelo admin e vale para o cliente; valor inválido 400', async () => {
  assert.equal((await admin('PUT', '/taxa-entrega', { taxaEntrega: 700 })).status, 200);
  const config = await (await fetch(`${base}/api/configuracoes`)).json();
  assert.equal(config.taxaEntrega, 700);
  assert.equal((await admin('PUT', '/taxa-entrega', { taxaEntrega: -5 })).status, 400);
});

test('LGPD pelo admin: anonimizar por telefone', async () => {
  const { conteudo } = await novoSabor('Teste Lombo');
  const pedido = await pedir(conteudo.id);
  const r = await admin('POST', '/anonimizar', { telefone: '(85) 98888-0000' });
  assert.equal(r.status, 200);
  assert.ok(r.conteudo.anonimizados >= 1);
  const [[linha]] = await obterPool().execute('SELECT nome, telefone FROM pedidos WHERE id = ?', [pedido.conteudo.id]);
  assert.equal(linha.nome, null);
  assert.equal(linha.telefone, null);
});
