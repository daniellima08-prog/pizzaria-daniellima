// Testes que usam o MySQL de verdade. Antes: Docker ligado e "npm run db:criar".
// Rodar com: npm run test:banco
// Usam dados FICTÍCIOS e apagam o que criaram no final.
const { test, after } = require('node:test');
const assert = require('node:assert/strict');

const { obterPool, fecharPool } = require('../src/db');
const { criarPedido, anonimizarAntigos, anonimizarPorTelefone } = require('../src/data/pedidosDados');

const idsCriados = [];

function pedidoDeTeste(alteracoes = {}) {
  return {
    nome: 'Teste Automatizado',
    telefone: '5585900000001',
    tipo: 'entrega',
    endereco: 'Rua Fictícia, 1',
    itens: [{ saborId: 1, nome: 'Calabresa', tamanho: 'G', quantidade: 1, precoUnitario: 5000 }],
    subtotal: 5000,
    taxa: 500,
    total: 5500,
    ...alteracoes
  };
}

async function contarPedidos() {
  const [[{ total }]] = await obterPool().query('SELECT COUNT(*) AS total FROM pedidos');
  return total;
}

after(async () => {
  // Limpeza: apaga primeiro os itens (por causa da chave estrangeira), depois os pedidos
  if (idsCriados.length > 0) {
    const marcadores = idsCriados.map(() => '?').join(', ');
    await obterPool().execute(`DELETE FROM itens_pedido WHERE pedido_id IN (${marcadores})`, idsCriados);
    await obterPool().execute(`DELETE FROM pedidos WHERE id IN (${marcadores})`, idsCriados);
  }
  await fecharPool();
});

test('pedido é gravado com os itens e o preço congelado', async () => {
  const { id } = await criarPedido(pedidoDeTeste());
  idsCriados.push(id);

  const [[pedido]] = await obterPool().execute('SELECT * FROM pedidos WHERE id = ?', [id]);
  assert.equal(pedido.total_centavos, 5500);
  assert.equal(pedido.status, 'novo');

  const [itens] = await obterPool().execute('SELECT * FROM itens_pedido WHERE pedido_id = ?', [id]);
  assert.equal(itens.length, 1);
  assert.equal(itens[0].preco_unitario_centavos, 5000);
  assert.equal(itens[0].nome_sabor, 'Calabresa');
});

test('TRANSAÇÃO: se o 2º INSERT falhar, o pedido NÃO fica gravado', async () => {
  const antes = await contarPedidos();

  // saborId 9999 não existe: o INSERT do item (2º INSERT) quebra a chave estrangeira
  const pedidoComErro = pedidoDeTeste({
    itens: [{ saborId: 9999, nome: 'Inexistente', tamanho: 'G', quantidade: 1, precoUnitario: 5000 }]
  });
  await assert.rejects(() => criarPedido(pedidoComErro), { code: 'ER_NO_REFERENCED_ROW_2' });

  const depois = await contarPedidos();
  assert.equal(depois, antes, 'o ROLLBACK deveria ter desfeito o 1º INSERT (pedidos)');
});

test('o banco recusa endereço em pedido de retirada (CHECK)', async () => {
  await assert.rejects(
    () => criarPedido(pedidoDeTeste({ tipo: 'retirada', taxa: 0, total: 5000, endereco: 'Rua X' })),
    { code: 'ER_CHECK_CONSTRAINT_VIOLATED' }
  );
});

test('LGPD: anonimiza pedidos com mais de 30 dias e mantém os valores', async () => {
  const antigo = await criarPedido(pedidoDeTeste());
  const recente = await criarPedido(pedidoDeTeste());
  idsCriados.push(antigo.id, recente.id);

  // Simula um pedido de 40 dias atrás
  await obterPool().execute(
    'UPDATE pedidos SET criado_em = NOW() - INTERVAL 40 DAY WHERE id = ?',
    [antigo.id]
  );

  await anonimizarAntigos(30);

  const [[a]] = await obterPool().execute('SELECT * FROM pedidos WHERE id = ?', [antigo.id]);
  assert.equal(a.nome, null);
  assert.equal(a.telefone, null);
  assert.equal(a.endereco, null);
  assert.notEqual(a.anonimizado_em, null);
  assert.equal(a.total_centavos, 5500, 'os valores continuam para os relatórios');

  const [[r]] = await obterPool().execute('SELECT * FROM pedidos WHERE id = ?', [recente.id]);
  assert.equal(r.nome, 'Teste Automatizado', 'o pedido recente não pode ser anonimizado');
});

test('LGPD: pedido de eliminação anonimiza todos os pedidos do telefone', async () => {
  const p1 = await criarPedido(pedidoDeTeste({ telefone: '5585900000002' }));
  const p2 = await criarPedido(pedidoDeTeste({ telefone: '5585900000002' }));
  idsCriados.push(p1.id, p2.id);

  const quantidade = await anonimizarPorTelefone('5585900000002');
  assert.equal(quantidade, 2);

  const [linhas] = await obterPool().execute(
    'SELECT COUNT(*) AS total FROM pedidos WHERE telefone = ?',
    ['5585900000002']
  );
  assert.equal(linhas[0].total, 0);
});
