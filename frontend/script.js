// V7: endereço da API vem do config.js (vazio = mesmo servidor)
const API = window.API_BASE || '';

// =====================================================
// CONSTANTES
// =====================================================

// Número da pizzaria SEM o 55 (o 55 é colocado ao gerar o link).
// FICTÍCIO. Para testar, troque pelo seu número e volte antes do commit.
const NUMERO_PIZZARIA = '85900000000';

const TAMANHOS = ['P', 'M', 'G'];

// V8: rótulos das formas de pagamento (a regra de quais existem fica no servidor)
const ROTULOS_PAGAMENTO = {
  pix: 'Pix',
  dinheiro: 'Dinheiro',
  cartao: 'Cartão (na entrega ou retirada)'
};

// =====================================================
// DADOS QUE VÊM DO SERVIDOR (V3)
// =====================================================

// Antes (V2) a lista e a taxa estavam escritas aqui.
// Agora o servidor é a fonte: o front só guarda o que recebeu.
let sabores = [];
let taxaEntrega = 0;

const carrinho = [];

// =====================================================
// FUNÇÕES PURAS (não mexem na tela; fáceis de testar)
// =====================================================

function formatarReais(centavos) {
  const reais = centavos / 100;
  return reais.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Estes cálculos são só uma ESTIMATIVA para mostrar na tela.
// O total que vale é o que o servidor devolve.
function calcularSubtotal(itens) {
  let subtotal = 0;
  for (const item of itens) {
    subtotal += item.precoUnitario * item.quantidade;
  }
  return subtotal;
}

function calcularTaxa(tipo) {
  return tipo === 'entrega' ? taxaEntrega : 0;
}

function calcularTotal(itens, tipo) {
  return calcularSubtotal(itens) + calcularTaxa(tipo);
}

// "100,00" -> 10000. Vazio -> null. Inválido -> NaN (vira erro na validação).
function reaisParaCentavos(texto) {
  if (String(texto).trim() === '') {
    return null;
  }
  const numero = Number(String(texto).replace(',', '.'));
  return Number.isFinite(numero) ? Math.round(numero * 100) : NaN;
}

// Deixa só dígitos e garante o prefixo 55.
function normalizarTelefone(texto) {
  const digitos = String(texto).replace(/\D/g, '');
  if (digitos.startsWith('55') && (digitos.length === 12 || digitos.length === 13)) {
    return digitos;
  }
  return '55' + digitos;
}

// Validação no navegador: ajuda o usuário a corrigir antes de enviar.
// NÃO é proteção: o servidor valida de novo.
function validarPedido(dados, itens) {
  const erros = [];

  if (itens.length === 0) {
    erros.push('O carrinho está vazio. Adicione pelo menos uma pizza.');
  }
  if (dados.nome.trim() === '') {
    erros.push('Informe o seu nome.');
  }
  const telefone = normalizarTelefone(dados.telefone);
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
  if (!dados.formaPagamento) {
    erros.push('Escolha a forma de pagamento.');
  }
  if (dados.formaPagamento === 'dinheiro' && Number.isNaN(dados.trocoPara)) {
    erros.push('Valor do troco inválido. Use, por exemplo, 100,00.');
  }

  return erros;
}

// Monta a mensagem a partir do pedido QUE O SERVIDOR DEVOLVEU
// (preços e total calculados por ele).
function montarMensagem(pedido) {
  const linhas = [];
  linhas.push('*Pedido nº ' + pedido.id + ' - Pizzaria do Seu João*');
  linhas.push('');
  linhas.push('Cliente: ' + pedido.nome);
  linhas.push('Telefone: ' + pedido.telefone);
  linhas.push('');
  linhas.push('Itens:');
  for (const item of pedido.itens) {
    linhas.push(
      '- ' + item.quantidade + 'x ' + item.nome + ' (' + item.tamanho + ') ' +
      formatarReais(item.precoUnitario * item.quantidade)
    );
  }
  linhas.push('');

  if (pedido.tipo === 'entrega') {
    linhas.push('Tipo: Entrega');
    linhas.push('Endereço: ' + pedido.endereco);
    linhas.push('Taxa de entrega: ' + formatarReais(pedido.taxa));
  } else {
    linhas.push('Tipo: Retirada no balcão');
  }

  linhas.push('Pagamento: ' + (ROTULOS_PAGAMENTO[pedido.formaPagamento] || '-') +
    (pedido.trocoPara ? ' (troco para ' + formatarReais(pedido.trocoPara) + ')' : ''));
  linhas.push('*Total: ' + formatarReais(pedido.total) + '*');
  return linhas.join('\n');
}

function gerarLinkWhatsApp(mensagem) {
  return `https://wa.me/55${NUMERO_PIZZARIA}?text=${encodeURIComponent(mensagem)}`;
}

// =====================================================
// COMUNICAÇÃO COM O SERVIDOR (V3)
// =====================================================

// Busca o cardápio e a taxa. "await" espera a resposta chegar.
async function carregarDados() {
  const respostaSabores = await fetch(API + '/api/sabores');
  const respostaConfig = await fetch(API + '/api/configuracoes');

  if (!respostaSabores.ok || !respostaConfig.ok) {
    throw new Error('Resposta inesperada do servidor.');
  }

  sabores = await respostaSabores.json();
  const config = await respostaConfig.json();
  taxaEntrega = config.taxaEntrega;
}

// Envia o pedido. Manda só id, tamanho e quantidade: nada de preço nem total.
async function enviarPedidoAoServidor(dados, itens) {
  const corpo = {
    nome: dados.nome,
    telefone: dados.telefone,
    tipo: dados.tipo,
    itens: itens.map(function (item) {
      return { saborId: item.saborId, tamanho: item.tamanho, quantidade: item.quantidade };
    })
  };
  // Endereço só vai na entrega (princípio da necessidade).
  if (dados.tipo === 'entrega') {
    corpo.endereco = dados.endereco;
  }
  // V8: forma de pagamento; troco só em dinheiro
  corpo.formaPagamento = dados.formaPagamento;
  if (dados.formaPagamento === 'dinheiro' && dados.trocoPara !== null) {
    corpo.trocoPara = dados.trocoPara;
  }

  const resposta = await fetch(API + '/api/pedidos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo)
  });
  const conteudo = await resposta.json();

  if (!resposta.ok) {
    // 400, 404 ou 409: o servidor manda { erro: '...' }
    return { erro: conteudo.erro || 'Não foi possível registrar o pedido.' };
  }
  return { pedido: conteudo }; // 201: o pedido criado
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

  carrinho.push({
    saborId: saborId,
    nome: sabor.nome,
    tamanho: tamanho,
    quantidade: quantidade,
    precoUnitario: sabor.precos[tamanho] // só para a estimativa na tela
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

function pagamentoSelecionado() {
  const marcado = document.querySelector('input[name="pagamento"]:checked');
  return marcado ? marcado.value : '';
}

// V8: o campo de troco só aparece para dinheiro
function atualizarPagamento() {
  document.getElementById('bloco-troco').hidden = (pagamentoSelecionado() !== 'dinheiro');
}

function atualizarTipo() {
  document.getElementById('bloco-endereco').hidden = (tipoSelecionado() !== 'entrega');
  mostrarTotal();
}

function lerFormulario() {
  return {
    nome: document.getElementById('nome').value,
    telefone: document.getElementById('telefone').value,
    tipo: tipoSelecionado(),
    endereco: document.getElementById('endereco').value,
    formaPagamento: pagamentoSelecionado(),
    trocoPara: reaisParaCentavos(document.getElementById('troco').value)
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

// Mostra o número e o total vindos do servidor e o link do WhatsApp.
function mostrarConfirmacao(pedido) {
  document.getElementById('texto-confirmacao').textContent =
    'Pedido nº ' + pedido.id + ' registrado. Total: ' + formatarReais(pedido.total) + '.';
  document.getElementById('link-whatsapp').href = gerarLinkWhatsApp(montarMensagem(pedido));
  document.getElementById('confirmacao').hidden = false;
}

async function enviarPedido(evento) {
  evento.preventDefault(); // sem isto a página recarrega e o carrinho some
  document.getElementById('confirmacao').hidden = true; // esconde a confirmação do pedido anterior

  const dados = lerFormulario();
  const erros = validarPedido(dados, carrinho);
  mostrarErros(erros);
  if (erros.length > 0) {
    return;
  }

  // Evita clique duplo (dois pedidos iguais) enquanto espera o servidor.
  const botao = document.getElementById('botao-enviar');
  botao.disabled = true;
  botao.textContent = 'Enviando...';

  try {
    const resultado = await enviarPedidoAoServidor(dados, carrinho);
    if (resultado.erro) {
      mostrarErros([resultado.erro]);
      return;
    }
    mostrarConfirmacao(resultado.pedido);

    // Pedido registrado: limpa carrinho e formulário (não guardamos dados à toa).
    carrinho.length = 0;
    document.getElementById('form-pedido').reset();
    atualizarTipo();
    atualizarPagamento();
    mostrarCarrinho();
  } catch (erro) {
    // fetch falha assim quando o servidor está desligado ou a rede caiu.
    mostrarErros(['Não foi possível falar com o servidor. Tente de novo.']);
  } finally {
    // "finally" roda sempre: com sucesso, com erro ou depois de um return.
    botao.disabled = false;
    botao.textContent = 'Finalizar pedido';
    verificarLoja(); // se a loja fechou nesse meio tempo, o botão volta desligado
  }
}

// =====================================================
// INÍCIO
// =====================================================

// V8: mostra se a pizzaria está fechada e desliga o botão (o servidor também recusa: 409)
async function verificarLoja() {
  const resposta = await fetch(API + '/api/status-loja');
  if (!resposta.ok) {
    return;
  }
  const loja = await resposta.json();
  const aviso = document.getElementById('aviso-loja');
  aviso.hidden = loja.aberta;
  aviso.textContent = loja.aberta
    ? ''
    : 'Estamos fechados agora. Horário de funcionamento: ' + loja.abertura + ' às ' + loja.fechamento + '.';
  document.getElementById('botao-enviar').disabled = !loja.aberta;
}

async function iniciar() {
  for (const radio of document.querySelectorAll('input[name="tipo"]')) {
    radio.addEventListener('change', atualizarTipo);
  }
  document.getElementById('form-pedido').addEventListener('submit', enviarPedido);
  for (const radio of document.querySelectorAll('input[name="pagamento"]')) {
    radio.addEventListener('change', atualizarPagamento);
  }

  mostrarCarrinho();
  atualizarTipo();

  try {
    await carregarDados();
    mostrarCardapio();
    mostrarTotal();
    await verificarLoja();
  } catch (erro) {
    document.getElementById('cardapio').textContent =
      'Não foi possível carregar o cardápio. Verifique se o servidor está ligado.';
  }
}

iniciar();
