// Conexão com o MySQL usando o driver mysql2 (versão com Promises).
const mysql = require('mysql2/promise');
const { lerConfigBanco } = require('./config');

let pool = null;

// "Pool" = um conjunto de conexões reaproveitadas, em vez de abrir uma nova a cada pedido.
function obterPool() {
  if (!pool) {
    pool = mysql.createPool({
      ...lerConfigBanco(),
      waitForConnections: true,
      connectionLimit: 5,
      timezone: 'Z' // datas tratadas em UTC, igual ao MySQL do container
      // multipleStatements fica DESLIGADO (padrão): um único comando por consulta,
      // o que reduz o estrago de uma eventual injeção de SQL.
    });
  }
  return pool;
}

async function fecharPool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

// Executa "trabalho" dentro de uma transação (V8, refatoração SRP/DRY).
// Quem chama só diz O QUE gravar; aqui fica COMO garantir "tudo ou nada":
// START TRANSACTION -> trabalho -> COMMIT; se der erro -> ROLLBACK; sempre devolve a conexão.
async function comTransacao(trabalho) {
  const conexao = await obterPool().getConnection();
  try {
    await conexao.beginTransaction();
    const resultado = await trabalho(conexao);
    await conexao.commit();
    return resultado;
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

module.exports = { obterPool, fecharPool, comTransacao };
