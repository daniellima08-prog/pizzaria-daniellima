// =====================================================
// CONSTANTES (mudar aqui muda o sistema inteiro)
// =====================================================

// Taxa de entrega em centavos: 500 = R$ 5,00
const TAXA_ENTREGA = 500;

// Número da pizzaria SEM o 55 (o 55 é colocado ao gerar o link).
// FICTÍCIO. Para testar, troque pelo seu número ou de um colega (com permissão)
// e volte para o fictício antes do commit.
const NUMERO_PIZZARIA = '88988597152';

const TAMANHOS = ['P', 'M', 'G'];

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

const carrinho = [];

// =====================================================
// FUNÇÕES PURAS (não mexem na tela; fáceis de testar)
// =====================================================

function formatarReais(centavos) {
  const reais = centavos / 100;
  return reais.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Soma dos itens, sem taxa.
function calcularSubtotal(itens) {
  let subtotal = 0;
  for (const item of itens) {
    subtotal += item.precoUnitario * item.quantidade;
  }
  return subtotal;
}

// Taxa só existe na entrega.
function calcularTaxa(tipo) {
  return tipo === 'entrega' ? TAXA_ENTREGA : 0;
}

// Regra: total = soma(preço x quantidade) + taxa (só na entrega).
function calcularTotal(itens, tipo) {
  return calcularSubtotal(itens) + calcularTaxa(tipo);
}

// Deixa só dígitos e garante o prefixo 55.
// Ex.: "(85) 99999-1234" -> "5585999991234"
function normalizarTelefone(texto) {
  let digitos = String(texto).replace(/\D/g, '');
  // DDD + número tem 10 (fixo) ou 11 (celular) dígitos.
  // Se já veio com 55 na frente (12 ou 13 dígitos), não duplica.
  if (digitos.startsWith('55') && (digitos.length === 12 || digitos.length === 13)) {
    return digitos;
  }
  return '55' + digitos;
}

// Devolve uma LISTA de erros. Lista vazia = pedido válido.
function validarPedido(dados, itens) {
  const erros = [];

  if (itens.length === 0) {
    erros.push('O carrinho está vazio. Adicione pelo menos uma pizza.');
  }

  if (dados.nome.trim() === '') {
    erros.push('Informe o seu nome.');
  }

  const telefone = normalizarTelefone(dados.telefone);
  // 55 + DDD(2) + número(8 ou 9) = 12 ou 13 dígitos
  if (dados.telefone.trim() === '') {
    erros.push('Informe o seu telefone.');
  } else if (telefone.length !== 12 && telefone.length !== 13) {
    erros.push('Telefone inválido. Use DDD + número, ex.: (85) 99999-1234.');
  }

  if (dados.tipo !== 'retirada' && dados.tipo !== 'entrega') {
    erros.push('Escolha retirada ou entrega.');
  }

  if (dados.tipo === 'entrega' && dados.endereco.trim() === '') {
    erros.push('Para entrega, informe o endereço.');
  }

  return erros;
}

// Monta o texto que vai para o WhatsApp.
function montarMensagem(dados, itens) {
  const linhas = [];
  linhas.push('*Novo pedido - Pizzaria do Seu João*');
  linhas.push('');
  linhas.push('Cliente: ' + dados.nome.trim());
  linhas.push('Telefone: ' + normalizarTelefone(dados.telefone));
  linhas.push('');
  linhas.push('Itens:');
  for (const item of itens) {
    linhas.push(
      '- ' + item.quantidade + 'x ' + item.nome + ' (' + item.tamanho + ') ' +
      formatarReais(item.precoUnitario * item.quantidade)
    );
  }
  linhas.push('');

  if (dados.tipo === 'entrega') {
    linhas.push('Tipo: Entrega');
    linhas.push('Endereço: ' + dados.endereco.trim());
    linhas.push('Taxa de entrega: ' + formatarReais(calcularTaxa('entrega')));
  } else {
    // Na retirada o endereço NÃO entra, mesmo que tenha sido digitado.
    linhas.push('Tipo: Retirada no balcão');
  }

  linhas.push('*Total: ' + formatarReais(calcularTotal(itens, dados.tipo)) + '*');
  return linhas.join('\n');
}

function gerarLinkWhatsApp(mensagem) {
  return `https://wa.me/55${NUMERO_PIZZARIA}?text=${encodeURIComponent(mensagem)}`;
}

// =====================================================
// FUNÇÕES DE TELA (leem e escrevem no HTML)
// =====================================================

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
      for (const tamanho of TAMANHOS) {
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

function adicionarAoCarrinho(saborId, tamanho, quantidade) {
  const sabor = sabores.find(function (s) { return s.id === saborId; });

  if (!sabor || !sabor.disponivel) {
    alert('Este sabor não está disponível.');
    return;
  }
  if (!TAMANHOS.includes(tamanho)) {
    alert('Tamanho inválido.');
    return;
  }
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    alert('A quantidade deve ser um número inteiro maior que zero.');
    return;
  }

  // Preço congelado: guardamos o preço do momento em que o item entrou.
  carrinho.push({
    saborId: saborId,
    nome: sabor.nome,
    tamanho: tamanho,
    quantidade: quantidade,
    precoUnitario: sabor.precos[tamanho]
  });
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
    const subtotal = item.precoUnitario * item.quantidade;

    const linha = document.createElement('li');
    linha.textContent = item.quantidade + 'x ' + item.nome + ' (' + item.tamanho + ') - ' + formatarReais(subtotal) + ' ';

    const botaoRemover = document.createElement('button');
    botaoRemover.textContent = 'Remover';
    botaoRemover.addEventListener('click', function () {
      removerDoCarrinho(posicao);
    });
    linha.appendChild(botaoRemover);

    lista.appendChild(linha);
  });
}

