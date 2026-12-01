# Segurança e LGPD

> Documento de estudo referente ao **Passo 1 da V4** do sistema **Pizzaria do Seu João**. Não substitui orientação jurídica.

Este documento registra as decisões de privacidade e segurança do sistema antes da criação das tabelas do banco de dados (Passo 1 da V4), com base nos princípios do **Art. 6º da Lei Geral de Proteção de Dados (Lei nº 13.709/2018)**: finalidade, adequação, necessidade, livre acesso, qualidade, transparência, segurança, prevenção, não discriminação e responsabilização.

## 1. Dados pessoais tratados e finalidade

Em observância aos princípios da **finalidade**, **adequação** e **transparência** (Art. 6º, I, II e VI), o sistema coleta apenas os dados estritamente necessários para a execução do pedido. Na modelagem prevista para a V4, esses dados ficarão diretamente na tabela `pedidos` (sem criar uma tabela `clientes` separada, evitando duplicar e acumular dados históricos de pessoas):

| Dado Pessoal | Onde será guardado (previsto na V4) | Finalidade Específica | Momento da Coleta | 
| ----- | ----- | ----- | ----- | 
| **Nome** | `pedidos.nome` | Identificar o pedido na cozinha/balcão e confirmar quem vai retirar ou receber. | Sempre (retirada e entrega) | 
| **Telefone** | `pedidos.telefone` | Contato operacional exclusivo sobre aquele pedido (confirmação pelo WhatsApp, atrasos ou problema na entrega). Formato padronizado: apenas números com prefixo `55`. | Sempre (retirada e entrega) | 
| **Endereço** | `pedidos.endereco` | Permitir a entrega física da pizza. O campo ficará vazio (`NULL`) no banco quando o pedido for para retirada. | Somente na opção de entrega | 

* **Nota sobre transparência (implementado na V4):** Para cumprir o princípio da transparência, o formulário de pedido exibe um aviso curto e claro ao cliente antes do envio, informando: *"Usamos seu nome, telefone e endereço apenas para preparar e entregar este pedido. Após 30 dias, apagamos seu nome, telefone e endereço."*

## 2. Base legal

O tratamento dos dados pessoais listados se apoia na **execução de contrato ou de procedimentos preliminares relacionados a contrato do qual seja parte o titular, a pedido do titular dos dados** (Art. 7º, V, da LGPD).

* **Justificativa:** Ao enviar um pedido pelo cardápio, o cliente inicia uma compra a seu próprio pedido. Nome, telefone e endereço (na entrega) são indispensáveis para que a pizzaria cumpra sua parte no acordo (preparar e entregar a pizza).

* **Por que não usar Consentimento (Art. 7º, I)?** O consentimento pode ser revogado pelo cliente a qualquer momento, o que impediria a pizzaria de concluir a entrega de um pedido em andamento. O consentimento só seria necessário se o sistema usasse os dados para algo fora do serviço, como mandar promoções pelo WhatsApp — o que não existe no sistema.

## 3. O que não coletamos

Aplicando os princípios da **necessidade** (Art. 6º, III) e da **não discriminação** (Art. 6º, IX), o sistema limita a coleta ao mínimo indispensável desde a tela do formulário até o banco de dados, **não coletando**:

* Dados de cartão ou de conta bancária (a forma de pagamento da V8 é só informativa: Pix, dinheiro ou cartão na entrega);

* CPF ou RG;

* E-mail;

* Data de nascimento ou idade;

* Gênero;

* Localização por GPS.

Além disso, conforme decisão arquitetural da V4, **não haverá uma tabela `clientes` separada**: os dados ficam restritos a cada pedido, evitando criar um cadastro permanente de consumidores.

## 4. Prazo de retenção e anonimização

Em conformidade com o término do tratamento após o alcance da finalidade (Arts. 15 e 16) e com os princípios da **finalidade** e da **necessidade** (Art. 6º, I e III), os dados pessoais identificáveis são guardados apenas pelo tempo necessário para resolver reclamações, trocas ou problemas na entrega.

* **Prazo definido (ADR de Retenção):** Os dados identificáveis (`nome`, `telefone` e `endereco`) na tabela `pedidos` serão mantidos por **30 dias** *(decisão registrada no ADR `docs/decisoes/001-retencao-dados.md`)* a partir da data de criação do pedido.

