# ADR-001 - Prazo de retenção dos dados dos clientes

## Contexto
Na V4, os pedidos passam a ser salvos no MySQL e contêm nome, telefone e endereço dos clientes. Precisamos definir por quanto tempo guardar esses dados pessoais e o que fazer depois, respeitando o princípio da necessidade da LGPD (guardar só pelo tempo indispensável para resolver problemas com o pedido).

## Alternativas
1. Guardar os dados para sempre (aumenta o risco em caso de vazamento).
2. Guardar por 90 dias (cobre reclamações tardias, mas retém dados pessoais sem necessidade para venda de comida).
3. Guardar por 30 dias (prazo mínimo suficiente para tratar problemas ou reclamações do pedido).
4. Apagar o pedido inteiro após o prazo (perde o histórico financeiro e a ligação com `itens_pedido`).
5. Anonimizar após o prazo (apaga apenas nome, telefone e endereço, mantendo sabores, valores e data).

## Decisão
Manter os dados pessoais por **30 dias** a partir da criação do pedido (com tolerância de até uma semana por conta da rotina semanal) e, depois disso, **anonimizar** via `UPDATE` manual semanal. Escolhi **30 dias** (em vez de 90) porque problemas com entrega de pizza são reclamados no mesmo dia ou em poucos dias, reduzindo a exposição de dados. Escolhi **anonimizar** (em vez de apagar) para preservar os números de vendas para relatórios futuros (V8) sem quebrar as chaves estrangeiras. A execução será **manual** na V4 porque o sistema ainda não tem painel administrativo nem rotinas automáticas.

## Consequências
* **Melhora:** Menos dados pessoais expostos em caso de vazamento; histórico de vendas preservado para relatórios; conformidade com o princípio da necessidade da LGPD.
* **Piora:** Reclamações feitas após 30 dias não permitem identificar o cliente no banco; como o `UPDATE` é semanal, um pedido que complete 30 dias logo após uma execução pode ficar até **37 dias** armazenado até a rodada seguinte (e depende de disciplina humana para não ser esquecido); as colunas `nome`, `telefone` e `endereco` não podem ter `NOT NULL` no banco, deixando a validação de obrigatoriedade apenas no código do backend.