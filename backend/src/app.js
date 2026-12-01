// Monta o aplicativo Express (rotas, front, erros) SEM ligar o servidor.
// Separado do server.js para os testes poderem subir o app numa porta qualquer.
const path = require('path');
const express = require('express');
const saboresRouter = require('./routes/sabores');
const pedidosRouter = require('./routes/pedidos');
const adminRouter = require('./routes/admin');
const { obterTaxaEntrega, obterHorario } = require('./data/configuracoesDados');
const { estaAberta, minutosNoFuso, minutosParaTexto } = require('./services/horario');
const { obterPool } = require('./db');
const { cabecalhosDeSeguranca, cors } = require('./middlewares/seguranca');
const { criarLimite } = require('./middlewares/limiteRequisicoes');

const app = express();

// V7: em produção o Render fica na frente do servidor (proxy). Isto faz o req.ip
// ser o IP do cliente (usado no limite de requisições), e não o do proxy.
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}
app.disable('x-powered-by'); // não anunciar que é Express

app.use(cabecalhosDeSeguranca);
app.use(cors);
app.use(express.json()); // corpo JSON de até 100 KB (padrão)

// V7: limites por IP (configuráveis no .env)
const UM_MINUTO = 60 * 1000;
app.post('/api/pedidos', criarLimite({
  maximo: Number(process.env.LIMITE_PEDIDOS_POR_MINUTO || 10),
  janelaMs: UM_MINUTO,
  mensagem: 'Muitos pedidos em pouco tempo. Aguarde um minuto.'
}));
app.use('/api/admin', criarLimite({
  maximo: Number(process.env.LIMITE_ADMIN_POR_MINUTO || 60),
  janelaMs: UM_MINUTO,
  mensagem: 'Muitas tentativas. Aguarde um minuto.'
}));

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

// V8: a loja está aberta agora? (o front mostra o aviso e desliga o botão)
app.get('/api/status-loja', async (req, res, next) => {
  try {
    const horario = await obterHorario();
    res.json({
      aberta: estaAberta(minutosNoFuso(new Date()), horario.abertura, horario.fechamento),
      abertura: minutosParaTexto(horario.abertura),
      fechamento: minutosParaTexto(horario.fechamento)
    });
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
