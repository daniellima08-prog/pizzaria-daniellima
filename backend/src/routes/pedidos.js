const express = require('express');
const { validarPedido, normalizarTelefone } = require('../services/validarPedido');
const { calcularTotal } = require('../services/calcularTotal');
const { listarSabores } = require('../data/saboresDados');
const { obterTaxaEntrega } = require('../data/configuracoesDados');
const { criarPedido } = require('../data/pedidosDados');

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

module.exports = router;
