const { TAMANHOS, sabores } = require('../data/sabores');

// Limite para evitar pedidos absurdos (ex.: 1.000.000 de pizzas)
const QUANTIDADE_MAXIMA = 50;

// Revisão do passo 8, item 2: limites iguais aos maxlength do index.html.
// O maxlength do HTML pode ser ignorado (ex.: com curl); aqui não.
const TAMANHO_MAXIMO = { nome: 60, telefone: 20, endereco: 120 };

// Revisão do passo 8, item 1: caracteres de controle (quebra de linha, tab etc.).
// Não fazem sentido em nome, telefone ou endereço e permitiriam criar
// linhas falsas na mensagem do WhatsApp (ex.: um "Total: R$ 1,00" inventado).
const CARACTERES_DE_CONTROLE = /[\u0000-\u001F\u007F\u0085\u2028\u2029]/;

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

// Devolve a mensagem de erro se o texto for longo demais ou tiver
// caracteres de controle; devolve null se estiver tudo certo.
function problemaNoTexto(valor, rotulo, maximo) {
  if (valor.trim().length > maximo) {
    return `${rotulo} deve ter no máximo ${maximo} caracteres.`;
  }
  if (CARACTERES_DE_CONTROLE.test(valor)) {
    return `${rotulo} não pode ter quebras de linha nem caracteres de controle.`;
  }
  return null;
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
  const problemaNome = problemaNoTexto(nome, 'O nome', TAMANHO_MAXIMO.nome);
  if (problemaNome) {
    return { status: 400, erro: problemaNome };
  }

  if (!textoPreenchido(telefone)) {
    return { status: 400, erro: 'Informe o telefone.' };
  }
  const problemaTelefone = problemaNoTexto(telefone, 'O telefone', TAMANHO_MAXIMO.telefone);
  if (problemaTelefone) {
    return { status: 400, erro: problemaTelefone };
  }
  const telefoneNormalizado = normalizarTelefone(telefone);
  if (telefoneNormalizado.length !== 12 && telefoneNormalizado.length !== 13) {
    return { status: 400, erro: 'Telefone inválido. Use DDD + número.' };
  }
  if (tipo !== 'entrega' && tipo !== 'retirada') {
    return { status: 400, erro: 'O tipo deve ser "entrega" ou "retirada".' };
  }
  if (tipo === 'entrega') {
    if (!textoPreenchido(endereco)) {
      return { status: 400, erro: 'Para entrega, informe o endereço.' };
    }
    const problemaEndereco = problemaNoTexto(endereco, 'O endereço', TAMANHO_MAXIMO.endereco);
    if (problemaEndereco) {
      return { status: 400, erro: problemaEndereco };
    }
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
