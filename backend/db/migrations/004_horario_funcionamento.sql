-- Migration 004 (V8, evolução "horário de funcionamento").
-- Horários em MINUTOS desde 00:00, no fuso America/Fortaleza (ADR-008).
-- Padrão: aberto o dia todo (0 = 00:00, 1440 = 24:00). O Seu João ajusta no admin.
INSERT IGNORE INTO configuracoes (chave, valor) VALUES
  ('horario_abertura', 0),
  ('horario_fechamento', 1440);
