// V7: endereço da API vem do config.js (vazio = mesmo servidor)
const API = window.API_BASE || '';

// Painel do admin (V6). Fala só com /api/admin/*, que exige a senha.
// A senha fica numa variável (memória da aba): não vai para localStorage nem cookie.
let senhaAdmin = '';

const TAMANHOS = ['P', 'M', 'G'];

function mostrarMensagem(texto, sucesso) {
  const area = document.getElementById('mensagem');
  area.textContent = texto;
  area.className = sucesso ? 'sucesso' : 'erros';
}

function centavosParaReais(centavos) {
  return (centavos / 100).toFixed(2);
}

// "52,50" ou "52.50" -> 5250. Valor inválido vira null (o servidor responde 400).
function reaisParaCentavos(texto) {
  const numero = Number(String(texto).replace(',', '.'));
  if (String(texto).trim() === '' || !Number.isFinite(numero)) {
    return null;
  }
  return Math.round(numero * 100);
}

// Chamada à API com a senha no cabeçalho Authorization
async function api(metodo, url, corpo) {
  const opcoes = { method: metodo, headers: { Authorization: 'Bearer ' + senhaAdmin } };
  if (corpo !== undefined) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(corpo);
  }
  const resposta = await fetch(API + url, opcoes);
  const conteudo = await resposta.json().catch(() => ({}));
  if (resposta.status === 401) {
    sair('Senha incorreta ou sessão encerrada.');
  }
  return { ok: resposta.ok, status: resposta.status, conteudo };
}

function sair(texto) {
  senhaAdmin = '';
  document.getElementById('area-admin').hidden = true;
  document.getElementById('form-login').hidden = false;
  mostrarMensagem(texto || '', false);
}

function criarCampoPreco(valorCentavos) {
  // Campo de texto com teclado numérico: aceita vírgula ("52,50") em qualquer navegador
  const campo = document.createElement('input');
  campo.type = 'text';
  campo.inputMode = 'decimal';
  campo.maxLength = 10;
  campo.value = valorCentavos === undefined ? '' : centavosParaReais(valorCentavos);
  return campo;
}

function criarBotao(texto, acao) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = texto;
  botao.addEventListener('click', acao);
  return botao;
}

function criarLinhaSabor(sabor) {
  const linha = document.createElement('tr');
  if (!sabor.ativo) {
    linha.className = 'sabor-inativo';
  }

  const celulaNome = document.createElement('td');
  const campoNome = document.createElement('input');
  campoNome.type = 'text';
  campoNome.maxLength = 60;
  campoNome.value = sabor.nome;
  celulaNome.appendChild(campoNome);
  linha.appendChild(celulaNome);

  const camposPreco = {};
  for (const tamanho of TAMANHOS) {
    const celula = document.createElement('td');
    camposPreco[tamanho] = criarCampoPreco(sabor.precos[tamanho]);
    celula.appendChild(camposPreco[tamanho]);
    linha.appendChild(celula);
  }

  const celulaSituacao = document.createElement('td');
  celulaSituacao.textContent =
    (sabor.ativo ? 'Ativo' : 'Desativado') + ' · ' + (sabor.disponivel ? 'Disponível' : 'Esgotado');
  linha.appendChild(celulaSituacao);

  const celulaAcoes = document.createElement('td');
  celulaAcoes.appendChild(criarBotao('Salvar', async function () {
    const precos = {};
    for (const tamanho of TAMANHOS) {
      precos[tamanho] = reaisParaCentavos(camposPreco[tamanho].value);
    }
    const r = await api('PUT', '/api/admin/sabores/' + sabor.id, { nome: campoNome.value, precos });
    await concluir(r, 'Sabor salvo.');
  }));
  celulaAcoes.appendChild(criarBotao(sabor.disponivel ? 'Esgotar' : 'Disponibilizar', async function () {
    const r = await api('PATCH', '/api/admin/sabores/' + sabor.id + '/disponibilidade', { disponivel: !sabor.disponivel });
    await concluir(r, sabor.disponivel ? 'Sabor marcado como esgotado.' : 'Sabor disponível de novo.');
  }));
  celulaAcoes.appendChild(criarBotao(sabor.ativo ? 'Desativar' : 'Reativar', async function () {
    const r = await api('PATCH', '/api/admin/sabores/' + sabor.id + '/ativo', { ativo: !sabor.ativo });
    await concluir(r, sabor.ativo ? 'Sabor desativado.' : 'Sabor reativado.');
  }));
  linha.appendChild(celulaAcoes);

  return linha;
}

