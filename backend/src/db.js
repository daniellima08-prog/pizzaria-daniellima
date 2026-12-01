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

module.exports = { obterPool, fecharPool };
