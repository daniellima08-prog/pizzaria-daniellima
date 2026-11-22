const sabores = [
  {
    id: 1, nome: 'Calabresa', disponivel: true,
    precos: { P: 3000, M: 4000, G: 5000 }
  },
  {
    id: 2, nome: 'Mussarela', disponivel: true,
    precos: { P: 2500, M: 3500, G: 4500 }
  },
  {
    id: 3, nome: 'Portuguesa', disponivel: true,
    precos: { P: 3200, M: 4200, G: 5200 }
  },
  {
    id: 4, nome: 'Frango com catupiry', disponivel: false,
    precos: { P: 3200, M: 4200, G: 5200 }
  },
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
    } else {
      const seletorTamanho = document.createElement('select');
      for (const tamanho of ['P', 'M', 'G']) {
        const opcao = document.createElement('option');
        opcao.value = tamanho;
        opcao.textContent = tamanho;
        seletorTamanho.appendChild(opcao);
      }
      cartao.appendChild(seletorTamanho);

      const campoQuantidade = document.createElement('input');
      campoQuantidade.type = 'number';
      campoQuantidade.min = '1';
      campoQuantidade.value = '1';
      cartao.appendChild(campoQuantidade);

      const botaoAdicionar = document.createElement('button');
      botaoAdicionar.textContent = 'Adicionar';
      botaoAdicionar.addEventListener('click', function () {
        adicionarAoCarrinho(sabor.id, seletorTamanho.value, Number(campoQuantidade.value));
      });
      cartao.appendChild(botaoAdicionar);
    }

    areaCardapio.appendChild(cartao);
  }
}

const carrinho = [];

function adicionarAoCarrinho(saborId, tamanho, quantidade) {
  const sabor = sabores.find(function (s) { return s.id === saborId; });

  if (!sabor || !sabor.disponivel) {
    alert('Este sabor não está disponível.');
    return;
  }
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    alert('A quantidade deve ser um número inteiro maior que zero.');
    return;
  }

  carrinho.push({ saborId: saborId, tamanho: tamanho, quantidade: quantidade });
  mostrarCarrinho();
}

function removerDoCarrinho(posicao) {
  carrinho.splice(posicao, 1);
  mostrarCarrinho();
}

function mostrarCarrinho() {
  const lista = document.getElementById('carrinho');
  lista.innerHTML = '';
  mostrarTotal();

  if (carrinho.length === 0) {
    const vazio = document.createElement('li');
    vazio.textContent = 'Carrinho vazio';
    lista.appendChild(vazio);
    return;
  }

  carrinho.forEach(function (item, posicao) {
    const sabor = sabores.find(function (s) { return s.id === item.saborId; });
    const subtotal = sabor.precos[item.tamanho] * item.quantidade;

    const linha = document.createElement('li');
    linha.textContent = item.quantidade + 'x ' + sabor.nome + ' (' + item.tamanho + ') - ' + formatarReais(subtotal) + ' ';

    const botaoRemover = document.createElement('button');
    botaoRemover.textContent = 'Remover';
    botaoRemover.addEventListener('click', function () {
      removerDoCarrinho(posicao);
    });
    linha.appendChild(botaoRemover);

    lista.appendChild(linha);
  });

  function calcularTotal(itens) {
    let total = 0;
    for (const item of itens) {
      const sabor = sabores.find(function (s) { return s.id === item.saborId; });
      total += sabor.precos[item.tamanho] * item.quantidade;
    }
    return total;
  }

  function mostrarTotal() {
    const campoTotal = document.getElementById('total');
    campoTotal.textContent = formatarReais(calcularTotal(carrinho));
  }
}

mostrarCardapio();
mostrarCarrinho();