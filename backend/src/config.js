// Lê as configurações do arquivo .env (fora do Git).
// process.loadEnvFile já vem no Node (versão 20.12 ou mais nova): não precisa de pacote extra.
const path = require('path');

const ARQUIVO_ENV = path.join(__dirname, '..', '.env');

try {
  process.loadEnvFile(ARQUIVO_ENV);
} catch (erro) {
  // Sem .env é aceito (ex.: variáveis definidas no sistema, na V7). Outro erro, não.
  if (erro.code !== 'ENOENT') {
    throw erro;
  }
}

function obrigatoria(nome) {
  const valor = process.env[nome];
  if (!valor) {
    throw new Error(`Variável ${nome} não definida. Copie backend/.env.example para backend/.env e preencha.`);
  }
  return valor;
}

// Só é chamada quando o banco é usado: os testes unitários não precisam de .env.
function lerConfigBanco() {
  const host = process.env.DB_HOST || '127.0.0.1';
  const bancoLocal = host === '127.0.0.1' || host === 'localhost';

  return {
    host,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: obrigatoria('MYSQL_USER'),
    password: obrigatoria('MYSQL_PASSWORD'),
    database: obrigatoria('MYSQL_DATABASE'),
    // O MySQL 8 (caching_sha2_password) precisa da chave pública do servidor
    // na primeira conexão sem TLS. Só permitimos isso com o banco NO PRÓPRIO
    // computador, onde não há rede no caminho para alguém trocar a chave.
    // Banco remoto (V7): usar TLS (opção ssl) em vez disso.
    allowPublicKeyRetrieval: bancoLocal
  };
}

module.exports = { lerConfigBanco };