* **Como e quem faz a anonimização:** Após os 30 dias, o pedido **não é apagado** por inteiro, para não quebrar a ligação com os itens vendidos (`itens_pedido`) nem perder o histórico financeiro da loja. Em vez disso, aplica-se a **anonimização** (Art. 12 da LGPD): os campos `nome`, `telefone` e `endereco` são limpos/apagados, mantendo apenas sabores, tamanhos, valores e data.

  * **Execução na V4 (manual periódico):** Como a V4 ainda não possui tarefas agendadas, painel administrativo nem controle de status de entrega (todos os pedidos permanecem como `novo` até a V5), o responsável técnico/operador executará semanalmente o comando `npm run db:anonimizar` (na pasta `backend`), que roda uma consulta SQL `UPDATE` parametrizada para anonimizar os pedidos **criados há mais de 30 dias** e registra a data em `pedidos.anonimizado_em`. A partir da V5, essa referência poderá usar a data de entrega/retirada, e a automação fica prevista para versões futuras (V6/V8).

* **Impacto direto na modelagem do banco (Passo 3 da V4):** Para que a anonimização funcione sem erro no MySQL, as colunas `nome`, `telefone` e `endereco` na tabela `pedidos` **não podem ter restrição `NOT NULL`** (ou devem aceitar valores anulados/genéricos), permitindo apagar a identificação do cliente sem excluir a linha do pedido.

* **Relatórios e documentos fiscais:** Uma vez anonimizados, os dados deixam de identificar qualquer pessoa e não são mais considerados dados pessoais pela LGPD (Art. 12), podendo ser usados com segurança em relatórios futuros (como o *Relatório do Dia* da V8). Este sistema não emite Nota Fiscal; caso venha a emitir no futuro, os prazos fiscais exigidos por lei prevalecerão mediante orientação contábil.

## 5. Quem acessa cada dado

Aplicando os princípios da **necessidade**, **segurança** e **prevenção** (Art. 6º, III, VII e VIII), cada parte do sistema vê apenas o mínimo necessário para funcionar:

| Perfil / Componente | Situação no Projeto | O que vê | O que não vê | 
| ----- | ----- | ----- | ----- | 
| **Cliente (Front-end)** | Já existe (V2–V3) | Apenas os dados do próprio pedido na tela de confirmação. | Pedidos ou dados de outros clientes. | 
| **Logs do Servidor** | Já existe (V3) | Número do pedido, código HTTP e valor total. | Nenhum dado pessoal (`nome`, `telefone` ou `endereco` nunca são gravados nos logs). | 
| **Banco de Dados (MySQL)** | Implementado na V4 (produção na V7, com TLS) | Todas as colunas das tabelas (`pedidos`, `itens_pedido`, etc.). | Acesso bloqueado para a rede externa; acessível apenas pelo backend local via `.env`. | 
| **Painel da Cozinha** | Implementado na V5 (com senha na V6) | Número do pedido, hora, itens e tipo (entrega ou retirada). | Telefone e endereço completo do cliente. | 
| **Painel Admin (Seu João)** | Implementado na V6 | Todos os dados dos pedidos e do cardápio (somente com senha). | Acesso sem senha é bloqueado (`HTTP 401`). | 
| **Via impressa da cozinha** | Implementado na V8 (ADR-009) | Número do pedido, hora, tipo e itens. | Nome, telefone e endereço (o papel não é anonimizado, por isso esses dados nunca vão para a via). | 

## 6. Direitos do titular (pedido de eliminação)

Para garantir os princípios do **livre acesso** e da **transparência** (Art. 6º, IV e VI) e os direitos previstos no **Art. 18 da LGPD** (acesso, correção e eliminação), o sistema adota o seguinte procedimento:

* **Verificação de identidade e atendimento (V4):** Se um cliente pedir para apagar seus dados, o Seu João verifica primeiro se a solicitação partiu **do próprio número de telefone cadastrado** (por exemplo, via mensagem no WhatsApp da pizzaria), evitando que terceiros peçam a exclusão de dados de outra pessoa. Confirmada a titularidade, os pedidos vinculados àquele número são **anonimizados** no banco (limpando nome, telefone e endereço) com o comando `npm run db:anonimizar -- --telefone "<número>"`, mantendo apenas os itens e valores para o controle financeiro da loja. O comando não mostra o telefone no terminal, só a quantidade de pedidos anonimizados.

* **Implementado na V6:** o painel admin (protegido por senha) tem um campo para anonimizar os pedidos de um telefone e um botão para anonimizar os pedidos com mais de 30 dias, além do comando `npm run db:anonimizar`.

## 7. Medidas de segurança (V3 e V4)

Em atendimento aos princípios da **segurança**, **prevenção** e **responsabilização** (Art. 6º, VII, VIII e X), a proteção dos dados é dividida entre o que veio da V3 e o que foi construído na V4:

**Controles já existentes (implementados na V3):**

* **Validação e recálculo no servidor:** O backend confere se os campos obrigatórios vieram preenchidos, verifica limites de tamanho e recalcula o total no servidor, ignorando qualquer valor enviado pelo navegador.

