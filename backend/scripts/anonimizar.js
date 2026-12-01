// LGPD: anonimização dos dados pessoais (ADR-001 e docs/seguranca-lgpd.md).
//
// Uso:
//   npm run db:anonimizar
//       -> anonimiza os pedidos criados há mais de 30 dias (rotina semanal)
//   npm run db:anonimizar -- --telefone "(85) 98888-1111"
//       -> anonimiza todos os pedidos de um telefone (pedido de eliminação do titular;
//          antes, confirme que a solicitação veio do próprio número)
const { anonimizarAntigos, anonimizarPorTelefone } = require('../src/data/pedidosDados');
const { normalizarTelefone } = require('../src/services/validarPedido');
const { DIAS_RETENCAO } = require('../src/services/regras');
const { fecharPool } = require('../src/db');

async function main() {
  const posicao = process.argv.indexOf('--telefone');

  if (posicao !== -1) {
    const textoTelefone = process.argv[posicao + 1];
    if (!textoTelefone) {
      throw new Error('Informe o telefone depois de --telefone.');
    }
    const quantidade = await anonimizarPorTelefone(normalizarTelefone(textoTelefone));
    // Não mostramos o telefone no terminal: só a quantidade
    console.log(`Pedidos anonimizados para o telefone informado: ${quantidade}`);
  } else {
    const quantidade = await anonimizarAntigos(DIAS_RETENCAO);
    console.log(`Pedidos com mais de ${DIAS_RETENCAO} dias anonimizados: ${quantidade}`);
  }
}

main()
  .catch((erro) => {
    console.error('Erro na anonimização:', erro.message);
    process.exitCode = 1;
  })
  .finally(fecharPool);
