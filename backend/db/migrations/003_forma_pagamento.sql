-- Migration 003 (V8, evolução "forma de pagamento"): só INFORMATIVA.
-- O sistema NÃO recebe pagamento online e NÃO guarda dados de cartão.
-- NULL nos pedidos antigos (feitos antes desta versão).
ALTER TABLE pedidos
  ADD COLUMN forma_pagamento ENUM('pix','dinheiro','cartao') NULL,
  ADD COLUMN troco_para_centavos INT UNSIGNED NULL;
