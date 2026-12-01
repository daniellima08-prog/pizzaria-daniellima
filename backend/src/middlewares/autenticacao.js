// Proteção simples de rotas por senha (V6).
// A senha fica numa variável de ambiente (backend/.env), nunca no código nem no Git.
// O navegador envia a senha no cabeçalho:  Authorization: Bearer <senha>
const crypto = require('crypto');

// Compara em tempo constante (timingSafeEqual) para não "vazar" pela demora
// quantas letras da senha estavam certas. O hash deixa os dois lados do mesmo tamanho.
function senhasIguais(recebida, esperada) {
  const a = crypto.createHash('sha256').update(recebida).digest();
  const b = crypto.createHash('sha256').update(esperada).digest();
  return crypto.timingSafeEqual(a, b);
}

// Cria um middleware que exige a senha guardada em process.env[nomeVariavel].
function exigirSenha(nomeVariavel) {
  return function verificarSenha(req, res, next) {
    const esperada = process.env[nomeVariavel];
    // Sem senha configurada, ninguém entra (falha fechada, nunca aberta)
    if (!esperada) {
      return res.status(503).json({ erro: `Acesso não configurado: defina ${nomeVariavel} no .env.` });
    }

    const cabecalho = req.get('Authorization') || '';
    const recebida = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : '';
    if (!recebida || !senhasIguais(recebida, esperada)) {
      return res.status(401).json({ erro: 'Senha ausente ou incorreta.' });
    }
    return next();
  };
}

module.exports = { exigirSenha };
