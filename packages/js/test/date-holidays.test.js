import { test } from 'node:test';
import assert from 'node:assert/strict';
import { regrasDateHolidays, adicionarAoDateHolidays } from '../date-holidays.js';

const SAO_PAULO = 3550308;

/** Imitação mínima de date-holidays: só regras fixas, para testar sem a dependência. */
function falsoDateHolidays(existentes) {
  const regras = new Map(Object.entries(existentes));
  return {
    regras,
    setHoliday(regra, opts) { regras.set(regra, opts); return true; },
    getHolidays(ano) {
      return [...regras].filter(([r]) => /^\d{2}-\d{2}$/.test(r)).map(([r, o]) => ({ date: `${ano}-${r} 00:00:00`, type: o.type }));
    },
  };
}

test('regrasDateHolidays converte data fixa, Páscoa e vigência', () => {
  const regras = regrasDateHolidays(SAO_PAULO, { estaduais: false });
  const porNome = Object.fromEntries(regras.map((r) => [r.nome, r.regra]));
  assert.equal(porNome['Aniversário da Cidade de São Paulo'], '01-25');
  assert.equal(porNome['Corpus Christi'], 'easter 60');
  assert.equal(porNome['Sexta-feira Santa'], 'easter -2');
  for (const r of regras) {
    assert.equal(r.esfera, 'municipal');
    assert.match(r.fonte.url, /^https:\/\//);
  }
});

test('regrasDateHolidays inclui estaduais por padrão', () => {
  const regras = regrasDateHolidays(SAO_PAULO);
  assert.ok(regras.some((r) => r.esfera === 'estadual' && r.regra.startsWith('07-09')));
});

test('regrasDateHolidays lança erro para município sem dados', () => {
  assert.throws(() => regrasDateHolidays(1), RangeError);
});

test('adicionarAoDateHolidays mantém feriado público existente e adiciona os demais', () => {
  const hd = falsoDateHolidays({ '11-02': { name: { pt: 'Dia de Finados' }, type: 'public' }, '11-20': { name: { pt: 'Consciência' }, type: 'observance' } });
  const adicionadas = adicionarAoDateHolidays(hd, SAO_PAULO, { estaduais: false });
  assert.ok(adicionadas.includes('01-25'));
  assert.ok(adicionadas.includes('easter 60'));
  assert.ok(!adicionadas.includes('11-02'));
  assert.equal(hd.regras.get('11-02').name.pt, 'Dia de Finados');
  assert.ok(adicionadas.includes('11-20'));
  assert.equal(hd.regras.get('11-20').type, 'public');
  assert.equal(hd.regras.get('01-25').name.pt, 'Aniversário da Cidade de São Paulo');
});

test('adicionarAoDateHolidays recusa objeto que não é date-holidays', () => {
  assert.throws(() => adicionarAoDateHolidays({}, SAO_PAULO), TypeError);
});

test('regraDateHolidays converte dia da semana do mês', async () => {
  const { regraDateHolidays } = await import('../date-holidays.js');
  const semana = (mes, dia, ordem) => regraDateHolidays({ nome: 'X', dia_da_semana: { mes, dia, ordem } });
  assert.equal(semana(5, 'segunda', 2), '2nd monday in May');
  assert.equal(semana(8, 'domingo', 1), '1st sunday in August');
  assert.equal(semana(11, 'quinta', 4), '4th thursday in November');
  assert.equal(semana(5, 'segunda', -1), 'monday before 06-01');
  assert.equal(semana(12, 'sexta', -1), 'friday before 01-01');
  assert.equal(regraDateHolidays({ nome: 'X', dia_da_semana: { mes: 5, dia: 'segunda', ordem: 2 }, desde: 2020, ate: 2030 }),
    '2nd monday in May since 2020 prior to 2031');
  assert.throws(() => semana(5, 'feriado', 2), TypeError);
  assert.throws(() => semana(13, 'segunda', 2), TypeError);
});
