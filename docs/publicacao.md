# Publicação na internet (V7)

> Planos gratuitos mudam com frequência. Antes de seguir, confira nos sites oficiais:
> Render (https://render.com/docs/free) e TiDB Cloud (https://docs.pingcap.com/tidbcloud/).

## Arquitetura em produção
```
Celular / navegador  --HTTPS-->  Render (Node + Express: front + API)  --TLS-->  TiDB Cloud Starter (compatível com MySQL)
```
Um único serviço no Render entrega as páginas e a API (mesmo endereço, sem CORS). O banco fica num provedor externo, com conexão criptografada.

## Por que TiDB Cloud e não MySQL "puro"? (ADR-006)
O plano gratuito de MySQL da Aiven, a opção mais citada, deixou de aceitar novos serviços em novembro de 2026. O TiDB Cloud Starter tem plano gratuito e fala o protocolo do MySQL (o mesmo driver `mysql2`). Alternativa com MySQL de verdade: Aiven Developer (pago). Detalhes no `docs/decisoes/006-provedor-do-banco.md`.

## Passo 1. Banco no TiDB Cloud
1. Crie uma conta em https://tidbcloud.com e um cluster **Starter** do tipo **MySQL-compatible** (plano gratuito). Escolha a região mais próxima disponível.
2. No cluster, clique em **Connect**. Anote (SEM colar em nenhum arquivo do projeto):
   - **host** e **port** (geralmente 4000);
   - **user** (começa com um prefixo, ex.: `xxxx.root`);
   - gere a **senha** ali mesmo.
3. Abra o **SQL Editor** do TiDB Cloud e crie o banco:
   ```sql
   CREATE DATABASE pizzaria;
   ```
4. (Recomendado, privilégio mínimo) crie um usuário só para o app, com o prefixo do seu cluster:
   ```sql
   CREATE USER 'xxxx.pizzaria_app' IDENTIFIED BY '<senha-forte-gerada>';
   GRANT ALL PRIVILEGES ON pizzaria.* TO 'xxxx.pizzaria_app';
   ```
   Confira a sintaxe de usuários do Starter na documentação do TiDB Cloud.

## Passo 2. Serviço no Render
1. Crie uma conta em https://render.com e conecte o GitHub (autorize o acesso ao repositório **privado** `pizzaria-...`).
2. **New → Blueprint**, escolha o repositório. O Render lê o `render.yaml`.
   - **Branch:** escolha `main` (ela recebe cada versão quando o branch da versão é juntado). Correção: a versão anterior deste guia indicava o branch da versão, o que estava errado.
3. O Render pede os valores marcados com `sync: false`. Preencha:
   | Variável | Valor |
   | --- | --- |
   | `DB_HOST` | host do TiDB |
   | `MYSQL_PORT` | porta do TiDB (ex.: 4000) |
   | `MYSQL_USER` | usuário do Passo 1 |
   | `MYSQL_PASSWORD` | senha do Passo 1 |
   | `MYSQL_DATABASE` | `pizzaria` |
   | `SENHA_ADMIN` | senha NOVA (diferente da do seu computador) |
   | `SENHA_COZINHA` | senha NOVA |
   `NODE_ENV=production` e `DB_SSL=true` já vêm do `render.yaml`.
4. Clique em **Apply/Deploy** e acompanhe o **log**. O esperado:
   ```
   ✔ migration aplicada: 001_esquema_inicial.sql
   ✔ migration aplicada: 002_sabores_ativo.sql
   ✔ seed.sql executado
   Servidor rodando na porta ...
   Banco de dados: conectado
   ✔ migration aplicada: 003_forma_pagamento.sql
   ✔ migration aplicada: 004_horario_funcionamento.sql
   ```
   Se der erro, copie o erro completo do log e peça a causa antes da correção.
5. Copie o endereço `https://...onrender.com` e coloque no README (campo "Link publicado").

## Passo 3. Teste em produção (dados fictícios)
- No celular: abra o link, faça um pedido de entrega e um de retirada.
- `/cozinha.html` (senha da cozinha): o pedido aparece; avance até "entregue".
- `/admin.html` (senha do admin): esgote um sabor e confira no cardápio; volte ao normal.
- Confira que o endereço começa com `https://` (cadeado).

## O que muda do computador para a produção
| | Computador | Produção |
| --- | --- | --- |
| Endereço | http://localhost:3000 | https://...onrender.com (HTTPS automático do Render) |
| Porta | 3000 | `PORT` definida pelo Render |
| Banco | MySQL 8.4 no Docker, só em 127.0.0.1 | TiDB Cloud, conexão com TLS (`DB_SSL=true`) |
| Senhas | `backend/.env` (fora do Git) | painel do Render (fora do Git) |
| `NODE_ENV` | (vazio) | `production`: ativa `trust proxy` e HSTS |
| Migrations | `npm run db:criar` à mão | rodam sozinhas a cada início (`startCommand`) |

## Cold start (plano gratuito)
O Render desliga o serviço gratuito depois de 15 minutos sem acesso. O próximo acesso precisa "acordar" o servidor, o que pode levar de alguns segundos a cerca de um minuto. Para o cliente da pizzaria, o primeiro acesso depois de um tempo parado parece travado. Saídas: plano pago (sem desligar) ou aceitar a espera neste projeto acadêmico.

## Checklist de produção
- [ ] HTTPS ativo (cadeado no navegador)
- [ ] Nenhuma senha no repositório nem no histórico (`git log -p | grep -i senha` só mostra nomes de variáveis)
- [ ] Dados reais de clientes só em produção; testes com dados fictícios
- [ ] `/admin.html` e `/cozinha.html` pedem senha (401 sem senha)
- [ ] Logs do Render sem telefone (só número e total do pedido)
- [ ] README com como rodar e o link publicado

## Se um segredo for enviado ao GitHub por engano
1. **Troque a senha imediatamente** (no TiDB e/ou no Render). Apagar o arquivo num commit novo NÃO basta: o histórico guarda o valor.
2. Avise o professor.
3. Registre no diário o que aconteceu e o que mudou.
