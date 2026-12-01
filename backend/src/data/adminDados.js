// Camada de dados do admin (V6). Todas as consultas parametrizadas.
const { obterPool } = require('../db');
const { TAMANHOS } = require('../services/regras');

// Todos os sabores, inclusive esgotados e desativados (o cardápio público não mostra os desativados)
async function listarTodosSabores() {
  const [linhas] = await obterPool().execute(
    `SELECT s.id, s.nome, s.disponivel, s.ativo, p.tamanho, p.valor_centavos
       FROM sabores s
       LEFT JOIN precos p ON p.sabor_id = s.id
      ORDER BY s.id`
  );
  const porId = new Map();
  for (const linha of linhas) {
    if (!porId.has(linha.id)) {
      porId.set(linha.id, {
        id: linha.id,
        nome: linha.nome,
        disponivel: Boolean(linha.disponivel),
        ativo: Boolean(linha.ativo),
        precos: {}
      });
    }
    if (linha.tamanho) {
      porId.get(linha.id).precos[linha.tamanho] = linha.valor_centavos;
    }
  }
  return [...porId.values()];
}

async function saborExiste(id) {
  const [linhas] = await obterPool().execute('SELECT id FROM sabores WHERE id = ?', [id]);
  return linhas.length > 0;
}

// Cria o sabor e os 3 preços numa transação (ou entra tudo, ou nada)
async function criarSabor({ nome, precos }) {
  const conexao = await obterPool().getConnection();
  try {
    await conexao.beginTransaction();
    const [resultado] = await conexao.execute(
      'INSERT INTO sabores (nome, disponivel, ativo) VALUES (?, TRUE, TRUE)',
      [nome]
    );
    for (const tamanho of TAMANHOS) {
      await conexao.execute(
        'INSERT INTO precos (sabor_id, tamanho, valor_centavos) VALUES (?, ?, ?)',
        [resultado.insertId, tamanho, precos[tamanho]]
      );
    }
    await conexao.commit();
    return resultado.insertId;
  } catch (erro) {
    await conexao.rollback();
    throw erro; // ER_DUP_ENTRY (nome repetido) vira 409 na rota
  } finally {
    conexao.release();
  }
}

// Atualiza nome e preços. Pedidos antigos NÃO mudam: o preço deles foi copiado (V4).
async function atualizarSabor(id, { nome, precos }) {
  const conexao = await obterPool().getConnection();
  try {
    await conexao.beginTransaction();
    await conexao.execute('UPDATE sabores SET nome = ? WHERE id = ?', [nome, id]);
    for (const tamanho of TAMANHOS) {
      await conexao.execute(
        `INSERT INTO precos (sabor_id, tamanho, valor_centavos) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE valor_centavos = ?`,
        [id, tamanho, precos[tamanho], precos[tamanho]]
      );
    }
    await conexao.commit();
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

async function alterarDisponibilidade(id, disponivel) {
  await obterPool().execute('UPDATE sabores SET disponivel = ? WHERE id = ?', [disponivel, id]);
}

async function alterarAtivo(id, ativo) {
  await obterPool().execute('UPDATE sabores SET ativo = ? WHERE id = ?', [ativo, id]);
}

async function atualizarTaxaEntrega(valor) {
  await obterPool().execute(
    `INSERT INTO configuracoes (chave, valor) VALUES ('taxa_entrega', ?)
     ON DUPLICATE KEY UPDATE valor = ?`,
    [valor, valor]
  );
}

module.exports = {
  listarTodosSabores,
  saborExiste,
  criarSabor,
  atualizarSabor,
  alterarDisponibilidade,
  alterarAtivo,
  atualizarTaxaEntrega
};
