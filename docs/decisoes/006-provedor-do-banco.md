# ADR-006 - Onde hospedar o banco em produção

> Rascunho preparado com a IA (pesquisa feita em 01/12/2026). Revise com suas palavras e confira os sites oficiais.

## Contexto
A V7 publica o sistema no Render (sugestão da turma). O Render tem plano gratuito para o servidor Node, mas não oferece MySQL. O banco precisa de um provedor externo, de preferência gratuito para um projeto acadêmico.

## Alternativas
1. Aiven for MySQL gratuito: deixou de aceitar novos serviços em 6/11/2026 (e os existentes serão desligados em 21/12/2026).
2. Aiven for MySQL Developer: MySQL de verdade, sempre ligado, pago (cerca de US$ 5/mês).
3. TiDB Cloud Starter: plano gratuito, compatível com o protocolo do MySQL, exige conexão TLS.
4. Trocar para PostgreSQL (gratuito no Render): exigiria reescrever o SQL e o driver.

## Decisão
Opção 3 (TiDB Cloud Starter) para não ter custo, mantendo o mesmo driver `mysql2` e o mesmo SQL. A conexão usa TLS com verificação do certificado (`DB_SSL=true`).

## Consequências
* Melhora: custo zero; nenhuma mudança no código além da configuração de TLS; a conexão com o banco é criptografada.
* Piora: não é o MySQL "oficial": pode haver diferenças (por exemplo, restrições `CHECK` podem não ser aplicadas por padrão no TiDB — a validação no servidor continua protegendo); o banco fica em outro provedor e outra região (mais latência); o plano gratuito pode mudar no futuro (como aconteceu com a Aiven). Se o professor exigir MySQL de verdade, a alternativa 2 funciona sem mudar o código.
