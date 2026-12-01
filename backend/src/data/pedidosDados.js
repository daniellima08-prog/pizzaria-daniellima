// Camada de dados: gravação e anonimização de pedidos.
const { obterPool, comTransacao } = require('../db');

// Grava o pedido e seus itens numa TRANSAÇÃO: ou entra tudo, ou nada.
// Se qualquer INSERT falhar, o comTransacao (db.js) faz o ROLLBACK.
async function criarPedido(pedido) {
  return comTransacao(async (conexao) => {
    // 1º INSERT: o pedido
    const [resultado] = await conexao.execute(
      `INSERT INTO pedidos
         (nome, telefone, tipo, endereco, subtotal_centavos, taxa_centavos, total_centavos,
          forma_pagamento, troco_para_centavos)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [pedido.nome, pedido.telefone, pedido.tipo, pedido.endereco,
       pedido.subtotal, pedido.taxa, pedido.total,
       pedido.formaPagamento ?? null, pedido.trocoPara ?? null]
    );
    const pedidoId = resultado.insertId;

    // 2º INSERT em diante: os itens, com nome e preço COPIADOS (preço congelado)
    for (const item of pedido.itens) {
      await conexao.execute(
        `INSERT INTO itens_pedido
           (pedido_id, sabor_id, nome_sabor, tamanho, quantidade, preco_unitario_centavos)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [pedidoId, item.saborId, item.nome, item.tamanho, item.quantidade, item.precoUnitario]
      );
    }

    const [[{ criado_em: criadoEm }]] = await conexao.execute(
      'SELECT criado_em FROM pedidos WHERE id = ?',
      [pedidoId]
    );
    return { id: pedidoId, criadoEm };
  });
}

// LGPD (ADR-001): apaga nome, telefone e endereço dos pedidos criados há mais
// de "dias" dias. Os itens, valores e a data continuam (anonimização, não exclusão).
async function anonimizarAntigos(dias) {
  const [resultado] = await obterPool().execute(
    `UPDATE pedidos
        SET nome = NULL, telefone = NULL, endereco = NULL, anonimizado_em = NOW()
      WHERE anonimizado_em IS NULL
        AND criado_em < NOW() - INTERVAL ? DAY`,
    [dias]
  );
  return resultado.affectedRows;
}

// LGPD (art. 18): pedido de eliminação feito pelo próprio titular.
async function anonimizarPorTelefone(telefoneNormalizado) {
  const [resultado] = await obterPool().execute(
    `UPDATE pedidos
        SET nome = NULL, telefone = NULL, endereco = NULL, anonimizado_em = NOW()
      WHERE telefone = ?`,
    [telefoneNormalizado]
  );
  return resultado.affectedRows;
}

// V5 (cozinha): lista pedidos pelos status pedidos, SEM dados pessoais.
// A cozinha não precisa de nome, telefone nem endereço (princípio da necessidade).
async function listarPedidosPorStatus(listaStatus) {
  // listaStatus já foi validada na rota (só valores de STATUS_VALIDOS).
  // Mesmo assim, os valores vão como parâmetros "?": só a QUANTIDADE de "?" é montada.
  const marcadoresStatus = listaStatus.map(() => '?').join(', ');
  const [pedidos] = await obterPool().execute(
    `SELECT id, tipo, status, criado_em
       FROM pedidos
      WHERE status IN (${marcadoresStatus})
      ORDER BY criado_em, id
      LIMIT 100`,
    listaStatus
  );
  if (pedidos.length === 0) {
    return [];
  }

  const ids = pedidos.map((pedido) => pedido.id);
  const marcadoresIds = ids.map(() => '?').join(', ');
  const [itens] = await obterPool().execute(
    `SELECT pedido_id, nome_sabor, tamanho, quantidade
       FROM itens_pedido
      WHERE pedido_id IN (${marcadoresIds})
      ORDER BY id`,
    ids
  );

  return pedidos.map((pedido) => ({
    id: pedido.id,
    tipo: pedido.tipo,
    status: pedido.status,
    criadoEm: pedido.criado_em,
    itens: itens
      .filter((item) => item.pedido_id === pedido.id)
      .map((item) => ({ nome: item.nome_sabor, tamanho: item.tamanho, quantidade: item.quantidade }))
  }));
}

async function obterStatusDoPedido(id) {
  const [linhas] = await obterPool().execute(
    'SELECT id, tipo, status FROM pedidos WHERE id = ?',
    [id]
  );
  return linhas[0] || null;
}

// Só atualiza se o status ainda for o que lemos antes ("AND status = ?").
// Se duas pessoas clicarem ao mesmo tempo, só a primeira muda; a outra recebe 0.
async function atualizarStatus(id, statusAtual, novoStatus) {
  const [resultado] = await obterPool().execute(
    'UPDATE pedidos SET status = ? WHERE id = ? AND status = ?',
    [novoStatus, id, statusAtual]
  );
  return resultado.affectedRows;
}

module.exports = {
  criarPedido,
  anonimizarAntigos,
  anonimizarPorTelefone,
  listarPedidosPorStatus,
  obterStatusDoPedido,
  atualizarStatus
};
