// Validação do cadastro de sabores e da taxa (V6, admin). Funções puras.
const { TAMANHOS } = require('./regras');
const { textoPreenchido, problemaNoTexto } = require('./validarTexto');

const PRECO_MAXIMO = 100000;  // R$ 1.000,00 em centavos: evita erro de digitação
const TAXA_MAXIMA = 10000;    // R$ 100,00 em centavos

// Devolve null se estiver certo, ou { status: 400, erro }.
function validarSabor(corpo) {
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) {
    return { status: 400, erro: 'Corpo da requisição inválido.' };
  }
  const { nome, precos } = corpo;

  if (!textoPreenchido(nome)) {
    return { status: 400, erro: 'Informe o nome do sabor.' };
  }
  const problemaNome = problemaNoTexto(nome, 'O nome do sabor', 60);
  if (problemaNome) {
    return { status: 400, erro: problemaNome };
  }

  // Regra da V6: todo sabor tem os três preços, inteiros e não negativos, em centavos
  if (!precos || typeof precos !== 'object') {
    return { status: 400, erro: 'Informe os preços P, M e G.' };
  }
  for (const tamanho of TAMANHOS) {
    const valor = precos[tamanho];
    if (valor === undefined || valor === null) {
      return { status: 400, erro: `Falta o preço do tamanho ${tamanho}.` };
    }
    if (!Number.isInteger(valor) || valor < 0) {
      return { status: 400, erro: `O preço ${tamanho} deve ser um número inteiro de centavos, não negativo.` };
    }
    if (valor > PRECO_MAXIMO) {
      return { status: 400, erro: `O preço ${tamanho} passa do máximo de R$ 1.000,00.` };
    }
  }
  return null;
}

function validarTaxa(valor) {
  if (!Number.isInteger(valor) || valor < 0 || valor > TAXA_MAXIMA) {
    return { status: 400, erro: 'A taxa deve ser um número inteiro de centavos entre 0 e 10000 (R$ 100,00).' };
  }
  return null;
}

module.exports = { validarSabor, validarTaxa };
