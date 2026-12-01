const app = require('./app');
const { obterPool } = require('./db');

const PORT = 3000;

app.listen(PORT, async () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  // Confere o banco ao ligar, para avisar cedo se o Docker estiver desligado
  try {
    await obterPool().query('SELECT 1');
    console.log('Banco de dados: conectado');
  } catch (erro) {
    console.error(`Banco de dados: SEM conexão (${erro.code || erro.message}).`);
    console.error('Confira: Docker Desktop aberto, "docker compose ps" (healthy) e backend/.env preenchido.');
  }
});
