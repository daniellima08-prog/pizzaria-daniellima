# Relatório Reflexivo

## 1. Onde a IA ajudou

A inteligência artificial foi fundamental para acelerar a evolução do sistema entre as versões **V4 e V8**, permitindo entregar funcionalidades complexas dentro do prazo curto da disciplina — como a persistência no banco de dados, o painel administrativo, o controle de horário de funcionamento e o painel da cozinha. Um exemplo concreto dessa agilidade ocorreu na **V7**, durante a preparação para o deploy em nuvem, quando a IA identificou que o plano gratuito de MySQL da Aiven havia sido descontinuado e auxiliou na migração para o **TiDB Cloud**, decisão documentada no **ADR-006**.

Além da geração de código, as explicações conceituais da IA destravaram pontos importantes da arquitetura do projeto. Um exemplo claro foi a compreensão sobre a **LGPD** aplicada ao sistema de pedidos (**ADR-001**): antes, eu imaginava que cumprir a lei significaria apagar os registros do banco de dados; com a orientação da IA, entendi que a exclusão quebraria o histórico financeiro e a integridade referencial dos pedidos, e que a solução adequada era a **anonimização** dos dados pessoais (nome, telefone e endereço), mantendo os itens e valores intactos para fins de relatório.

## 2. Onde a IA atrapalhou

Apesar de acelerar o desenvolvimento, houve momentos em que respostas apressadas ou com suposições erradas geraram retrabalho ou exigiram atenção redobrada. Na **V2**, por exemplo, a IA inventou campos e estruturas que não existiam no modelo original do diário de bordo, exigindo revisão manual para adequar o documento ao padrão exigido. Em outros momentos, informou um caminho de pasta incorreto para a execução do script `aplicar.sh` **ao aplicar as versões V5 a V8** e deixou o guia de publicação (`docs/publicacao.md`) indicando o *branch* errado (embora tenha me avisado dessa divergência antes mesmo de eu acessar o Render, o que evitou que o deploy falhasse).

Também houve momentos em que aceitei trechos de código extensos sem compreender imediatamente cada detalhe interno, especialmente nas entregas das versões **V5 a V8** devido à pressão do cronograma. Para não ficar apenas no "copiar e colar", adotei o hábito de revisar os arquivos alterados, rodar os testes automatizados localmente para validar o comportamento e registrar nos diários de bordo os conceitos técnicos que ficaram pendentes para estudo aprofundado.

## 3. Três erros que eu encontrei

1. **Marca de citação colada no código quebrando o servidor na V3 (`prompts.md`, linhas 002 e 003):**

   * *O que a IA fez:* Ao gerar um trecho de código em uma sessão anterior (usando outra IA), veio uma marcação/caractere de citação colado junto ao código JavaScript.

   * *Como percebi:* Ao tentar subir o servidor localmente, a aplicação quebrou imediatamente com `SyntaxError: Unexpected token ':'`.

   * *Como foi corrigido:* Em vez de pedir apenas um código novo, escrevi o prompt da linha 003 pedindo explicitamente que a IA explicasse a **causa do erro** antes de aplicar qualquer correção, removendo a marcação inválida e validando o funcionamento do servidor.

2. **Regra no `.gitignore` da V2 escondendo o `.env.example` na V4 (`prompts.md`, linha 015):**

   * *O que a IA fez:* Na V2, criou uma regra genérica de `.gitignore` (`.env.*`) que acabou bloqueando não apenas os arquivos de ambiente locais, mas também o arquivo modelo `.env.example`, que deveria ir para o repositório.

   * *Como percebi:* Na V4, notei que o `.env.example` não aparecia nos arquivos rastreados pelo Git e confirmei o bloqueio rodando o comando `git check-ignore -v .env.example`.

   * *Como foi corrigido:* Ajustei o `.gitignore` adicionando a exceção `!.env.example` para permitir o versionamento do template sem expor as credenciais reais.

3. **Caminho incorreto do script `aplicar.sh` ao aplicar as versões V5 a V8:**

   * *O que a IA fez:* Ao orientar a execução do script de atualização ao aplicar as versões V5 a V8, passou um caminho de diretório que não correspondia ao local onde o arquivo havia sido baixado na minha máquina.

   * *Como percebi:* O terminal retornou erro de arquivo não encontrado ao executar o comando sugerido.

   * *Como foi corrigido:* Localizei o arquivo real no sistema usando o comando `find` no terminal e executei o script informando o caminho completo correto (`/c/Users/DELL/Downloads/...`). *(Além disso, vale citar um caso curioso na V6 — `prompts.md`, linhas 017 e 019 — em que um caractere invisível `U+2028` entrou em uma regex: a própria IA percebeu ao conferir o código e corrigiu antes de me entregar, o que me mostrou como caracteres invisíveis podem quebrar validações).*

