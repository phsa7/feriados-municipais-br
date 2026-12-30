import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pontosFacultativos, anosComPontosFacultativos, ehDiaUtil, diasUteis, somarDiasUteis, feriados,
} from '../index.js';

const SAO_PAULO = 3550308;

test('anos cadastrados', () => {
  const anos = anosComPontosFacultativos();
  for (const ano of [2024, 2025, 2026, 2027]) assert.ok(anos.includes(ano));
  assert.deepEqual([...anos].sort((a, b) => a - b), anos);
});

test('pontos facultativos federais de 2026 (Portaria MGI nº 11.460/2025)', () => {
  const lista = pontosFacultativos(2026);
  assert.deepEqual(lista.map((p) => p.data), [
    '2026-02-16', '2026-02-17', '2026-02-18', '2026-04-20', '2026-06-04', '2026-06-05', '2026-10-30', '2026-12-24', '2026-12-31',
  ]);
  const cinzas = lista.find((p) => p.data === '2026-02-18');
  assert.deepEqual(cinzas.periodo, { ate: '14:00' });
  assert.equal(cinzas.esfera, 'federal');
  assert.equal(cinzas.tipo, 'ponto_facultativo');
  assert.match(cinzas.fonte.norma, /11\.460/);
  assert.deepEqual(lista.find((p) => p.data === '2026-12-24').periodo, { apos: '13:00' });
  assert.equal(lista.find((p) => p.data === '2026-02-16').periodo, null);
  // Dia do Servidor transferido de 28/10 para 30/10 por outra portaria.
  assert.match(lista.find((p) => p.data === '2026-10-30').fonte.norma, /8\.821/);
});

test('pontos facultativos federais de 2027 (Portaria MGI nº 10.334/2026)', () => {
  const lista = pontosFacultativos(2027);
  // 4/1 e 5/1 (posse presidencial) valem só no DF e ficam de fora.
  assert.deepEqual(lista.map((p) => p.data), [
    '2027-02-08', '2027-02-09', '2027-02-10', '2027-05-27', '2027-05-28', '2027-11-01', '2027-12-24', '2027-12-31',
  ]);
  assert.deepEqual(lista.find((p) => p.data === '2027-02-10').periodo, { ate: '14:00' });
  assert.deepEqual(lista.find((p) => p.data === '2027-12-31').periodo, { apos: '13:00' });
  assert.match(lista[0].fonte.norma, /10\.334/);
});

test('ano sem dados lança erro', () => {
  assert.throws(() => pontosFacultativos(1999), RangeError);
});

test('padrão continua igual: ponto facultativo é dia útil e não entra em feriados()', () => {
  assert.equal(ehDiaUtil('2026-02-16', SAO_PAULO), true);
  assert.ok(!feriados(SAO_PAULO, 2026).some((f) => f.data === '2026-02-16'));
});

test('opção pontosFacultativos nas funções de dia útil', () => {
  assert.equal(ehDiaUtil('2026-02-16', SAO_PAULO, { pontosFacultativos: true }), false);
  assert.equal(ehDiaUtil('2026-02-18', SAO_PAULO, { pontosFacultativos: true }), false);
  assert.equal(ehDiaUtil('2026-02-18', SAO_PAULO, { pontosFacultativos: 'integral' }), true);
  assert.equal(ehDiaUtil('2026-02-16', SAO_PAULO, { pontosFacultativos: 'integral' }), false);
  assert.equal(diasUteis('2026-02-01', '2026-02-28', SAO_PAULO), 20);
  assert.equal(diasUteis('2026-02-01', '2026-02-28', SAO_PAULO, { pontosFacultativos: true }), 17);
  assert.equal(somarDiasUteis('2026-02-13', 1, SAO_PAULO, { pontosFacultativos: true }), '2026-02-19');
  assert.equal(somarDiasUteis('2026-02-13', 1, SAO_PAULO, { pontosFacultativos: 'integral' }), '2026-02-18');
  // Combina com sábado útil.
  assert.equal(ehDiaUtil('2026-02-14', SAO_PAULO, { sabadoUtil: true, pontosFacultativos: true }), true);
});

test('opção inválida ou ano sem dados', () => {
  assert.throws(() => ehDiaUtil('2026-02-16', SAO_PAULO, { pontosFacultativos: 'sim' }), TypeError);
  // Opção inválida dá erro mesmo em fim de semana.
  assert.throws(() => ehDiaUtil('2026-02-14', SAO_PAULO, { pontosFacultativos: 'sim' }), TypeError);
  assert.throws(() => ehDiaUtil('1999-02-16', SAO_PAULO, { pontosFacultativos: true }), RangeError);
});
