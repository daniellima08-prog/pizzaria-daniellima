// Testes da configuração de produção (V7). Rodar com: npm test (sem banco)
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { lerConfigBanco } = require('../src/config');
const { criarLimite } = require('../src/middlewares/limiteRequisicoes');

function comAmbiente(valores, funcao) {
  const antes = { ...process.env };
  Object.assign(process.env, { MYSQL_USER: 'u', MYSQL_PASSWORD: 'p', MYSQL_DATABASE: 'd' }, valores);
  try {
    return funcao();
  } finally {
    process.env = antes;
  }
}

test('banco remoto com DB_SSL=true usa TLS e confere o certificado', () => {
  const config = comAmbiente({ DB_HOST: 'banco.exemplo.com', DB_SSL: 'true' }, lerConfigBanco);
  assert.equal(config.ssl.rejectUnauthorized, true);
  assert.equal(config.allowPublicKeyRetrieval, undefined);
});

test('banco remoto SEM TLS é recusado', () => {
  assert.throws(() => comAmbiente({ DB_HOST: 'banco.exemplo.com', DB_SSL: 'false' }, lerConfigBanco));
});

test('banco local (127.0.0.1) funciona sem TLS', () => {
  const config = comAmbiente({ DB_HOST: '127.0.0.1', DB_SSL: 'false' }, lerConfigBanco);
  assert.equal(config.ssl, undefined);
  assert.equal(config.allowPublicKeyRetrieval, true);
});

test('limite de requisições: a 4ª chamada com máximo 3 recebe 429', () => {
  const limitar = criarLimite({ maximo: 3, janelaMs: 60000, mensagem: 'calma' });
  const respostas = [];
  for (let i = 0; i < 4; i += 1) {
    const res = {
      codigo: 200,
      set() { return this; },
      status(c) { this.codigo = c; return this; },
      json() { return this; }
    };
    let passou = false;
    limitar({ ip: '10.0.0.1' }, res, () => { passou = true; });
    respostas.push(passou ? 200 : res.codigo);
  }
  assert.deepEqual(respostas, [200, 200, 200, 429]);
});
