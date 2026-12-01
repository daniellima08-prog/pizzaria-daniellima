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
  const usarTls = process.env.DB_SSL === 'true';

  const config = {
    host,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: obrigatoria('MYSQL_USER'),
    password: obrigatoria('MYSQL_PASSWORD'),
    database: obrigatoria('MYSQL_DATABASE')
  };

  if (usarTls) {
    // V7 (produção): conexão com o banco CRIPTOGRAFADA e com o certificado do
    // servidor conferido (rejectUnauthorized). A senha nunca passa em texto aberto.
    config.ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  } else if (bancoLocal) {
    // Desenvolvimento (V4): banco no próprio computador, sem TLS. O MySQL 8
    // precisa buscar a chave pública do servidor; só permitimos isso localmente.
    config.allowPublicKeyRetrieval = true;
  } else {
    throw new Error('Banco remoto sem TLS não é permitido: defina DB_SSL=true.');
  }

  return config;
}

module.exports = { lerConfigBanco };
