# Roteiro de estudo para a defesa oral

> Material de estudo preparado com a IA. Na defesa você não pode consultar a IA:
> leia os arquivos citados, rode os testes e treine falar em voz alta.

## 1. Arquitetura (desenhar à mão)
Navegador (`frontend/`: cardápio, cozinha, admin) → Express (`backend/src/app.js`) →
rotas (`routes/`) → regras (`services/`, sem banco) → dados (`data/`, SQL) → MySQL/TiDB.
Em produção: Render (HTTPS) + TiDB Cloud (TLS). Senhas nas variáveis de ambiente, nunca no Git.

## 2. Caminho de um pedido (do formulário ao banco)
1. `frontend/script.js`: monta o JSON e faz `fetch('POST /api/pedidos')`.
2. `app.js`: cabeçalhos de segurança, CORS, `express.json` (corpo grande → 413), limite de 10 pedidos/min por IP (429).
3. `routes/pedidos.js`: loja fechada? (409, `services/horario.js`) → busca sabores no banco → `validarPedido` (400) → `montarPedido` (recalcula o total com preços do banco) → `problemaNoTroco` (400).
4. `data/pedidosDados.js` → `criarPedido` grava `pedidos` e `itens_pedido` numa transação (tudo ou nada), com `?` (sem SQL injection).
5. Resposta 201 com número e total → o front mostra a confirmação e o link do WhatsApp.
6. A cozinha vê o pedido no próximo ciclo de 5 s (`cozinha.js`), sem nome, telefone nem endereço.

## 3. Trechos que podem ser sorteados (saiba explicar)
- `services/calcularTotal.js`: soma preço × quantidade; taxa só na entrega; valores em centavos.
- `services/statusPedido.js`: tabela de transições; 409 se pular etapa.
- `services/horario.js`: minutos desde 00:00; horário que cruza a meia-noite.
- `middlewares/autenticacao.js`: senha comparada em tempo constante; 401 e 503.
- `data/pedidosDados.js` → `anonimizarAntigos`: LGPD, 30 dias (ADR-001).
- `frontend/via.js`: o que vai na via da cozinha (ADR-009).

## 4. Um erro da IA que você encontrou
Escolha um do relatório reflexivo e saiba mostrar o commit de correção (`git log --oneline`).

## 5. Alterar uma regra ao vivo (ex.: taxa de entrega)
- Pelo sistema: admin → taxa de entrega → salvar → fazer um pedido de entrega e conferir o total.
- Pelo código (ex.: limite de quantidade): mudar `QUANTIDADE_MAXIMA` em `services/regras.js`, rodar `npm test`, ajustar o teste que quebrar e explicar por quê.

## 6. Comandos para ter na ponta da língua (pasta `backend`)
`docker compose up -d` · `npm run db:criar` · `npm run dev` · `npm test` · `npm run test:banco` · `npm run db:anonimizar -- --telefone "<número fictício>"`
