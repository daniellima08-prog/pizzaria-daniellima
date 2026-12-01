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

// V8: horário de funcionamento (minutos desde 00:00). Sem as linhas: aberto o dia todo.
async function obterHorario() {
  const [linhas] = await obterPool().execute(
    'SELECT chave, valor FROM configuracoes WHERE chave IN (?, ?)',
    ['horario_abertura', 'horario_fechamento']
  );
  const valores = Object.fromEntries(linhas.map((linha) => [linha.chave, linha.valor]));
  return {
    abertura: valores.horario_abertura ?? 0,
    fechamento: valores.horario_fechamento ?? 1440
  };
}

module.exports = { obterTaxaEntrega, obterHorario };
