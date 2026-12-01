# ADR-003 - Como criar as tabelas do banco

> Rascunho preparado com a IA. Revise com suas palavras.

## Contexto
As tabelas da V4 precisam ser criadas no MySQL que roda no Docker, e o cardápio inicial precisa ser inserido.

## Alternativas
1. Colocar o `schema.sql` na pasta `/docker-entrypoint-initdb.d` do container: o MySQL executa sozinho, mas **só na primeira inicialização** (volume vazio), a mesma regra das senhas.
2. Um script do Node (`npm run db:criar`) que executa `db/schema.sql` e `db/seed.sql` quando chamado.

## Decisão
Opção 2. O script pode rodar a qualquer momento, inclusive com o volume já criado, e pode rodar de novo sem duplicar nada (`CREATE TABLE IF NOT EXISTS` e `INSERT IGNORE`). É um primeiro passo em direção às migrations da V8.

## Consequências
* Melhora: controle de quando o banco é criado; não é preciso apagar o volume para recriar tabelas; o mesmo comando serve para quem baixar o projeto.
* Piora: é um passo a mais para lembrar (`npm run db:criar` depois de subir o Docker); o script usa `multipleStatements`, aceitável só porque os arquivos `.sql` não recebem dados de usuários; mudar uma tabela que já existe exige um comando novo (ainda não há migrations).