// Lê qual radio está marcado.
function tipoSelecionado() {
  const marcado = document.querySelector('input[name="tipo"]:checked');
  return marcado ? marcado.value : '';
}

function mostrarTotal() {
  const tipo = tipoSelecionado();
  document.getElementById('subtotal').textContent = formatarReais(calcularSubtotal(carrinho));
  document.getElementById('taxa').textContent = formatarReais(calcularTaxa(tipo));
  document.getElementById('linha-taxa').hidden = (tipo !== 'entrega');
  document.getElementById('total').textContent = formatarReais(calcularTotal(carrinho, tipo));
}

// Mostra/esconde o endereço conforme o tipo e atualiza o total.
function atualizarTipo() {
  document.getElementById('bloco-endereco').hidden = (tipoSelecionado() !== 'entrega');
  mostrarTotal();
}

function lerFormulario() {
  return {
    nome: document.getElementById('nome').value,
    telefone: document.getElementById('telefone').value,
    tipo: tipoSelecionado(),
    endereco: document.getElementById('endereco').value
  };
}

function mostrarErros(erros) {
  const lista = document.getElementById('erros');
  lista.innerHTML = '';
  for (const erro of erros) {
    const item = document.createElement('li');
    item.textContent = erro; // textContent: nunca interpreta HTML
    lista.appendChild(item);
  }
}

function enviarPedido(evento) {
  evento.preventDefault(); // sem isto a página recarrega e o carrinho some

  const dados = lerFormulario();
  const erros = validarPedido(dados, carrinho);
  mostrarErros(erros);
  if (erros.length > 0) {
    return;
  }

  const mensagem = montarMensagem(dados, carrinho);
  window.open(gerarLinkWhatsApp(mensagem), '_blank', 'noopener');
}

// =====================================================
// INÍCIO
// =====================================================

for (const radio of document.querySelectorAll('input[name="tipo"]')) {
  radio.addEventListener('change', atualizarTipo);
}
document.getElementById('form-pedido').addEventListener('submit', enviarPedido);

mostrarCardapio();
mostrarCarrinho();
atualizarTipo();
