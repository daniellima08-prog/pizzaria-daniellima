// V7: endereço da API vem do config.js (vazio = mesmo servidor)
const API = window.API_BASE || '';

// Painel da cozinha (V5): lista os pedidos em aberto e avança o status.
// Mostra só o necessário: número, hora, tipo e itens (sem telefone nem endereço).

const INTERVALO_MS = 5000; // polling: busca a lista a cada 5 segundos

const ROTULOS = {
  novo: 'Novo',
  em_preparo: 'Em preparo',
  pronto: 'Pronto',
  entregue: 'Entregue',
  retirado: 'Retirado'
};

function formatarHora(dataIso) {
  return new Date(dataIso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function mostrarMensagem(texto) {
  document.getElementById('mensagem').textContent = texto;
}

// Cria o cartão de um pedido. Tudo com textContent: nada vira HTML.
function criarCartao(pedido) {
  const cartao = document.createElement('div');
  cartao.className = 'cartao-pedido status-' + pedido.status;

  const titulo = document.createElement('h2');
  titulo.textContent = 'Pedido nº ' + pedido.id;
  cartao.appendChild(titulo);

  const detalhes = document.createElement('p');
  detalhes.textContent =
    formatarHora(pedido.criadoEm) + ' · ' +
    (pedido.tipo === 'entrega' ? 'Entrega' : 'Retirada') + ' · ' +
    ROTULOS[pedido.status];
  cartao.appendChild(detalhes);

  const lista = document.createElement('ul');
  for (const item of pedido.itens) {
    const linha = document.createElement('li');
    linha.textContent = item.quantidade + 'x ' + item.nome + ' (' + item.tamanho + ')';
    lista.appendChild(linha);
  }
  cartao.appendChild(lista);

  // V8: imprimir a via da cozinha (sem dados pessoais)
  const botaoImprimir = document.createElement('button');
  botaoImprimir.textContent = 'Imprimir via';
  botaoImprimir.className = 'botao-secundario';
  botaoImprimir.addEventListener('click', function () {
    imprimirVia(pedido);
  });
  cartao.appendChild(botaoImprimir);

  // O próximo status vem do servidor (a regra não é repetida aqui)
  if (pedido.proximoStatus) {
    const botao = document.createElement('button');
    botao.textContent = 'Avançar para: ' + ROTULOS[pedido.proximoStatus];
    botao.addEventListener('click', function () {
      avancarStatus(pedido.id, pedido.proximoStatus, botao);
    });
    cartao.appendChild(botao);
  }

  return cartao;
}

// V8: preenche a área da via e abre a impressão do navegador
function imprimirVia(pedido) {
  const area = document.getElementById('via-impressao');
  area.innerHTML = '';
  for (const linha of montarLinhasDaVia(pedido)) { // via.js
    const paragrafo = document.createElement('p');
    paragrafo.textContent = linha;
    area.appendChild(paragrafo);
  }
  document.body.classList.add('imprimindo');
  window.print();
}

// Depois de imprimir (ou cancelar), a tela volta ao normal
window.addEventListener('afterprint', function () {
  document.body.classList.remove('imprimindo');
});

function mostrarPedidos(pedidos) {
  const area = document.getElementById('pedidos');
  area.innerHTML = '';
  if (pedidos.length === 0) {
    const vazio = document.createElement('p');
    vazio.textContent = 'Nenhum pedido em aberto.';
    area.appendChild(vazio);
    return;
  }
  for (const pedido of pedidos) {
    area.appendChild(criarCartao(pedido));
  }
}

async function buscarPedidos() {
  const resposta = await fetch(API + '/api/pedidos?status=novo,em_preparo,pronto', {
    headers: cabecalhosDeAcesso()
  });
  if (resposta.status === 401) {
    sair();
    throw new Error('Senha da cozinha incorreta.');
  }
  if (!resposta.ok) {
    throw new Error('Resposta inesperada do servidor.');
  }
  return resposta.json();
}

async function avancarStatus(id, novoStatus, botao) {
  botao.disabled = true;
  try {
    const resposta = await fetch(API + '/api/pedidos/' + id + '/status', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...cabecalhosDeAcesso() },
      body: JSON.stringify({ status: novoStatus })
    });
    if (!resposta.ok) {
      const conteudo = await resposta.json();
      mostrarMensagem(conteudo.erro || 'Não foi possível mudar o status.');
    } else {
      mostrarMensagem('');
    }
  } catch (erro) {
    mostrarMensagem('Sem conexão com o servidor.');
  }
  await atualizar(); // redesenha com o estado verdadeiro do servidor
}

async function atualizar() {
  try {
    mostrarPedidos(await buscarPedidos());
    document.getElementById('ultima-atualizacao').textContent =
      'Última atualização: ' + new Date().toLocaleTimeString('pt-BR');
  } catch (erro) {
    mostrarMensagem(erro.message === 'Resposta inesperada do servidor.'
      ? 'Não foi possível carregar os pedidos.'
      : erro.message);
  }
}

// ---- Acesso (V6): a senha da cozinha fica só na memória desta aba ----
let senhaCozinha = '';
let ligado = false;

function cabecalhosDeAcesso() {
  return senhaCozinha ? { Authorization: 'Bearer ' + senhaCozinha } : {};
}

function sair() {
  senhaCozinha = '';
  ligado = false;
  document.getElementById('form-login').hidden = false;
}

// Polling com setTimeout: a próxima busca só começa quando a anterior termina
async function ciclo() {
  if (!ligado) {
    return;
  }
  await atualizar();
  if (ligado) {
    setTimeout(ciclo, INTERVALO_MS);
  }
}

document.getElementById('form-login').addEventListener('submit', function (evento) {
  evento.preventDefault();
  senhaCozinha = document.getElementById('senha').value;
  document.getElementById('senha').value = '';
  document.getElementById('form-login').hidden = true;
  mostrarMensagem('');
  if (!ligado) {
    ligado = true;
    ciclo();
  }
});
