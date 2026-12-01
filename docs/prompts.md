# Registro de Prompts

| Nº | Versão | Assunto | Resultado | O que aprendi |
| :-: | :-: | --- | --- | --- |
| 001 | V3 | Planejamento da API em Express e estrutura de pastas | Funcionou (gerado por outra IA e a estrutura de pastas foi útil para organizar o projeto). | Declarar o uso de outra IA e definir a estrutura de pastas antes de codificar evita bagunça na separação de rotas e dados. |
| 002 | V3 | Código inicial do backend (dados, rota de sabores, calcularTotal) | Funcionou com ajustes (gerado por outra IA; quebrou o servidor por causa de uma marca de citação colada junto com o código, veio com `pedidos.js` vazio e erros repetidos). | Código gerado por outra IA serve de base, mas não pode ser colado sem revisão; é preciso limpar artefatos e checar arquivos vazios antes de rodar. |
| 003 | V3 | Causa do erro "SyntaxError: Unexpected token ':'" | Funcionou (a causa foi identificada antes de aplicar qualquer correção no código). | Pedir a causa antes de pedir a correção ajuda a identificar o erro exato (uma marca de citação colada quebrando a sintaxe JS) sem aplicar remendos no escuro. |
| 004 | V3 | Plano para os códigos HTTP 400/404/409 (alternativas A, B e C) | Funcionou (escolhida a alternativa A por separar as responsabilidades entre as camadas). | Evitei a alternativa C (que era mais curta, mas misturava HTTP com a regra de cálculo) para manter cada camada isolada: validação decide o status e cálculo só calcula. |
| 005 | V3 | Função validarPedido no servidor | Funcionou (os testes passaram de primeira, ficando aberta a decisão sobre aceitar `saborId` como texto). | Mesmo quando os testes passam, é importante registrar decisões de tipagem (como `saborId` string vs. número) para não gerar inconsistência depois. |
| 006 | V3 | Rota POST /api/pedidos com recálculo do total | Funcionou (os 3 testes com `curl` passaram, incluindo o que tentou adulterar o valor total). | Nunca confiar no total enviado pelo cliente; recalcular o preço no servidor com `calcularTotal` bloqueia manipulação de valores. |
| 007 | V3 | Teste automatizado de calcularTotal e validarPedido | Funcionou com ajustes (o `npm test` rodou o script antigo até o `package.json` ser ajustado). | Não basta escrever o arquivo de teste; é preciso conferir o script configurado no `package.json` para garantir que a suíte certa está rodando. |
| 008 | V3 | Ligar o front ao backend (plano A x B) e usar fetch | Funcionou com ajustes (o teste manual revelou que a confirmação do pedido anterior continuava visível na tela). | Testar o fluxo completo no navegador pega bugs de estado de interface que os testes isolados de backend não enxergam. |
| 009 | V3 | Revisão de bugs e segurança (passo 8), sem aplicar | Funcionou (foram apontados 8 achados; aceitei os 2 mais críticos e adiei os outros 6). | Revisar sem aplicar dá controle para priorizar o que é crítico agora e registrar o restante sem quebrar o que já funciona. |
| 010 | V3 | Correção dos itens 1 e 2 da revisão | Funcionou (correções aplicadas com 18 testes automatizados passando). | Aplicar correções pontuais e rodar a suíte completa (18 testes) garante que o ajuste resolveu o problema sem criar regressões. |
| 011 | V4 | Requisitos e instalação do Docker no Windows 10 (WSL 2, Docker Desktop) | Funcionou | (preencher) |
| 012 | V4 | Perguntas e caminho de LGPD para o `seguranca-lgpd.md` | Funcionou com ajustes | (preencher) |
| 013 | V4 | Revisão do `seguranca-lgpd.md` (essenciais e recomendados) | Funcionou | (preencher) |
| 014 | V4 | ADR-001 de retenção dos dados | Funcionou | (preencher) |
| 015 | V4 | `docker-compose.yml`, `.env` e `.env.example` | Funcionou com ajustes (o `.env.example` estava ignorado pelo `.gitignore` da V2) | (preencher) |
| 016 | V4 | Causa do "Access denied" do MySQL | Funcionou (o MySQL só lê as senhas na primeira inicialização; foi preciso `down -v`) | (preencher) |
| 017 | V4 | Geração do restante da V4 pela IA, a meu pedido, por causa do prazo (tabelas, conexão, transação, testes, anonimização, pendências) | Funcionou com ajustes (a IA corrigiu a conexão do MySQL 8 e um caractere invisível na expressão regular antes de entregar) | (preencher) |
