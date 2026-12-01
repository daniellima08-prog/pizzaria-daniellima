-- Dados iniciais FICTÍCIOS (cardápio e taxa). Nenhum dado de cliente.
-- INSERT IGNORE: se a linha já existir, mantém como está (pode rodar de novo sem duplicar).

INSERT IGNORE INTO sabores (id, nome, disponivel) VALUES
  (1, 'Calabresa', TRUE),
  (2, 'Mussarela', TRUE),
  (3, 'Portuguesa', TRUE),
  (4, 'Frango com catupiry', FALSE);

INSERT IGNORE INTO precos (sabor_id, tamanho, valor_centavos) VALUES
  (1, 'P', 3000), (1, 'M', 4000), (1, 'G', 5000),
  (2, 'P', 2500), (2, 'M', 3500), (2, 'G', 4500),
  (3, 'P', 3200), (3, 'M', 4200), (3, 'G', 5200),
  (4, 'P', 3200), (4, 'M', 4200), (4, 'G', 5200);

-- Taxa de entrega em centavos: 500 = R$ 5,00
INSERT IGNORE INTO configuracoes (chave, valor) VALUES
  ('taxa_entrega', 500);
