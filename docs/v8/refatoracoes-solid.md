# Refatorações SOLID (V8, Passo 2: "refatore antes de crescer")

> Rascunho preparado com a IA. Revise com suas palavras. Os testes (`npm test` e `npm run test:banco`) passaram antes e depois de cada refatoração.

## 1. A rota de pedidos só coordena o HTTP (SRP)
**Princípio:** Responsabilidade Única (S do SOLID): cada módulo deve ter um só motivo para mudar.

**Antes** (`routes/pedidos.js`, V3 a V7): a rota `POST /api/pedidos` fazia tudo: lia o corpo, montava os itens com o preço do banco, recalculava o total, limpava nome/telefone/endereço e gravava.
```js
const { nome, telefone, tipo, endereco, itens } = req.body;
const itensDoPedido = itens.map((item) => { /* busca o sabor e copia o preço */ });
const { subtotal, taxa, total } = calcularTotal(itensDoPedido, tipo, taxaEntrega, listaSabores);
const pedido = { nome: nome.trim(), telefone: normalizarTelefone(telefone), /* ... */ };
```

**Depois:** a montagem foi para `services/montarPedido.js` (função pura). A rota ficou com 4 passos: buscar dados, validar, montar, gravar.
```js
const pedido = montarPedido(req.body, listaSabores, await obterTaxaEntrega());
const { id, criadoEm } = await criarPedido(pedido);
```
**Ganho:** a regra de montar o pedido agora tem teste próprio (`test/montarPedido.test.js`) sem servidor nem banco; mudar o formato da resposta HTTP não mexe na regra, e vice-versa. A evolução de forma de pagamento entrou só no `montarPedido`.

## 2. Uma única regra de texto para nomes, telefones e endereços (SRP / DRY)
**Princípio:** Responsabilidade Única + "não se repita" (DRY).

**Antes:** `validarPedido.js` tinha `textoPreenchido` e `problemaNoTexto`; `validarSabor.js` repetia a checagem de nome vazio, tamanho e caracteres de controle com outro código (e chegou a importar a expressão regular de dentro do `validarPedido`).

**Depois:** `services/validarTexto.js` concentra as regras de texto; os dois validadores usam o mesmo módulo.
```js
const { textoPreenchido, problemaNoTexto } = require('./validarTexto');
```
**Ganho:** corrigir uma regra de texto (por exemplo, um novo caractere proibido) é mudar um lugar só; o `validarSabor` não depende mais do `validarPedido`.

## 3. Transação em um só lugar (SRP / DRY)
**Princípio:** Responsabilidade Única: separar O QUE gravar de COMO garantir "tudo ou nada".

**Antes:** `criarPedido`, `criarSabor` e `atualizarSabor` repetiam o mesmo bloco:
```js
const conexao = await obterPool().getConnection();
try {
  await conexao.beginTransaction();
  /* INSERTs */
  await conexao.commit();
} catch (erro) {
  await conexao.rollback();
  throw erro;
} finally {
  conexao.release();
}
```

**Depois:** `db.js` tem `comTransacao(trabalho)`; as funções só dizem o que gravar.
```js
return comTransacao(async (conexao) => {
  /* INSERTs */
});
```
**Ganho:** esquecer o `rollback` ou o `release` numa função nova deixa de ser possível; o teste de falha da transação continua passando.

## Onde ainda há violação (decidi não corrigir agora)
- **Inversão de Dependência (D):** as rotas importam diretamente os módulos de dados (`data/*.js`). Para trocar o banco nos testes, seria preciso injetar as dependências (por exemplo, `criarRotasPedidos({ dados })`). Não corrigi porque os testes de integração já usam o banco real e a mudança tocaria todas as rotas.
- **Aberto/Fechado (O):** o `validarPedido` cresce com um `if` para cada campo novo. Uma lista de regras (cada uma uma função) evitaria isso; ficou para quando houver mais campos.
- **Inversão de Dependência aplicada no código novo:** a evolução de horário de funcionamento recebe o "agora" como parâmetro (`estaAberta(minutosAgora, ...)`), em vez de chamar o relógio por dentro, o que permite testar qualquer horário.
