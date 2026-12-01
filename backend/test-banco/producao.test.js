// Segurança da API publicada (V7): cabeçalhos, CORS e limite de pedidos.
// Rodar com: npm run test:banco
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

// Limite baixo SÓ neste arquivo, para provar o 429
process.env.LIMITE_PEDIDOS_POR_MINUTO = '2';
process.env.FRONT_ORIGIN = 'https://front-permitido.exemplo';
const app = require('../src/app');
const { fecharPool } = require('../src/db');

let servidor;
let base;

before(async () => {
  servidor = app.listen(0);
  await new Promise((resolver) => servidor.once('listening', resolver));
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(async () => {
  await fecharPool();
  await new Promise((resolver) => servidor.close(resolver));
});

test('cabeçalhos de segurança presentes e sem "X-Powered-By"', async () => {
  const resposta = await fetch(`${base}/`);
  assert.match(resposta.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(resposta.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(resposta.headers.get('x-frame-options'), 'DENY');
  assert.equal(resposta.headers.get('x-powered-by'), null);
});

test('CORS: só a origem configurada em FRONT_ORIGIN é liberada', async () => {
  const permitida = await fetch(`${base}/api/sabores`, { headers: { Origin: 'https://front-permitido.exemplo' } });
  assert.equal(permitida.headers.get('access-control-allow-origin'), 'https://front-permitido.exemplo');
  const outra = await fetch(`${base}/api/sabores`, { headers: { Origin: 'https://site-estranho.exemplo' } });
  assert.equal(outra.headers.get('access-control-allow-origin'), null);
});

test('limite: o 3º pedido no mesmo minuto recebe 429', async () => {
  const pedidoInvalido = JSON.stringify({ nome: '' }); // nem chega a gravar nada (400)
  const opcoes = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: pedidoInvalido };
  const codigos = [];
  for (let i = 0; i < 3; i += 1) {
    codigos.push((await fetch(`${base}/api/pedidos`, opcoes)).status);
  }
  assert.deepEqual(codigos, [400, 400, 429]);
});
