// Limite de requisições por endereço IP (V7, pendência 3b).
// Dificulta encher o banco de pedidos falsos e adivinhar senhas por tentativa.
// Guardado na memória: zera se o servidor reiniciar (aceitável para este projeto).

function criarLimite({ maximo, janelaMs, mensagem }) {
  const contagens = new Map(); // ip -> { quantidade, inicio }

  // Limpa contagens antigas de tempos em tempos (unref: não segura o processo aberto)
  setInterval(() => {
    const agora = Date.now();
    for (const [ip, registro] of contagens) {
      if (agora - registro.inicio > janelaMs) {
        contagens.delete(ip);
      }
    }
  }, janelaMs).unref();

  return function limitar(req, res, next) {
    const agora = Date.now();
    const ip = req.ip;
    let registro = contagens.get(ip);
    if (!registro || agora - registro.inicio > janelaMs) {
      registro = { quantidade: 0, inicio: agora };
      contagens.set(ip, registro);
    }
    registro.quantidade += 1;

    if (registro.quantidade > maximo) {
      const segundos = Math.ceil((registro.inicio + janelaMs - agora) / 1000);
      res.set('Retry-After', String(segundos));
      return res.status(429).json({ erro: mensagem });
    }
    return next();
  };
}

module.exports = { criarLimite };
