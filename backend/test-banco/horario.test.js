// Horário de funcionamento com o banco (V8). Rodar com: npm run test:banco
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

process.env.LIMITE_PEDIDOS_POR_MINUTO = '1000';
process.env.LIMITE_ADMIN_POR_MINUTO = '1000';
const app = require('../src/app');
const { obterPool, fecharPool } = require('../src/db');
const { minutosNoFuso, minutosParaTexto } = require('../src/services/horario');

process.env.SENHA_ADMIN = 'senha-de-teste-admin-123';

let servidor;
let base;
let original;

before(async () => {
  servidor = app.listen(0);
  await new Promise((resolver) => servidor.once('listening', resolver));
  base = `http://127.0.0.1:${servidor.address().port}`;
  const [linhas] = await obterPool().query(
    "SELECT chave, valor FROM configuracoes WHERE chave IN ('horario_abertura', 'horario_fechamento')"
  );
  original = Object.fromEntries(linhas.map((l) => [l.chave, l.valor]));
});

after(async () => {
  // Volta o horário como estava (para não deixar a pizzaria "fechada" depois do teste)
  for (const [chave, valor] of Object.entries(original)) {
    await obterPool().execute('UPDATE configuracoes SET valor = ? WHERE chave = ?', [valor, chave]);
  }
  await fecharPool();
  await new Promise((resolver) => servidor.close(resolver));
});

async function admin(metodo, caminho, corpo) {
  const resposta = await fetch(`${base}/api/admin${caminho}`, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.SENHA_ADMIN}` },
    body: corpo === undefined ? undefined : JSON.stringify(corpo)
  });
  return { status: resposta.status, conteudo: await resposta.json() };
}

// Um horário que com certeza NÃO inclui o momento atual: abre daqui a 1h e fecha daqui a 2h
function horarioFechadoAgora() {
  const agora = minutosNoFuso(new Date());
  return {
    abertura: minutosParaTexto((agora + 60) % 1440),
    fechamento: minutosParaTexto((agora + 120) % 1440)
  };
}

test('fora do horário: status-loja "fechada" e o pedido recebe 409', async () => {
  assert.equal((await admin('PUT', '/horario', horarioFechadoAgora())).status, 200);

  const loja = await (await fetch(`${base}/api/status-loja`)).json();
  assert.equal(loja.aberta, false);

  const resposta = await fetch(`${base}/api/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome: 'Teste Horário', telefone: '85988887777', tipo: 'retirada', formaPagamento: 'pix',
      itens: [{ saborId: 1, tamanho: 'G', quantidade: 1 }]
    })
  });
  assert.equal(resposta.status, 409);
});

test('aberto o dia todo (00:00 às 24:00): status-loja "aberta"', async () => {
  assert.equal((await admin('PUT', '/horario', { abertura: '00:00', fechamento: '24:00' })).status, 200);
  const loja = await (await fetch(`${base}/api/status-loja`)).json();
  assert.equal(loja.aberta, true);
});

test('admin: horário inválido devolve 400', async () => {
  assert.equal((await admin('PUT', '/horario', { abertura: '18h', fechamento: '23:30' })).status, 400);
});
