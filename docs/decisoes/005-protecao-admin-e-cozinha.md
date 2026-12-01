# ADR-005 - Proteção do admin e da cozinha com senha única

> Rascunho preparado com a IA. Revise com suas palavras.

## Contexto
Na V6, o admin muda preços, sabores e a taxa, e anonimiza dados pessoais. A cozinha muda o status dos pedidos. Essas rotas não podem ficar abertas.

## Alternativas
1. Senha única por área (admin e cozinha) em variável de ambiente, enviada no cabeçalho `Authorization` a cada requisição.
2. Login com sessão (cookie) e usuários cadastrados no banco, com senhas guardadas com hash.
3. Token com prazo de validade (por exemplo, JWT).

## Decisão
Opção 1, porque é o que o guia pede nesta versão e não exige tabela de usuários. A senha fica só no `.env` (fora do Git), a comparação é feita em tempo constante, e sem senha configurada ninguém entra (503).

## Consequências (limites desta proteção)
* Todos do admin usam a mesma senha: não dá para saber QUEM mudou um preço, nem tirar o acesso de uma só pessoa (é preciso trocar a senha de todos).
* A senha vai em toda requisição: sem HTTPS (V7), qualquer um na mesma rede poderia lê-la.
* Não há limite de tentativas nesta versão: alguém pode tentar adivinhar a senha (resolvido na V7 com limite de requisições).
* A senha fica só na memória da aba: recarregar a página pede de novo (mais seguro que guardar no navegador, mas menos prático).
* Para um sistema de verdade: usuários individuais, senhas com hash (bcrypt/argon2), sessão com prazo, registro de quem fez cada alteração e limite de tentativas.
