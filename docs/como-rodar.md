# Como rodar o projeto

## Requisitos
- Node.js (LTS) e Git
- Docker Desktop aberto, com "Engine running"

## Primeira vez
1. `cd backend`
2. `npm install`
3. Copie `.env.example` para `.env` e troque as QUATRO senhas (banco root, banco app, admin e cozinha). Gere cada uma com:
   `node -e "console.log(require('crypto').randomBytes(18).toString('base64url'))"`
4. Suba o banco (PowerShell): `docker compose up -d` e espere `docker compose ps` mostrar `(healthy)`.
5. Crie/atualize as tabelas e o cardápio: `npm run db:criar` (aplica as migrations e o cardápio)
6. Ligue o servidor: `npm run dev`
7. Abra: cliente http://localhost:3000 · cozinha http://localhost:3000/cozinha.html · admin http://localhost:3000/admin.html

## Comandos
| Comando (na pasta `backend`) | O que faz |
| --- | --- |
| `npm run dev` | Liga o servidor e reinicia ao salvar |
| `npm test` | Testes unitários (não precisam do banco) |
| `npm run test:banco` | Testes com o banco: API, transação, LGPD (Docker ligado) |
| `npm run db:criar` | Migrations + cardápio (pode repetir sem duplicar) |
| `npm run db:migrar` | Só aplica migrations novas (`db/migrations`) |
| `npm run db:anonimizar` | LGPD: anonimiza pedidos com mais de 30 dias (rodar toda semana) |
| `npm run db:anonimizar -- --telefone "<número>"` | LGPD: pedido de eliminação de um titular |
| `docker compose stop` | Para o banco (dados ficam) |
| `docker compose down` | Remove o container (dados ficam no volume) |
| `docker compose down -v` | Remove o container **e apaga todos os dados** |
