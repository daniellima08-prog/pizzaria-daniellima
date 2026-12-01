// Cálculo do pedido. Função pura: recebe tudo por parâmetro e não acessa o banco
// (por isso é testada sem banco nenhum). Quem chama passa a lista de sabores e a taxa.
const { TAMANHOS } = require('./regras');

function calcularSubtotal(itens, listaSabores) {
  let subtotal = 0;

  for (const item of itens) {
    // Pendência 8 da V3: só "saborId" (antes aceitava "saborId" ou "id")
    const sabor = listaSabores.find((s) => s.id === item.saborId);

    // Proteção extra: o validarPedido já barra isso antes. Se chegar aqui, é bug (vira 500).
    if (!sabor || !sabor.disponivel) {
      throw new Error('Sabor inválido ou indisponível.');
    }
    if (!TAMANHOS.includes(item.tamanho)) {
      throw new Error('Tamanho inválido.');
    }
    if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) {
      throw new Error('Quantidade inválida.');
    }

    // O preço vem SEMPRE da lista do servidor, nunca do item enviado pelo cliente
    subtotal += sabor.precos[item.tamanho] * item.quantidade;
  }

  return subtotal;
}

function calcularTaxa(tipo, taxaEntrega) {
  if (tipo === 'entrega') {
    return taxaEntrega;
  }
  if (tipo === 'retirada') {
    return 0;
  }
  throw new Error('Tipo de pedido inválido.');
}

function calcularTotal(itens, tipo, taxaEntrega, listaSabores) {
  const subtotal = calcularSubtotal(itens, listaSabores);
  const taxa = calcularTaxa(tipo, taxaEntrega);

  return { subtotal, taxa, total: subtotal + taxa };
}

module.exports = { calcularSubtotal, calcularTaxa, calcularTotal };
