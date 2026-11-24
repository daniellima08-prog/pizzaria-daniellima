const { TAMANHOS, sabores } = require('../data/sabores');

// Limite para evitar pedidos absurdos (ex.: 1.000.000 de pizzas)
const QUANTIDADE_MAXIMA = 50;

// Deixa só dígitos e garante o prefixo 55 (mesma regra da V2)
function normalizarTelefone(texto) {
  const digitos = String(texto).replace(/\D/g, '');
  if (digitos.startsWith('55') && (digitos.length === 12 || digitos.length === 13)) {
    return digitos;
  }
  return '55' + digitos;
}

// true se for um texto com algo além de espaços
function textoPreenchido(valor) {
  return typeof valor === 'string' && valor.trim() !== '';
}

// Devolve null se o pedido for válido,
// ou { status, erro } com o código HTTP e a mensagem do primeiro problema.
function validarPedido(corpo, listaSabores = sabores) {
  if (!corpo || typeof corpo !== 'object') {
    return { status: 400, erro: 'Corpo da requisição inválido.' };
  }

  const { nome, telefone, tipo, endereco, itens } = corpo;

  // 400: dados do cliente
  if (!textoPreenchido(nome)) {
    return { status: 400, erro: 'Informe o nome.' };
  }
  if (!textoPreenchido(telefone)) {
    return { status: 400, erro: 'Informe o telefone.' };
  }
  const telefoneNormalizado = normalizarTelefone(telefone);
  if (telefoneNormalizado.length !== 12 && telefoneNormalizado.length !== 13) {
    return { status: 400, erro: 'Telefone inválido. Use DDD + número.' };
  }
  if (tipo !== 'entrega' && tipo !== 'retirada') {
    return { status: 400, erro: 'O tipo deve ser "entrega" ou "retirada".' };
  }
  if (tipo === 'entrega' && !textoPreenchido(endereco)) {
    return { status: 400, erro: 'Para entrega, informe o endereço.' };
  }

  // 400: lista de itens
  if (!Array.isArray(itens) || itens.length === 0) {
    return { status: 400, erro: 'O pedido precisa ter pelo menos um item.' };
  }

  for (const item of itens) {
    if (!item || typeof item !== 'object') {
      return { status: 400, erro: 'Item inválido.' };
    }
    if (!TAMANHOS.includes(item.tamanho)) {
      return { status: 400, erro: 'Tamanho inválido. Use P, M ou G.' };
    }
    if (!Number.isInteger(item.quantidade) || item.quantidade < 1 || item.quantidade > QUANTIDADE_MAXIMA) {
      return { status: 400, erro: `A quantidade deve ser um número inteiro de 1 a ${QUANTIDADE_MAXIMA}.` };
    }

    // 404 e 409: o sabor existe? está disponível?
    const sabor = listaSabores.find((s) => s.id === item.saborId);
    if (!sabor) {
      return { status: 404, erro: 'Sabor não encontrado.' };
    }
    if (!sabor.disponivel) {
      return { status: 409, erro: `O sabor ${sabor.nome} está esgotado.` };
    }
  }

  return null;
}

module.exports = { validarPedido, normalizarTelefone };
