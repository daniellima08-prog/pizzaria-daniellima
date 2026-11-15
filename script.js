const sabores = [
    { id: 1, nome: 'Calabresa', disponivel: true,
    precos: { P: 3000, M: 4000, G: 5000 } },
    { id: 2, nome: 'Mussarela', disponivel: true,
    precos: { P: 2500, M: 3500, G: 4500 } },
    { id: 3, nome: 'Portuguesa', disponivel: true,
    precos: { P: 3200, M: 4200, G: 5200 } },
    { id: 4, nome: 'Frango com catupiry', disponivel: false,
    precos: { P: 3200, M: 4200, G: 5200 } },
];

function formatarReais(centavos) {
  const reais = centavos / 100;
  return reais.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function mostrarCardapio() {
  const areaCardapio = document.getElementById('cardapio');
  areaCardapio.innerHTML = '';

  for (const sabor of sabores) {
    const cartao = document.createElement('div');
    cartao.className = 'sabor';

    const nome = document.createElement('h3');
    nome.textContent = sabor.nome;
    cartao.appendChild(nome);

    const precos = document.createElement('p');
    precos.textContent =
      'P ' + formatarReais(sabor.precos.P) +
      ' | M ' + formatarReais(sabor.precos.M) +
      ' | G ' + formatarReais(sabor.precos.G);
    cartao.appendChild(precos);

    if (!sabor.disponivel) {
      cartao.classList.add('esgotado');
      const aviso = document.createElement('p');
      aviso.textContent = 'Esgotado';
      cartao.appendChild(aviso);
    }

    areaCardapio.appendChild(cartao);
  }
}

mostrarCardapio();