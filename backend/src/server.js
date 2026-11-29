const path = require('path');
const express = require('express');
const { TAXA_ENTREGA } = require('./data/sabores');
const saboresRouter = require('./routes/sabores');
const pedidosRouter = require('./routes/pedidos');

const app = express();
const PORT = 3000;

app.use(express.json());

// Entrega os arquivos do front (index.html, style.css, script.js).
// Só a pasta frontend: nunca a raiz do projeto (lá estão .git e, no futuro, o .env).
app.use(express.static(path.join(__dirname, '..', '..', 'frontend')));

// Rota de saúde / verificação rápida (saiu do "/", que agora é a página)
app.get('/api/saude', (req, res) => {
  res.json({ status: 'ok', mensagem: 'API da Pizzaria do Seu João rodando' });
});

// Configurações que o front precisa conhecer (a taxa fica num lugar só: o servidor)
app.get('/api/configuracoes', (req, res) => {
  res.json({ taxaEntrega: TAXA_ENTREGA });
});

app.use('/api/sabores', saboresRouter);
app.use('/api/pedidos', pedidosRouter);

// Tratamento de erros (fica DEPOIS das rotas).
// JSON malformado vira 400; qualquer outro erro vira 500 sem expor detalhes internos.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido.' });
  }
  console.error(err);
  return res.status(500).json({ erro: 'Erro interno no servidor.' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
