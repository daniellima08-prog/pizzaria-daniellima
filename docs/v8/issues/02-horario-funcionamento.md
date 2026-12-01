# Issue: Horário de funcionamento

> Copie este texto ao criar a issue no GitHub (aba Issues → New issue).

**Objetivo:** o cardápio "fecha" sozinho fora do horário de funcionamento; o Seu João ajusta o horário no admin.

**Critérios de aceite**
- [ ] Horário guardado no banco (migration nova); padrão "aberto o dia todo" (00:00 às 24:00).
- [ ] Fora do horário, `POST /api/pedidos` devolve 409 com o horário na mensagem.
- [ ] `GET /api/status-loja` diz se está aberta; o cardápio mostra o aviso e desliga o botão.
- [ ] O admin muda o horário (`PUT /api/admin/horario`); formato inválido → 400.
- [ ] Horário que cruza a meia-noite funciona (ex.: 18:00 às 01:00).
- [ ] O fuso é o de Fortaleza, mesmo com o servidor em UTC.
- [ ] Testes calculados à mão: 18:00–23:30 aberta às 20:00 e fechada às 23:30; 18:00–01:00 aberta às 00:30; 23:30 UTC = 20:30 em Fortaleza.
