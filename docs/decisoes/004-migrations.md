# ADR-004 - Mudanças no banco por migrations

> Rascunho preparado com a IA. Revise com suas palavras.

## Contexto
Na V6, a tabela `sabores` precisou de uma coluna nova (`ativo`). O banco de cada pessoa (e o de produção, na V7) já existe e tem dados: não dá para apagar e recriar.

## Alternativas
1. Editar o `schema.sql` e recriar o banco (`docker compose down -v`): perde todos os pedidos.
2. Pedir para cada pessoa rodar um `ALTER TABLE` à mão: fácil de esquecer ou rodar duas vezes.
3. Migrations numeradas (`db/migrations/001_...sql`, `002_...sql`) e uma tabela `migracoes` que registra quais já foram aplicadas; `npm run db:migrar` aplica só as novas.

## Decisão
Opção 3. O antigo `schema.sql` virou a migration `001`. Toda mudança nova no banco é um arquivo novo; migrations antigas nunca são editadas (regra da V8).

## Consequências
* Melhora: o mesmo comando atualiza qualquer banco (o meu, o de um colega, o de produção) sem perder dados; o histórico das mudanças fica no Git.
* Piora: no MySQL, `CREATE`/`ALTER TABLE` não podem ser desfeitos com `ROLLBACK`: se uma migration falhar no meio, é preciso corrigir à mão. Por isso cada migration é pequena. Não há "desfazer migration" automático.
