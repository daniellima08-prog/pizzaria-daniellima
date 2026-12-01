-- Esquema do banco da Pizzaria do Seu João (V4).
-- Pode ser executado mais de uma vez: só cria o que ainda não existe.
-- Valores em dinheiro sempre em CENTAVOS (inteiros).

-- Sabores do cardápio
CREATE TABLE IF NOT EXISTS sabores (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(60)  NOT NULL,
  disponivel  BOOLEAN      NOT NULL DEFAULT TRUE,
  CONSTRAINT uq_sabores_nome UNIQUE (nome)
) ENGINE=InnoDB;

-- Preço de cada sabor em cada tamanho: chave composta (sabor + tamanho)
CREATE TABLE IF NOT EXISTS precos (
  sabor_id        INT UNSIGNED       NOT NULL,
  tamanho         ENUM('P','M','G')  NOT NULL,
  valor_centavos  INT UNSIGNED       NOT NULL,
  PRIMARY KEY (sabor_id, tamanho),
  CONSTRAINT fk_precos_sabor FOREIGN KEY (sabor_id) REFERENCES sabores(id)
) ENGINE=InnoDB;

-- Configurações do sistema: uma linha por configuração (ex.: taxa_entrega)
CREATE TABLE IF NOT EXISTS configuracoes (
  chave  VARCHAR(50) PRIMARY KEY,
  valor  INT         NOT NULL
) ENGINE=InnoDB;

-- Pedidos. Os dados do cliente ficam AQUI (sem tabela clientes: ADR-002).
-- nome, telefone e endereco aceitam NULL para permitir a anonimização (ADR-001).
CREATE TABLE IF NOT EXISTS pedidos (
  id                 INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome               VARCHAR(60)  NULL,
  telefone           VARCHAR(13)  NULL,
  tipo               ENUM('retirada','entrega') NOT NULL,
  endereco           VARCHAR(120) NULL,
  subtotal_centavos  INT UNSIGNED NOT NULL,
  taxa_centavos      INT UNSIGNED NOT NULL,
  total_centavos     INT UNSIGNED NOT NULL,
  status             ENUM('novo','em_preparo','pronto','entregue','retirado') NOT NULL DEFAULT 'novo',
  criado_em          DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  anonimizado_em     DATETIME     NULL,
  -- O total precisa ser a soma do subtotal com a taxa
  CONSTRAINT ck_pedidos_total CHECK (total_centavos = subtotal_centavos + taxa_centavos),
  -- Na retirada nunca se guarda endereço (princípio da necessidade)
  CONSTRAINT ck_pedidos_endereco CHECK (tipo = 'entrega' OR endereco IS NULL),
  INDEX idx_pedidos_criado_em (criado_em),
  INDEX idx_pedidos_telefone (telefone)
) ENGINE=InnoDB;

-- Itens de cada pedido. O nome e o preço são COPIADOS na hora do pedido
-- (preço congelado): mudar o cardápio depois não altera pedidos antigos.
CREATE TABLE IF NOT EXISTS itens_pedido (
  id                       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pedido_id                INT UNSIGNED       NOT NULL,
  sabor_id                 INT UNSIGNED       NOT NULL,
  nome_sabor               VARCHAR(60)        NOT NULL,
  tamanho                  ENUM('P','M','G')  NOT NULL,
  quantidade               TINYINT UNSIGNED   NOT NULL,
  preco_unitario_centavos  INT UNSIGNED       NOT NULL,
  CONSTRAINT ck_itens_quantidade CHECK (quantidade BETWEEN 1 AND 50),
  CONSTRAINT fk_itens_pedido FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  CONSTRAINT fk_itens_sabor  FOREIGN KEY (sabor_id)  REFERENCES sabores(id)
) ENGINE=InnoDB;
