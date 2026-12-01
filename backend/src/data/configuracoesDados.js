// Camada de dados: configurações do sistema (tabela configuracoes).
const { obterPool } = require('../db');

async function obterTaxaEntrega() {
  // Consulta parametrizada: o "?" é preenchido pelo driver, nunca por concatenação
  const [linhas] = await obterPool().execute(
    'SELECT valor FROM configuracoes WHERE chave = ?',
    ['taxa_entrega']
  );
  if (linhas.length === 0) {
    throw new Error('Configuração taxa_entrega não encontrada. Rode: npm run db:criar');
  }
  return linhas[0].valor;
}

module.exports = { obterTaxaEntrega };
