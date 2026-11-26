const express = require('express');
const saboresRouter = require('./routes/sabores');
const pedidosRouter = require('./routes/pedidos');

const app = express();
const PORT = 3000;

app.use(express.json());

// Rota de saúde / verificação rápida
app.get('/', (req, res) => {
  res.json({ status: 'ok', mensagem: 'API da Pizzaria do Seu João rodando' });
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
