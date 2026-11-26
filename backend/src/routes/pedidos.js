const express = require('express');
const { sabores } = require('../data/sabores');
const { validarPedido, normalizarTelefone } = require('../services/validarPedido');
const { calcularTotal } = require('../services/calcularTotal');

const router = express.Router();

// Pedidos guardados só na memória: somem quando o servidor reinicia (banco só na V4).
const pedidos = [];
let proximoId = 1;

// POST /api/pedidos
router.post('/', (req, res) => {
  // 1. Validar: se houver problema, responde com o código certo e para aqui.
  const problema = validarPedido(req.body);
  if (problema) {
    return res.status(problema.status).json({ erro: problema.erro });
  }

  const { nome, telefone, tipo, endereco, itens } = req.body;

  // 2. Montar os itens com o preço DO SERVIDOR (preço congelado no pedido).
  //    Qualquer preço que o cliente tenha mandado é ignorado.
  const itensDoPedido = itens.map((item) => {
    const sabor = sabores.find((s) => s.id === item.saborId);
    return {
      saborId: sabor.id,
      nome: sabor.nome,
      tamanho: item.tamanho,
      quantidade: item.quantidade,
      precoUnitario: sabor.precos[item.tamanho]
    };
  });

  // 3. Recalcular o total aqui. Um "total" enviado pelo cliente nunca é lido.
  const { subtotal, taxa, total } = calcularTotal(itensDoPedido, tipo);

  // 4. Montar o pedido só com os campos que o sistema precisa.
  const pedido = {
    id: proximoId++,
    nome: nome.trim(),
    telefone: normalizarTelefone(telefone),
    tipo,
    endereco: tipo === 'entrega' ? endereco.trim() : null,
    itens: itensDoPedido,
    subtotal,
    taxa,
    total,
    status: 'novo',
    criadoEm: new Date().toISOString()
  };

  pedidos.push(pedido);

  // Log sem dados pessoais: só número e total.
  console.log(`Pedido ${pedido.id} criado: total ${pedido.total} centavos`);

  // 5. 201 Created: o recurso foi criado.
  return res.status(201).json(pedido);
});

module.exports = router;
