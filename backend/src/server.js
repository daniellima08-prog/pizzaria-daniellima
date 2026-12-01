const app = require('./app');
const { obterPool } = require('./db');

// V7: em produção a porta vem do provedor (variável PORT); no computador, 3000
const PORT = Number(process.env.PORT || 3000);

app.listen(PORT, async () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  // V6: avisa se as senhas do admin e da cozinha estão faltando ou curtas demais
  for (const nome of ['SENHA_ADMIN', 'SENHA_COZINHA']) {
    const senha = process.env[nome] || '';
    if (senha.length < 12) {
      console.warn(`Atenção: ${nome} ausente ou com menos de 12 caracteres no .env.`);
    }
  }
  // Confere o banco ao ligar, para avisar cedo se o Docker estiver desligado
  try {
    await obterPool().query('SELECT 1');
    console.log('Banco de dados: conectado');
  } catch (erro) {
    console.error(`Banco de dados: SEM conexão (${erro.code || erro.message}).`);
    console.error('Confira: Docker Desktop aberto, "docker compose ps" (healthy) e backend/.env preenchido.');
  }
});
