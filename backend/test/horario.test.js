// Testes do horário de funcionamento (V8). Rodar com: npm test
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  minutosNoFuso, estaAberta, textoParaMinutos, minutosParaTexto, validarHorario
} = require('../src/services/horario');

test('18:00 às 23:30: aberta às 20:00, fechada às 17:59 e às 23:30', () => {
  const abertura = 18 * 60;
  const fechamento = 23 * 60 + 30;
  assert.equal(estaAberta(20 * 60, abertura, fechamento), true);
  assert.equal(estaAberta(17 * 60 + 59, abertura, fechamento), false);
  assert.equal(estaAberta(fechamento, abertura, fechamento), false, 'no minuto do fechamento já fechou');
});

test('cruzando a meia-noite (18:00 às 01:00): aberta às 00:30, fechada às 10:00', () => {
  assert.equal(estaAberta(30, 18 * 60, 60), true);
  assert.equal(estaAberta(23 * 60, 18 * 60, 60), true);
  assert.equal(estaAberta(10 * 60, 18 * 60, 60), false);
});

test('00:00 às 24:00 = aberta o dia todo', () => {
  assert.equal(estaAberta(0, 0, 1440), true);
  assert.equal(estaAberta(1439, 0, 1440), true);
});

test('fuso de Fortaleza: 23:30 UTC é 20:30 no Ceará', () => {
  assert.equal(minutosNoFuso(new Date('2026-12-01T23:30:00Z')), 20 * 60 + 30);
});

test('conversão de texto: "18:30" <-> 1110 e "24:00" <-> 1440; inválido vira null', () => {
  assert.equal(textoParaMinutos('18:30'), 1110);
  assert.equal(minutosParaTexto(1110), '18:30');
  assert.equal(textoParaMinutos('24:00'), 1440);
  assert.equal(minutosParaTexto(1440), '24:00');
  assert.equal(textoParaMinutos('25:00'), null);
  assert.equal(textoParaMinutos('8h'), null);
});

test('validação do admin: formato errado, abertura 24:00 e horários iguais devolvem 400', () => {
  assert.equal(validarHorario({ abertura: '18:00', fechamento: '23:30' }), null);
  assert.equal(validarHorario({ abertura: '18h', fechamento: '23:30' }).status, 400);
  assert.equal(validarHorario({ abertura: '24:00', fechamento: '23:30' }).status, 400);
  assert.equal(validarHorario({ abertura: '18:00', fechamento: '18:00' }).status, 400);
});
