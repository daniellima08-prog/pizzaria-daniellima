const express = require('express');
const { validarPedido, normalizarTelefone } = require('../services/validarPedido');
const { calcularTotal } = require('../services/calcularTotal');
const { listarSabores } = require('../data/saboresDados');
const { obterTaxaEntrega } = require('../data/configuracoesDados');
const {
  criarPedido,
  listarPedidosPorStatus,
  obterStatusDoPedido,
  atualizarStatus
} = require('../data/pedidosDados');
const {
  STATUS_VALIDOS,
  STATUS_EM_ABERTO,
  proximoStatus,
  validarTransicao
} = require('../services/statusPedido');
const { exigirSenha } = require('../middlewares/autenticacao');

// V6: as rotas da cozinha exigem a senha SENHA_COZINHA (.env).
// O POST de pedidos continua aberto: é o cliente fazendo o pedido.
const somenteCozinha = exigirSenha('SENHA_COZINHA');

const router = express.Router();

// POST /api/pedidos
router.post('/', async (req, res, next) => {
  try {
    // 1. Buscar no banco o cardápio atual e validar o pedido contra ele
    const listaSabores = await listarSabores();
    const problema = validarPedido(req.body, listaSabores);
    if (problema) {
      return res.status(problema.status).json({ erro: problema.erro });
    }

    // Só estes campos são lidos do corpo: "total", "precoUnitario" etc. enviados
    // pelo cliente são ignorados.
    const { nome, telefone, tipo, endereco, itens } = req.body;

    // 2. Montar os itens com nome e preço DO BANCO (preço congelado no pedido)
    const itensDoPedido = itens.map((item) => {
      const sabor = listaSabores.find((s) => s.id === item.saborId);
      return {
        saborId: sabor.id,
        nome: sabor.nome,
        tamanho: item.tamanho,
        quantidade: item.quantidade,
        precoUnitario: sabor.precos[item.tamanho]
      };
    });

    // 3. Recalcular o total com a taxa do banco
    const taxaEntrega = await obterTaxaEntrega();
    const { subtotal, taxa, total } = calcularTotal(itensDoPedido, tipo, taxaEntrega, listaSabores);

    // 4. Só os campos necessários (endereço só na entrega)
    const pedido = {
      nome: nome.trim(),
      telefone: normalizarTelefone(telefone),
      tipo,
      endereco: tipo === 'entrega' ? endereco.trim() : null,
      itens: itensDoPedido,
      subtotal,
      taxa,
      total
    };

    // 5. Gravar pedido + itens numa transação
    const { id, criadoEm } = await criarPedido(pedido);

    // Log sem dados pessoais: só número e total
    console.log(`Pedido ${id} criado: total ${total} centavos`);

    // 6. 201 Created
    return res.status(201).json({ id, ...pedido, status: 'novo', criadoEm });
  } catch (erro) {
    return next(erro);
  }
});

// GET /api/pedidos?status=novo,em_preparo   (V5: painel da cozinha)
// Sem dados pessoais: só número, hora, tipo, status e itens.
router.get('/', somenteCozinha, async (req, res, next) => {
  try {
    let listaStatus = STATUS_EM_ABERTO;
    if (req.query.status !== undefined) {
      if (typeof req.query.status !== 'string' || req.query.status.trim() === '') {
        return res.status(400).json({ erro: 'Parâmetro status inválido.' });
      }
      listaStatus = req.query.status.split(',').map((valor) => valor.trim());
      const invalido = listaStatus.find((valor) => !STATUS_VALIDOS.includes(valor));
      if (invalido) {
        return res.status(400).json({ erro: `Status inexistente: ${invalido}.` });
      }
    }

    const pedidos = await listarPedidosPorStatus(listaStatus);
    // O servidor diz qual é o próximo passo: o painel não repete a regra.
    return res.json(pedidos.map((pedido) => ({
      ...pedido,
      proximoStatus: proximoStatus(pedido.status, pedido.tipo)
    })));
  } catch (erro) {
    return next(erro);
  }
});

// PATCH /api/pedidos/:id/status   corpo: { "status": "em_preparo" }   (V5)
router.patch('/:id/status', somenteCozinha, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ erro: 'Número de pedido inválido.' });
    }
    const novoStatus = req.body ? req.body.status : undefined;
    if (typeof novoStatus !== 'string') {
      return res.status(400).json({ erro: 'Informe o novo status.' });
    }

    const pedido = await obterStatusDoPedido(id);
    if (!pedido) {
      return res.status(404).json({ erro: 'Pedido não encontrado.' });
    }

    // A regra fica no SERVIDOR: esconder o botão na tela não impede uma chamada direta.
    const problema = validarTransicao(pedido.status, novoStatus, pedido.tipo);
    if (problema) {
      return res.status(problema.status).json({ erro: problema.erro });
    }

    const alterados = await atualizarStatus(id, pedido.status, novoStatus);
    if (alterados === 0) {
      return res.status(409).json({ erro: 'O pedido mudou de status enquanto isso. Atualize a tela.' });
    }

    console.log(`Pedido ${id}: ${pedido.status} -> ${novoStatus}`);
    return res.json({ id, status: novoStatus, proximoStatus: proximoStatus(novoStatus, pedido.tipo) });
  } catch (erro) {
    return next(erro);
  }
});

module.exports = router;