* **Proteção contra scripts maliciosos (XSS):** Uso de `textContent` (em vez de `innerHTML`) para exibir dados digitados pelo usuário na tela.

* **Logs sem dados pessoais:** Os registros no terminal do servidor mostram apenas IDs e totais, sem telefone ou endereço.

* **Isolamento de arquivos e erros:** `express.static` serve apenas a pasta do front-end, e erros internos (`HTTP 500`) retornam mensagens genéricas, sem detalhes técnicos do servidor.

**Controles implementados na V4:**

* **Senhas fora do Git:** Credenciais do MySQL guardadas no arquivo `backend/.env` (ignorado pelo `.gitignore`), mantendo no repositório apenas um `.env.example` sem valores reais.

* **Consultas parametrizadas:** Uso obrigatório de parâmetros (`?` no driver `mysql2`) em todas as consultas SQL, evitando falhas de injeção de SQL (*SQL Injection*).

* **Gravação completa ou nada (Transação SQL):** A gravação nas tabelas `pedidos` e `itens_pedido` será feita dentro de uma mesma transação no MySQL (`START TRANSACTION`, `COMMIT` e `ROLLBACK`), garantindo que nenhum pedido fique salvo pela metade se ocorrer falha no meio do processo.

* **Porta do banco restrita ao computador local:** No `docker-compose.yml`, a porta `3306` do MySQL será publicada apenas em `127.0.0.1` (`127.0.0.1:3306:3306`). Assim, o backend que roda fora do Docker consegue acessar o banco localmente, mas nenhum outro computador da rede externa enxerga a porta.

* **Usuário do banco com privilégio mínimo:** o backend conecta com o usuário `pizzaria_app`, que só tem acesso ao banco `pizzaria`; a senha de administrador (root) não é usada pela aplicação.

* **Regras garantidas pelo próprio banco:** restrições `CHECK` impedem guardar endereço em pedido de retirada e exigem que o total seja a soma do subtotal com a taxa; chaves estrangeiras impedem itens de pedidos ou sabores inexistentes.

* **Conexão local com o MySQL 8:** a busca da chave pública do servidor (exigida pelo método de senha do MySQL 8 em conexões sem TLS) só é permitida quando o banco está no próprio computador (`127.0.0.1`). Para um banco remoto (V7), a conexão deverá usar TLS.

* **Dados fictícios em desenvolvimento:** Uso exclusivo de nomes, telefones e endereços inventados durante os testes e cargas iniciais (`seeds`).

**Controles previstos para versões futuras:**

* **V6 (implementado):** rotas do admin e da cozinha protegidas por senhas em variáveis de ambiente (`SENHA_ADMIN` e `SENHA_COZINHA` no `.env`), comparadas em tempo constante; limites dessa proteção no ADR-005.

* **V7 (implementado):** HTTPS automático do Render; conexão com o banco de produção criptografada e com certificado verificado (`DB_SSL=true`); banco remoto sem TLS é recusado pelo código; cabeçalhos de segurança (CSP, `nosniff`, HSTS); CORS só para `FRONT_ORIGIN`; limite de requisições por IP (429) contra pedidos falsos e tentativas de senha; senhas de produção só no painel do provedor. Passo a passo e checklist em `docs/publicacao.md`.

* **V8 (implementado):** forma de pagamento só informativa (nenhum dado de cartão ou Pix é coletado; ADR-007); horário de funcionamento calculado no servidor no fuso de Fortaleza, sem confiar no relógio do cliente (ADR-008); via impressa da cozinha sem dados pessoais, com teste automático garantindo isso (ADR-009).

## 8. Em caso de incidente

Em conformidade com o **Art. 48 da LGPD** e com a **Resolução CD/ANPD nº 15/2024**, caso ocorra algum incidente de segurança que possa gerar risco ou dano relevante aos clientes (como vazamento do `.env` ou acesso indevido ao banco de dados), o plano de ação será:

1. **Contenção imediata:** Trocar imediatamente as senhas do banco de dados e variáveis de ambiente afetadas (inclusive se alguma senha for enviada por engano para o histórico do Git) e interromper o acesso indevido.

2. **Levantamento do impacto:** Verificar na tabela `pedidos` quais registros estavam ativos (não anonimizados) no momento do incidente para saber quais pessoas tiveram nome, telefone ou endereço expostos.

3. **Comunicação oficial:** Notificar a **Autoridade Nacional de Proteção de Dados (ANPD)** e os **titulares afetados** no prazo legal de **3 dias úteis, ou o dobro se a pizzaria se enquadrar como agente de pequeno porte**, a partir da ciência do incidente (conforme a Resolução CD/ANPD nº 15/2024), informando quais dados foram atingidos, os riscos envolvidos e as medidas tomadas para corrigir o problema.