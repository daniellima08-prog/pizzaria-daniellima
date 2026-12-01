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

module.exports = { TAMANHOS, QUANTIDADE_MAXIMA, MAXIMO_ITENS, TAMANHO_MAXIMO, DIAS_RETENCAO };
