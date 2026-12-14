import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as lib from '../index.js';
import { gerarIcs, dobrar, escapar } from '../../../scripts/ics.mjs';

test('escapar segue a RFC 5545', () => {
  assert.equal(escapar('a, b; c\\d\ne'), 'a\\, b\\; c\\\\d\\ne');
});

test('dobrar limita linhas a 75 octetos sem partir UTF-8', () => {
  const linha = 'DESCRIPTION:' + 'ção'.repeat(40);
  for (const parte of dobrar(linha).split('\r\n')) assert.ok(Buffer.byteLength(parte) <= 75);
  assert.equal(dobrar(linha).replace(/\r\n /g, ''), linha);
});

test('gerarIcs produz um VEVENT de dia inteiro por feriado', () => {
  const ics = gerarIcs(lib, 3550308, [2026], new Date('2026-01-01T00:00:00Z'));
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
  assert.equal(ics.match(/BEGIN:VEVENT/g).length, lib.feriados(3550308, 2026).length);
  assert.ok(ics.includes('DTSTART;VALUE=DATE:20260125\r\nDTEND;VALUE=DATE:20260126'));
  assert.ok(ics.includes('UID:2026-01-25-3550308@feriados-municipais-br'));
  assert.ok(ics.includes('X-WR-CALNAME:Feriados de São Paulo (SP)'));
});

test('escapar põe barra antes do ponto e vírgula', () => {
  assert.equal(escapar('Lei nº 1; art. 2'), 'Lei nº 1\\; art. 2');
});
