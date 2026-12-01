-- Migration 002 (V6): sabor "desativado" em vez de apagado.
-- Sabor que já aparece em pedidos não é apagado: some do cardápio, mas o histórico continua.
ALTER TABLE sabores
  ADD COLUMN ativo BOOLEAN NOT NULL DEFAULT TRUE;