// Mostra a mensagem certa e recarrega a tela com o estado do servidor
async function concluir(resultado, textoSucesso) {
  if (resultado.status === 401) {
    return;
  }
  if (resultado.ok) {
    mostrarMensagem(textoSucesso, true);
  } else {
    mostrarMensagem(resultado.conteudo.erro || 'Não foi possível concluir.', false);
  }
  await carregarTudo();
}

async function carregarTudo() {
  const sabores = await api('GET', '/api/admin/sabores');
  if (!sabores.ok) {
    return false;
  }
  const corpoTabela = document.getElementById('tabela-sabores');
  corpoTabela.innerHTML = '';
  for (const sabor of sabores.conteudo) {
    corpoTabela.appendChild(criarLinhaSabor(sabor));
  }

  const taxa = await api('GET', '/api/admin/taxa-entrega');
  if (taxa.ok) {
    document.getElementById('taxa').value = centavosParaReais(taxa.conteudo.taxaEntrega);
  }

  const horario = await api('GET', '/api/admin/horario');
  if (horario.ok) {
    document.getElementById('abertura').value = horario.conteudo.abertura;
    document.getElementById('fechamento').value = horario.conteudo.fechamento;
  }
  return true;
}

document.getElementById('form-login').addEventListener('submit', async function (evento) {
  evento.preventDefault();
  senhaAdmin = document.getElementById('senha').value;
  document.getElementById('senha').value = '';
  if (await carregarTudo()) {
    document.getElementById('form-login').hidden = true;
    document.getElementById('area-admin').hidden = false;
    mostrarMensagem('', true);
  }
});

document.getElementById('botao-sair').addEventListener('click', function () {
  sair('Você saiu.');
});

document.getElementById('form-novo-sabor').addEventListener('submit', async function (evento) {
  evento.preventDefault();
  const precos = {};
  for (const tamanho of TAMANHOS) {
    precos[tamanho] = reaisParaCentavos(document.getElementById('novo-' + tamanho).value);
  }
  const r = await api('POST', '/api/admin/sabores', {
    nome: document.getElementById('novo-nome').value,
    precos
  });
  if (r.ok) {
    document.getElementById('form-novo-sabor').reset();
  }
  await concluir(r, 'Sabor cadastrado.');
});

document.getElementById('form-taxa').addEventListener('submit', async function (evento) {
  evento.preventDefault();
  const r = await api('PUT', '/api/admin/taxa-entrega', {
    taxaEntrega: reaisParaCentavos(document.getElementById('taxa').value)
  });
  await concluir(r, 'Taxa de entrega salva.');
});

document.getElementById('form-horario').addEventListener('submit', async function (evento) {
  evento.preventDefault();
  const r = await api('PUT', '/api/admin/horario', {
    abertura: document.getElementById('abertura').value.trim(),
    fechamento: document.getElementById('fechamento').value.trim()
  });
  await concluir(r, 'Horário salvo.');
});

document.getElementById('form-anonimizar').addEventListener('submit', async function (evento) {
  evento.preventDefault();
  const campo = document.getElementById('telefone-titular');
  if (!window.confirm('Anonimizar TODOS os pedidos deste telefone? Não dá para desfazer.')) {
    return;
  }
  const r = await api('POST', '/api/admin/anonimizar', { telefone: campo.value });
  campo.value = '';
  await concluir(r, 'Pedidos anonimizados: ' + (r.conteudo.anonimizados ?? 0) + '.');
});

document.getElementById('botao-anonimizar-antigos').addEventListener('click', async function () {
  if (!window.confirm('Anonimizar os pedidos com mais de 30 dias? Não dá para desfazer.')) {
    return;
  }
  const r = await api('POST', '/api/admin/anonimizar-antigos');
  await concluir(r, 'Pedidos anonimizados: ' + (r.conteudo.anonimizados ?? 0) + '.');
});
