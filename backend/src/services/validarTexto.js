// Regras de texto compartilhadas (V8, refatoração SRP/DRY).
// Antes, o validarPedido e o validarSabor tinham cada um a sua versão destas regras.

// Caracteres de controle (quebra de linha, tab etc.): não fazem sentido em nomes,
// telefones e endereços e permitiriam linhas falsas na mensagem do WhatsApp.
const CARACTERES_DE_CONTROLE = /[\u0000-\u001F\u007F\u0085\u2028\u2029]/;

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

module.exports = { CARACTERES_DE_CONTROLE, textoPreenchido, problemaNoTexto };
