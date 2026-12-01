// Monta o aplicativo Express (rotas, front, erros) SEM ligar o servidor.
// Separado do server.js para os testes poderem subir o app numa porta qualquer.
const path = require('path');
const express = require('express');
const saboresRouter = require('./routes/sabores');
const pedidosRouter = require('./routes/pedidos');
const adminRouter = require('./routes/admin');
const { obterTaxaEntrega } = require('./data/configuracoesDados');
const { obterPool } = require('./db');

const app = express();

app.use(express.json()); // corpo JSON de até 100 KB (padrão)

// Entrega os arquivos do front. Só a pasta frontend: nunca a raiz do projeto
// (lá estão .git e backend/.env com as senhas do banco).
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

// Saúde: diz se a API e o banco estão respondendo
app.get('/api/saude', async (req, res) => {
  try {
    await obterPool().query('SELECT 1');
    res.json({ status: 'ok', banco: 'ok' });
  } catch (erro) {
    res.status(503).json({ status: 'erro', banco: 'indisponível' });
  }
});

// Configurações que o front precisa conhecer (a taxa vem do banco)
app.get('/api/configuracoes', async (req, res, next) => {
  try {
    res.json({ taxaEntrega: await obterTaxaEntrega() });
  } catch (erro) {
    next(erro);
  }
});

app.use('/api/sabores', saboresRouter);
app.use('/api/pedidos', pedidosRouter);
app.use('/api/admin', adminRouter);

// Tratamento de erros (fica DEPOIS das rotas).
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido.' });
  }
  // Pendência 5 da V3: corpo grande demais é 413, não 500
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Pedido grande demais.' });
  }
  // Qualquer outro erro: detalhe só no terminal, nunca para o cliente
  console.error(err);
  return res.status(500).json({ erro: 'Erro interno no servidor.' });
});

module.exports = app;
