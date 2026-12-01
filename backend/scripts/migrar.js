// Aplica as migrations de db/migrations em ordem, cada uma uma única vez.
// A tabela "migracoes" guarda quais já foram aplicadas neste banco.
// Uso: npm run db:migrar   (também é chamado pelo npm run db:criar)
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const { lerConfigBanco } = require('../src/config');

const PASTA = path.join(__dirname, '..', 'db', 'migrations');

async function aplicarMigrations(conexao) {
  await conexao.query(
    `CREATE TABLE IF NOT EXISTS migracoes (
       nome VARCHAR(100) PRIMARY KEY,
       aplicada_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
     ) ENGINE=InnoDB`
  );
  const [linhas] = await conexao.query('SELECT nome FROM migracoes');
  const aplicadas = new Set(linhas.map((linha) => linha.nome));

  // Ordem pelo número no começo do nome: 001_..., 002_...
  const arquivos = fs.readdirSync(PASTA).filter((nome) => nome.endsWith('.sql')).sort();
  let novas = 0;
  for (const arquivo of arquivos) {
    if (aplicadas.has(arquivo)) {
      continue;
    }
    const sql = fs.readFileSync(path.join(PASTA, arquivo), 'utf8');
    // Atenção: no MySQL, comandos como CREATE/ALTER TABLE confirmam sozinhos
    // (não dá para desfazer com ROLLBACK). Por isso cada migration é pequena.
    await conexao.query(sql);
    await conexao.execute('INSERT INTO migracoes (nome) VALUES (?)', [arquivo]);
    console.log(`✔ migration aplicada: ${arquivo}`);
    novas += 1;
  }
  if (novas === 0) {
    console.log('✔ nenhuma migration nova');
  }
}

async function main() {
  // multipleStatements só neste script: os .sql não recebem dados de usuários
  const conexao = await mysql.createConnection({ ...lerConfigBanco(), multipleStatements: true });
  try {
    await aplicarMigrations(conexao);
  } finally {
    await conexao.end();
  }
}

module.exports = { aplicarMigrations };

if (require.main === module) {
  main().catch((erro) => {
    console.error('Erro nas migrations:', erro.message);
    process.exitCode = 1;
  });
}
