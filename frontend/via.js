// Via impressa da cozinha (V8). Função pura: monta as linhas a partir do pedido.
// Usa SÓ número, hora, tipo e itens: mesmo que o objeto tivesse nome, telefone ou
// endereço, eles não entram na via (ADR-009, princípio da necessidade).
function montarLinhasDaVia(pedido) {
  const hora = new Date(pedido.criadoEm).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Fortaleza'
  });
  const linhas = [
    'PIZZARIA DO SEU JOÃO - COZINHA',
    'Pedido nº ' + pedido.id,
    'Hora: ' + hora,
    'Tipo: ' + (pedido.tipo === 'entrega' ? 'ENTREGA' : 'RETIRADA'),
    '------------------------------'
  ];
  for (const item of pedido.itens) {
    linhas.push(item.quantidade + 'x ' + item.nome + ' (' + item.tamanho + ')');
  }
  return linhas;
}

// Permite testar esta função no Node (backend/test/via.test.js); no navegador é ignorado
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { montarLinhasDaVia };
}
