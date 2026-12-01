# ADR-008 - Horário de funcionamento e fuso horário

> Rascunho preparado com a IA. Revise com suas palavras.

## Contexto
A pizzaria só deve aceitar pedidos no horário de funcionamento. O servidor de produção (Render) usa o horário UTC, que é 3 horas à frente do Ceará. Pizzarias costumam fechar depois da meia-noite.

## Alternativas
1. Usar o horário do servidor (UTC): mais simples, mas a pizzaria "abriria" 3 horas errado.
2. Usar o horário do navegador do cliente: o cliente pode mudar o relógio e burlar.
3. Fuso fixo `America/Fortaleza` no servidor, calculado com `Intl.DateTimeFormat` (já vem no Node).

## Decisão
Opção 3. Horários guardados em minutos desde 00:00 (`configuracoes`), padrão 00:00 às 24:00 (aberto). A abertura pode ser depois do fechamento (cruza a meia-noite). A regra é pura (`services/horario.js`) e recebe o "agora" por parâmetro, para os testes escolherem a hora.

## O que acontece ao fechar
Pedidos novos recebem 409 com o horário; o cardápio mostra o aviso e desliga o botão. Pedidos já feitos continuam na cozinha normalmente.

## Consequências
* Melhora: horário certo em qualquer servidor; o cliente não burla mudando o relógio; testes não dependem da hora em que rodam.
* Piora: um só horário para todos os dias (sem horário diferente no domingo nem feriados); se a pizzaria mudar de cidade/fuso, é preciso mudar a constante `FUSO_HORARIO`.
