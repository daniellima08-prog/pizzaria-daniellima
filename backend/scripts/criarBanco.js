// Prepara o banco: aplica as migrations (db/migrations) e insere o cardápio
// fictício (db/seed.sql). Pode rodar mais de uma vez sem duplicar nada.
// Uso: npm run db:criar
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { lerConfigBanco } = require('../src/config');
const { aplicarMigrations } = require('./migrar');

async function main() {
  // multipleStatements: true SÓ AQUI, porque os arquivos .sql têm vários comandos
  // e não recebem nada digitado por usuários. O servidor NÃO usa essa opção.
  const conexao = await mysql.createConnection({ ...lerConfigBanco(), multipleStatements: true });
  try {
    await aplicarMigrations(conexao);

    const seed = fs.readFileSync(path.join(__dirname, '..', 'db', 'seed.sql'), 'utf8');
    await conexao.query(seed);
    console.log('✔ seed.sql executado');

    const [tabelas] = await conexao.query('SHOW TABLES');
    console.log('Tabelas:', tabelas.map((linha) => Object.values(linha)[0]).join(', '));
    const [[{ total }]] = await conexao.query('SELECT COUNT(*) AS total FROM sabores');
    console.log(`Sabores cadastrados: ${total}`);
  } finally {
    await conexao.end();
  }
}

main().catch((erro) => {
  console.error('Erro ao criar o banco:', erro.message);
  console.error('O Docker está rodando? Confira com: docker compose ps');
  process.exitCode = 1;
});
