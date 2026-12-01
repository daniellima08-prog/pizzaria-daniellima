// Camada de dados: sabores e preços vindos do MySQL.
const { obterPool } = require('../db');
const { TAMANHOS } = require('../services/regras');

// Só sabores ATIVOS (V6: desativado some do cardápio, mas fica no histórico).
// Devolve a lista no MESMO formato da V3, para o resto do sistema não mudar:
// [{ id, nome, disponivel, precos: { P, M, G } }]
async function listarSabores() {
  const [linhas] = await obterPool().execute(
    `SELECT s.id, s.nome, s.disponivel, p.tamanho, p.valor_centavos
       FROM sabores s
       JOIN precos p ON p.sabor_id = s.id
      WHERE s.ativo = TRUE
      ORDER BY s.id`
  );

  const porId = new Map();
  for (const linha of linhas) {
    if (!porId.has(linha.id)) {
      porId.set(linha.id, {
        id: linha.id,
        nome: linha.nome,
        disponivel: Boolean(linha.disponivel), // o MySQL guarda BOOLEAN como 0 ou 1
        precos: {}
      });
    }
    porId.get(linha.id).precos[linha.tamanho] = linha.valor_centavos;
  }

  // Só entra no cardápio o sabor que tem os três preços (P, M e G)
  return [...porId.values()].filter((sabor) =>
    TAMANHOS.every((tamanho) => Number.isInteger(sabor.precos[tamanho]))
  );
}

module.exports = { listarSabores };
