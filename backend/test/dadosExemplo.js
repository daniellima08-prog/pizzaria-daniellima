// Cardápio fictício usado nos testes unitários (os mesmos valores do db/seed.sql).
// Os testes unitários NÃO usam o banco: recebem esta lista por parâmetro.
const SABORES = [
  { id: 1, nome: 'Calabresa', disponivel: true, precos: { P: 3000, M: 4000, G: 5000 } },
  { id: 2, nome: 'Mussarela', disponivel: true, precos: { P: 2500, M: 3500, G: 4500 } },
  { id: 3, nome: 'Portuguesa', disponivel: true, precos: { P: 3200, M: 4200, G: 5200 } },
  { id: 4, nome: 'Frango com catupiry', disponivel: false, precos: { P: 3200, M: 4200, G: 5200 } }
];

const TAXA_ENTREGA = 500;

module.exports = { SABORES, TAXA_ENTREGA };
