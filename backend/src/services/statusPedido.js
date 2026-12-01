// Regra de transição de status do pedido (V5). Função pura, testada sem banco.
// O pedido só anda para frente, um passo por vez.
const STATUS_VALIDOS = ['novo', 'em_preparo', 'pronto', 'entregue', 'retirado'];

// Status que ainda aparecem no painel da cozinha
const STATUS_EM_ABERTO = ['novo', 'em_preparo', 'pronto'];

// Tabela de transições: [status atual][tipo do pedido] -> próximo status.
// Mudar a regra = mudar esta tabela, sem mexer no resto do código.
const TRANSICOES = {
  novo: { entrega: 'em_preparo', retirada: 'em_preparo' },
  em_preparo: { entrega: 'pronto', retirada: 'pronto' },
  pronto: { entrega: 'entregue', retirada: 'retirado' },
  entregue: {},
  retirado: {}
};

// Devolve o próximo status permitido, ou null se o pedido já terminou.
function proximoStatus(statusAtual, tipo) {
  const saidas = TRANSICOES[statusAtual];
  if (!saidas || !saidas[tipo]) {
    return null;
  }
  return saidas[tipo];
}

// Devolve null se a mudança é permitida, ou { status, erro }:
// 400 = status que não existe; 409 = pular etapa, voltar ou mudar pedido finalizado.
function validarTransicao(statusAtual, novoStatus, tipo) {
  if (!STATUS_VALIDOS.includes(novoStatus)) {
    return { status: 400, erro: `Status inexistente: use um de ${STATUS_VALIDOS.join(', ')}.` };
  }
  if (proximoStatus(statusAtual, tipo) !== novoStatus) {
    return { status: 409, erro: `Não é possível mudar de "${statusAtual}" para "${novoStatus}".` };
  }
  return null;
}

module.exports = { STATUS_VALIDOS, STATUS_EM_ABERTO, proximoStatus, validarTransicao };
