// Cria as tabelas (db/schema.sql) e insere o cardápio fictício (db/seed.sql).
// Uso: npm run db:criar   (pode rodar mais de uma vez sem duplicar nada)
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { lerConfigBanco } = require('../src/config');

async function executarArquivo(conexao, nomeArquivo) {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', nomeArquivo), 'utf8');
  await conexao.query(sql);
  console.log(`✔ ${nomeArquivo} executado`);
}

async function main() {
  // multipleStatements: true SÓ AQUI, porque os arquivos .sql têm vários comandos
  // e não recebem nada digitado por usuários. O servidor NÃO usa essa opção.
  const conexao = await mysql.createConnection({ ...lerConfigBanco(), multipleStatements: true });
  try {
    await executarArquivo(conexao, 'schema.sql');
    await executarArquivo(conexao, 'seed.sql');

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