## 4. Como meus prompts evoluíram

Comparando o início e o fim do arquivo `prompts.md`, percebo tanto evolução quanto os impactos do prazo curto. No começo (**linha 001**), fiz um pedido de planejamento inicial da API e da estrutura de pastas em outra IA. Logo depois, na **V3 (linha 003)**, aprendi a não pedir apenas "conserte isso", mas a exigir a **causa raiz** antes da correção, e na **linha 009** passei a pedir revisões críticas e apontamento de falhas *sem aplicar alterações diretamente*, trabalhando em passos menores e mais controlados.

Sendo transparente, entre as versões **V4 e V8**, por conta do prazo apertado, acabei voltando a fazer pedidos mais amplos solicitando a geração de versões inteiras de uma vez. Embora isso tenha garantido a entrega dentro do cronograma, gerou um volume grande de código para assimilar depois. Se eu tivesse mais tempo, manteria a abordagem da V3 em todas as etapas: quebrar cada versão em tarefas pequenas, validar cada camada separadamente e exigir testes antes de avançar para o próximo módulo.

## 5. O que aprendi

Ao longo das oito versões do projeto, consolidei na prática conceitos fundamentais de engenharia de software que antes conhecia apenas na teoria:

* **Arquitetura em camadas:** Compreendi a importância de separar responsabilidades entre **rotas** (recebimento e validação HTTP), **serviços** (regras de negócio, como o recálculo seguro de preços no servidor para evitar manipulação no front-end) e **acesso a dados** (queries parametrizadas protegidas contra SQL Injection).

* **Banco de dados e Migrations:** Aprendi a versionar a estrutura do banco usando scripts de *migration* e a utilizar **transações** (`START TRANSACTION`, `COMMIT`, `ROLLBACK`) para garantir que um pedido e seus respectivos itens sejam gravados de forma atômica, sem registros órfãos em caso de falha.

* **Testes automatizados e Qualidade:** Vi na prática como uma suíte de testes dá segurança para refatorar código e adicionar novas versões sem quebrar o que já funcionava.

* **Segurança, LGPD e Publicação:** Aprendi a proteger rotas administrativas com autenticação via variáveis de ambiente e comparação segura em tempo constante, aplicar anonimização de dados pessoais conforme a LGPD, gerenciar segredos no `.env` e realizar o deploy completo conectando GitHub, Render e TiDB Cloud.

## 6. O que ainda não domino

Sendo honesto sobre o meu nível atual, ainda não conseguiria construir do zero, sem consulta ou apoio da IA, algumas partes mais específicas da pilha técnica que ficaram registradas como dúvidas nos meus diários de bordo. Entre elas estão: o funcionamento interno do *event loop* e execuções assíncronas com `setTimeout` no Node.js, o encadeamento avançado de *middlewares* no Express, os detalhes de configuração de certificados e conexões seguras via **TLS** na comunicação com bancos em nuvem, e regras específicas de estilização para impressão (`@media print`) usadas no comprovante da cozinha.

Para dominar esses pontos após a entrega da disciplina, pretendo revisar o código das versões V4 a V8 linha por linha fazendo testes de mesa (*debugging*), isolar pequenos scripts de laboratório para praticar assincronicidade e *middlewares* no Express sem depender de geração automática, e consultar a documentação oficial do MDN e do Node.js para consolidar cada conceito.

## 7. Declaração de uso de IA

Para manter a transparência acadêmica sobre a autoria deste projeto, declaro que o código-fonte das funcionalidades implementadas entre as versões **V4 e V8** (incluindo rotas, camada de serviços, *migrations*, interface administrativa, painel da cozinha e testes automatizados) foi gerado com o auxílio de inteligência artificial mediante meus prompts e revisão, em razão do prazo curto para o desenvolvimento completo do sistema.

Por outro lado, foram integralmente produzidos e executados por mim: o acompanhamento de cada versão, a escrita dos diários de bordo, as respostas às questões conceituais, a análise comparativa com o cardápio comercial real (`V8 - Passo 1`), a configuração do ambiente em nuvem (TiDB Cloud e Render), a publicação em produção, a execução dos testes manuais e automatizados de validação e a redação deste relatório reflexivo.