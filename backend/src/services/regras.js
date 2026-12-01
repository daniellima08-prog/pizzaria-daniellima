// Regras de negócio fixas, num lugar só.
// (Preços, sabores e taxa de entrega NÃO ficam aqui: vêm do banco.)
const TAMANHOS = ['P', 'M', 'G'];

// Limites para evitar pedidos absurdos
const QUANTIDADE_MAXIMA = 50; // pizzas por item
const MAXIMO_ITENS = 20;      // itens por pedido (pendência 4 da revisão da V3)

// Limites iguais aos maxlength do index.html (revisão da V3, item 2)
const TAMANHO_MAXIMO = { nome: 60, telefone: 20, endereco: 120 };

// LGPD: dias que os dados pessoais ficam guardados (ADR-001)
const DIAS_RETENCAO = 30;

// V8: formas de pagamento (só informativas: o pagamento acontece na entrega/retirada).
// Tabela de regras: uma forma nova = uma linha nova aqui, sem mexer na validação.
const FORMAS_PAGAMENTO = {
  pix: { rotulo: 'Pix', aceitaTroco: false },
  dinheiro: { rotulo: 'Dinheiro', aceitaTroco: true },
  cartao: { rotulo: 'Cartão (na entrega ou retirada)', aceitaTroco: false }
};
const TROCO_MAXIMO = 100000; // R$ 1.000,00 em centavos

module.exports = {
  TAMANHOS,
  QUANTIDADE_MAXIMA,
  MAXIMO_ITENS,
  TAMANHO_MAXIMO,
  DIAS_RETENCAO,
  FORMAS_PAGAMENTO,
  TROCO_MAXIMO
};
