const express = require('express');
const saboresRouter = require('./routes/sabores');

const app = express();
const PORT = 3000;

app.use(express.json());

// Rota de saúde / verificação rápida
app.get('/', (req, res) => {
  res.json({ status: 'ok', mensagem: 'API da Pizzaria do Seu João rodando' });
});

app.use('/api/sabores', saboresRouter);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});