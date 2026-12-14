import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pascoa, diaDaSemanaNoMes, feriados, feriadosEstaduais, estadosDisponiveis, feriadosMunicipais, feriadosNacionais, ehFeriado, ehDiaUtil, diasUteis, somarDiasUteis, listarDiasUteis, proximoDiaUtil, diaUtilAnterior, enesimoDiaUtil, municipio, municipiosDisponiveis,
} from '../index.js';

const SAO_PAULO = 3550308;

test('pascoa', () => {
  assert.equal(pascoa(2024), '2024-03-31');
  assert.equal(pascoa(2025), '2025-04-20');
  assert.equal(pascoa(2026), '2026-04-05');
  assert.equal(pascoa(2027), '2027-03-28');
});

test('feriados nacionais respeitam o ano de início', () => {
  assert.ok(!feriadosNacionais(2023).some((f) => f.data === '2023-11-20'));
  assert.ok(feriadosNacionais(2024).some((f) => f.data === '2024-11-20'));
  assert.ok(!feriadosNacionais(1979).some((f) => f.data === '1979-10-12'));
});

test('feriados municipais de São Paulo em 2026', () => {
  const datas = feriadosMunicipais(SAO_PAULO, 2026).map((f) => f.data);
  assert.deepEqual(datas, ['2026-01-25', '2026-04-03', '2026-06-04', '2026-11-02', '2026-11-20']);
  for (const f of feriadosMunicipais(SAO_PAULO, 2026)) assert.match(f.fonte.url, /^https:\/\//);
});

test('feriados() junta nacionais e municipais sem repetir datas', () => {
  const lista = feriados(SAO_PAULO, 2026);
  const datas = lista.map((f) => f.data);
  assert.equal(new Set(datas).size, datas.length);
  assert.equal(lista.find((f) => f.data === '2026-11-20').esfera, 'nacional');
  assert.equal(lista.find((f) => f.data === '2026-01-25').esfera, 'municipal');
});

test('ehFeriado e ehDiaUtil', () => {
  assert.equal(ehFeriado('2026-06-04', SAO_PAULO), true);
  assert.equal(ehDiaUtil('2026-06-04', SAO_PAULO), false);
  assert.equal(ehDiaUtil('2026-06-05', SAO_PAULO), true);
  assert.equal(ehDiaUtil('2026-06-06', SAO_PAULO), false); // sábado
  assert.equal(ehDiaUtil(new Date(2026, 0, 26), SAO_PAULO), true);
});

test('diasUteis e somarDiasUteis', () => {
  // janeiro/2026 em SP: 22 dias de semana, menos 01/01 (quinta); 25/01 cai num domingo
  assert.equal(diasUteis('2026-01-01', '2026-01-31', SAO_PAULO), 21);
  assert.equal(somarDiasUteis('2026-06-03', 1, SAO_PAULO), '2026-06-05');
  assert.equal(somarDiasUteis('2026-06-05', -1, SAO_PAULO), '2026-06-03');
});

test('listarDiasUteis, proximoDiaUtil e diaUtilAnterior', () => {
  // 04/06/2026 é Corpus Christi em São Paulo; 06 e 07 são fim de semana
  assert.deepEqual(listarDiasUteis('2026-06-03', '2026-06-08', SAO_PAULO), ['2026-06-03', '2026-06-05', '2026-06-08']);
  assert.deepEqual(listarDiasUteis('2026-06-08', '2026-06-03', SAO_PAULO), []);
  assert.equal(proximoDiaUtil('2026-06-03', SAO_PAULO), '2026-06-03');
  assert.equal(proximoDiaUtil('2026-06-04', SAO_PAULO), '2026-06-05');
  assert.equal(proximoDiaUtil('2026-06-06', SAO_PAULO), '2026-06-08');
  assert.equal(diaUtilAnterior('2026-06-07', SAO_PAULO), '2026-06-05');
  assert.equal(diaUtilAnterior('2026-06-04', SAO_PAULO), '2026-06-03');
  assert.equal(proximoDiaUtil(new Date(2026, 11, 25), SAO_PAULO), '2026-12-28');
});

test('enesimoDiaUtil', () => {
  // maio/2026: 01 (sexta) é feriado, 02 é sábado
  assert.equal(enesimoDiaUtil(2026, 5, 1, SAO_PAULO), '2026-05-04');
  assert.equal(enesimoDiaUtil(2026, 5, 5, SAO_PAULO), '2026-05-08');
  assert.equal(enesimoDiaUtil(2026, 12, -1, SAO_PAULO), '2026-12-31');
  assert.throws(() => enesimoDiaUtil(2026, 5, 30, SAO_PAULO), /tem só 20 dias úteis/);
  assert.throws(() => enesimoDiaUtil(2026, 5, 0, SAO_PAULO), RangeError);
  assert.throws(() => enesimoDiaUtil(2026, 13, 1, SAO_PAULO), RangeError);
  assert.throws(() => enesimoDiaUtil(2026, '5', 1, SAO_PAULO), /Mês inválido: "5"/);
  assert.throws(() => enesimoDiaUtil(26, 5, 1, SAO_PAULO), /Ano inválido/);
});

test('opção sabadoUtil (quinto dia útil do salário)', () => {
  assert.equal(ehDiaUtil('2026-06-06', SAO_PAULO, { sabadoUtil: true }), true);
  assert.equal(ehDiaUtil('2026-06-07', SAO_PAULO, { sabadoUtil: true }), false); // domingo
  assert.equal(ehDiaUtil('2026-07-11', SAO_PAULO, { sabadoUtil: true }), true);
  assert.equal(enesimoDiaUtil(2026, 5, 5, SAO_PAULO, { sabadoUtil: true }), '2026-05-07');
  assert.equal(diasUteis('2026-01-01', '2026-01-31', SAO_PAULO, { sabadoUtil: true }), 26);
  assert.equal(somarDiasUteis('2026-06-05', 1, SAO_PAULO, { sabadoUtil: true }), '2026-06-06');
  assert.equal(proximoDiaUtil('2026-06-06', SAO_PAULO, { sabadoUtil: true }), '2026-06-06');
  assert.equal(ehDiaUtil('2026-06-06', SAO_PAULO, null), false);
  assert.throws(() => somarDiasUteis('2026-06-01', 2.5, SAO_PAULO), TypeError);
});

test('município sem dados', () => {
  assert.equal(municipio(1), null);
  assert.throws(() => feriados(1, 2026), /Ainda não temos dados/);
  assert.ok(municipiosDisponiveis().length >= 1);
});

test('feriados estaduais entram no cálculo', () => {
  assert.ok(estadosDisponiveis().includes('SP'));
  assert.deepEqual(feriadosEstaduais('SP', 2026).map((f) => f.data), ['2026-07-09']);
  const f = feriados(SAO_PAULO, 2026).find((x) => x.data === '2026-07-09');
  assert.equal(f.esfera, 'estadual');
  assert.equal(ehDiaUtil('2026-07-09', SAO_PAULO), false);
  // Manaus (AM) ainda sem dados estaduais: não quebra
  assert.ok(feriados(1302603, 2026).length > 0);
  assert.throws(() => feriadosEstaduais('AM', 2026), /Ainda não temos/);
});

test('Brasília usa os feriados distritais do DF', () => {
  const BRASILIA = 5300108;
  assert.equal(municipio(BRASILIA).uf, 'DF');
  assert.ok(municipiosDisponiveis().some((m) => m.ibge === BRASILIA));
  // Dia do Evangélico (Lei distrital 963/1995)
  assert.equal(feriados(BRASILIA, 2026).find((x) => x.data === '2026-11-30').esfera, 'estadual');
  assert.equal(ehDiaUtil('2026-11-30', BRASILIA), false);
  // Corpus Christi (04/06/2026) e Paixão de Cristo (03/04/2026)
  assert.equal(ehDiaUtil('2026-06-04', BRASILIA), false);
  assert.equal(ehDiaUtil('2026-04-03', BRASILIA), false);
  assert.equal(ehDiaUtil('2026-11-30', SAO_PAULO), true);
});

test('diaDaSemanaNoMes', () => {
  assert.equal(diaDaSemanaNoMes(2026, 5, 'segunda', 2), '2026-05-11');
  assert.equal(diaDaSemanaNoMes(2027, 5, 'segunda', 2), '2027-05-10');
  assert.equal(diaDaSemanaNoMes(2026, 1, 'domingo', 1), '2026-01-04');
  assert.equal(diaDaSemanaNoMes(2026, 5, 'segunda', -1), '2026-05-25');
  assert.equal(diaDaSemanaNoMes(2026, 12, 'quinta', -1), '2026-12-31');
  assert.equal(diaDaSemanaNoMes(2028, 2, 'sexta', -1), '2028-02-25');
  assert.throws(() => diaDaSemanaNoMes(2026, 5, 'feriado', 1), RangeError);
  assert.throws(() => diaDaSemanaNoMes(2026, 5, 'segunda', 5), RangeError);
  // confere contra força bruta em vários anos
  const nomes = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
  for (let ano = 2020; ano <= 2035; ano++) for (let mes = 1; mes <= 12; mes++) for (const dia of nomes) {
    const datas = [];
    for (let d = 1; d <= 31; d++) {
      const t = new Date(Date.UTC(ano, mes - 1, d));
      if (t.getUTCMonth() === mes - 1 && nomes[t.getUTCDay()] === dia) datas.push(t.toISOString().slice(0, 10));
    }
    for (const ordem of [1, 2, 3, 4]) assert.equal(diaDaSemanaNoMes(ano, mes, dia, ordem), datas[ordem - 1]);
    assert.equal(diaDaSemanaNoMes(ano, mes, dia, -1), datas.at(-1));
  }
});

test('diaDaSemanaNoMes recusa mês inválido', () => {
  assert.throws(() => diaDaSemanaNoMes(2026, 13, 'segunda', -1), RangeError);
  assert.throws(() => diaDaSemanaNoMes(2026, 0, 'segunda', 1), RangeError);
});
