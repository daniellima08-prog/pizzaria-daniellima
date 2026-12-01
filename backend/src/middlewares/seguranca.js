// Cabeçalhos de segurança e CORS (V7). Sem pacotes extras: tudo visível aqui.

// Diz ao navegador o que esta página pode carregar e fazer.
function cabecalhosDeSeguranca(req, res, next) {
  res.set({
    // Só scripts, estilos e chamadas do próprio site; a página não pode ir dentro de um <iframe>
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; " +
      "connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    'X-Content-Type-Options': 'nosniff', // não "adivinhar" o tipo do arquivo
    'X-Frame-Options': 'DENY',            // proteção extra contra iframe (navegadores antigos)
    'Referrer-Policy': 'no-referrer'      // não vazar o endereço da página para outros sites
  });
  // Em produção (HTTPS), avisa o navegador para usar só HTTPS por 180 dias
  if (process.env.NODE_ENV === 'production') {
    res.set('Strict-Transport-Security', 'max-age=15552000');
  }
  next();
}

// CORS: só os endereços em FRONT_ORIGIN (separados por vírgula) podem chamar a API
// a partir de OUTRO site. Vazio = só o próprio servidor (o front é servido pelo Express).
function cors(req, res, next) {
  const permitidos = (process.env.FRONT_ORIGIN || '')
    .split(',')
    .map((origem) => origem.trim())
    .filter(Boolean);
  const origem = req.get('Origin');

  if (origem && permitidos.includes(origem)) {
    res.set({
      'Access-Control-Allow-Origin': origem,
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      Vary: 'Origin'
    });
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204); // resposta à "pergunta prévia" (preflight) do navegador
    }
  }
  return next();
}

module.exports = { cabecalhosDeSeguranca, cors };
