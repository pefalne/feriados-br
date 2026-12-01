'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const f = require('../index.js');

test('Páscoa', () => {
  assert.equal(f.pascoa(2024), '2024-03-31');
  assert.equal(f.pascoa(2025), '2025-04-20');
  assert.equal(f.pascoa(2026), '2026-04-05');
  assert.equal(f.pascoa(2027), '2027-03-28');
});

test('feriados de 2026', () => {
  const l = f.feriados(2026);
  assert.equal(l.length, 10);
  assert.ok(l.some((x) => x.data === '2026-04-03' && /Paixão/.test(x.nome)));
  assert.ok(l.some((x) => x.data === '2026-11-20'));
  assert.ok(!l.some((x) => x.tipo === 'facultativo'));
});

test('Consciência Negra só a partir de 2024', () => {
  assert.equal(f.ehFeriado('2023-11-20'), null);
  assert.ok(f.ehFeriado('2024-11-20'));
});

test('pontos facultativos', () => {
  const l = f.feriados(2026, { facultativos: true });
  assert.ok(l.some((x) => x.data === '2026-02-16' && x.tipo === 'facultativo'));
  assert.ok(l.some((x) => x.data === '2026-02-17'));
  assert.ok(l.some((x) => x.data === '2026-06-04' && /Corpus/.test(x.nome)));
  assert.equal(f.ehDiaUtil('2026-02-17'), true);
  assert.equal(f.ehDiaUtil('2026-02-17', { facultativos: true }), false);
});

test('dias úteis', () => {
  assert.equal(f.ehDiaUtil('2026-12-25'), false);
  assert.equal(f.ehDiaUtil('2026-12-26'), false);
  assert.equal(f.ehDiaUtil('2026-12-28'), true);
  assert.equal(f.proximoDiaUtil('2026-12-25'), '2026-12-28');
  assert.equal(f.proximoDiaUtil('2026-12-28'), '2026-12-28');
  assert.equal(f.adicionarDiasUteis('2026-12-24', 1), '2026-12-28');
  assert.equal(f.adicionarDiasUteis('2026-12-28', -1), '2026-12-24');
  assert.equal(f.contarDiasUteis('2026-04-01', '2026-04-10'), 6);
});

test('feriado local e sábado', () => {
  assert.equal(f.ehDiaUtil('2026-06-24', { extras: ['2026-06-24'] }), false);
  assert.equal(f.ehDiaUtil('2026-12-05', { sabado: true }), true);
});

test('datas inválidas', () => {
  assert.throws(() => f.ehDiaUtil('2026-02-30'), /inválida/);
  assert.throws(() => f.ehDiaUtil('30/12/2026'), /AAAA-MM-DD/);
});

test('aceita Date do JavaScript (fuso local)', () => {
  assert.equal(f.ehDiaUtil(new Date(2026, 11, 25)), false);
  assert.equal(f.proximoDiaUtil(new Date(2026, 11, 25)), '2026-12-28');
});
