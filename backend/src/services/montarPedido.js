// Monta o pedido que será gravado (V8, refatoração SRP). Função pura.
// Antes, isso ficava dentro da rota POST /api/pedidos (que fazia HTTP + regra de negócio).
// Supõe que o corpo JÁ foi aprovado pelo validarPedido.
const { calcularTotal } = require('./calcularTotal');
const { normalizarTelefone } = require('./validarPedido');

function montarPedido(corpo, listaSabores, taxaEntrega) {
  // Só estes campos são lidos: "total", "precoUnitario" etc. enviados pelo cliente são ignorados
  const { nome, telefone, tipo, endereco, itens } = corpo;

  // Nome e preço vêm do BANCO (preço congelado no pedido)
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

  const { subtotal, taxa, total } = calcularTotal(itensDoPedido, tipo, taxaEntrega, listaSabores);

  // Só os campos necessários (endereço só na entrega)
  return {
    nome: nome.trim(),
    telefone: normalizarTelefone(telefone),
    tipo,
    endereco: tipo === 'entrega' ? endereco.trim() : null,
    itens: itensDoPedido,
    subtotal,
    taxa,
    total
  };
}

module.exports = { montarPedido };
