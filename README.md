# Pizzaria do Seu João

Sistema de pedidos para uma pizzaria: o cliente monta o pedido no cardápio online (retirada ou entrega), o servidor recalcula o total e grava no banco, a cozinha acompanha os pedidos num painel e o Seu João administra sabores, preços e taxa. Projeto da disciplina Arquitetura de Sistemas (IFCE, ADS, 2026.2), feito em versões (V0 a V8) com uma IA como tutora.

**Link publicado:** https://pizzaria-seu-joao.onrender.com

## Telas
| Endereço | Para quem |
| --- | --- |
| `/` | Cliente: cardápio, carrinho e pedido (link do WhatsApp ao final) |
| `/cozinha.html` | Cozinha: pedidos em aberto, atualiza sozinho, imprime a via (senha da cozinha) |
| `/admin.html` | Seu João: sabores, preços, esgotado, taxa, horário de funcionamento e LGPD (senha do admin) |

## Tecnologias
HTML, CSS e JavaScript puro no navegador · Node.js + Express · MySQL 8.4 (Docker no computador; serviço compatível com MySQL na produção) · driver `mysql2` · testes com `node:test`.

## Como rodar no seu computador
Requisitos: Node.js (20.12 ou mais novo), Git e Docker Desktop.

```bash
cd backend
npm install
cp .env.example .env        # depois troque TODAS as senhas do .env
docker compose up -d         # sobe só o banco; espere "docker compose ps" mostrar (healthy)
npm run db:criar             # aplica as migrations e o cardápio fictício
npm run dev                  # http://localhost:3000
```
Gere cada senha com: `node -e "console.log(require('crypto').randomBytes(18).toString('base64url'))"`

## Testes
```bash
npm test             # testes unitários (não precisam do banco)
npm run test:banco   # testes com o banco: API, transação, cozinha, admin, segurança (Docker ligado)
```

## Estrutura de pastas
```
frontend/            páginas do cliente, da cozinha e do admin
backend/
  src/
    server.js        liga o servidor (porta)
    app.js           monta o Express: segurança, rotas, front, erros
    config.js        lê o .env e a configuração do banco
    db.js            conexão (pool) com o MySQL
    routes/          rotas HTTP: sabores, pedidos (cliente e cozinha), admin
    services/        regras de negócio sem banco: cálculo, validações, status
    data/            consultas SQL (sempre parametrizadas)
    middlewares/     senha, cabeçalhos de segurança, CORS, limite de requisições
  db/migrations/     mudanças no banco, numeradas (npm run db:migrar)
  db/seed.sql        cardápio inicial fictício
  scripts/           criar banco, migrar, anonimizar (LGPD)
  test/  test-banco/ testes unitários e de integração
docs/                diários, prompts, decisões (ADRs), LGPD, pendências, publicação
render.yaml          configuração da publicação no Render
```

## Variáveis de ambiente (sem valores reais)
| Variável | Para quê | Onde |
| --- | --- | --- |
| `MYSQL_ROOT_PASSWORD` | senha do administrador do MySQL do Docker | só no computador |
| `MYSQL_DATABASE` | nome do banco | computador e produção |
| `MYSQL_USER` / `MYSQL_PASSWORD` | usuário e senha que o backend usa | computador e produção |
| `MYSQL_PORT` | porta do banco (3306 no Docker) | computador e produção |
| `DB_HOST` | endereço do banco (padrão 127.0.0.1) | produção |
| `DB_SSL` | `true` = conexão criptografada com o banco | produção |
| `SENHA_ADMIN` / `SENHA_COZINHA` | senhas dos painéis (mínimo 12 caracteres) | computador e produção |
| `NODE_ENV` | `production` no provedor | produção |
| `PORT` | definida pelo provedor | produção |
| `FRONT_ORIGIN` | só se o front ficar em outro endereço (CORS) | opcional |
| `LIMITE_PEDIDOS_POR_MINUTO` / `LIMITE_ADMIN_POR_MINUTO` | limites por IP | opcional |

O `.env` nunca vai para o Git (está no `.gitignore`); o `.env.example` mostra os nomes sem valores reais.

## Documentação
- Como publicar: `docs/publicacao.md`
- Segurança e LGPD: `docs/seguranca-lgpd.md`
- Decisões de arquitetura: `docs/decisoes/`
- Diários de cada versão: `docs/diario/`
- Registro de prompts: `docs/prompts.md`
- Pendências conhecidas: `docs/pendencias.md`
- V8 (evoluções): `docs/v8/` (refatorações SOLID, issues e comparação com o cardápio real)
- Preparação para a defesa: `docs/defesa-oral.md`
- Relatório reflexivo: `docs/relatorio-reflexivo.md`
