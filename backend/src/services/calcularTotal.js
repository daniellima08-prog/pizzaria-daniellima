const { TAXA_ENTREGA, TAMANHOS, sabores } = require('../data/sabores');[cite: 1]

function calcularSubtotal(itens, listaSabores = sabores) {
    let subtotal = 0;

    for (const item of itens) {
        const saborId = item.saborId ?? item.id;
        const sabor = listaSabores.find((s) => s.id === saborId);

        if (!sabor || !sabor.disponivel) {
            throw new Error('Sabor inválido ou indisponível.');
        }

        if (!TAMANHOS.includes(item.tamanho)) {
            throw new Error('Tamanho inválido.');
        }

        if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) {
            throw new Error('Quantidade inválida.');
        }

        const precoUnitario = sabor.precos[item.tamanho];
        subtotal += precoUnitario * item.quantidade;
    }

    return subtotal;
}

function calcularTaxa(tipo, taxaEntrega = TAXA_ENTREGA) {
    if (tipo === 'entrega') {
        return taxaEntrega;
    }
    if (tipo === 'retirada') {
        return 0;
    }
    throw new Error('Tipo de pedido inválido.');
}

function calcularTotal(itens, tipo, taxaEntrega = TAXA_ENTREGA, listaSabores = sabores) {
    const subtotal = calcularSubtotal(itens, listaSabores);
    const taxa = calcularTaxa(tipo, taxaEntrega);

    return {
        subtotal,
        taxa,
        total: subtotal + taxa
    };
}

module.exports = {
    calcularSubtotal,
    calcularTaxa,
    calcularTotal
};