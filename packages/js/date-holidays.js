// Integração com date-holidays (https://github.com/commenthol/date-holidays).
// Não depende do date-holidays: você passa a sua instância.
//
//   import Holidays from 'date-holidays';
//   import { adicionarAoDateHolidays } from 'feriados-municipais-br/date-holidays';
//
//   const hd = new Holidays('BR', 'SP');
//   adicionarAoDateHolidays(hd, 3550308);
//   hd.isHoliday(new Date('2026-01-25T12:00:00-03:00')); // [{ name: 'Aniversário da Cidade de São Paulo', ... }]
import { municipio, pascoa, diaDaSemanaNoMes } from './index.js';
import { readFileSync } from 'node:fs';

const base = JSON.parse(readFileSync(new URL('./data/feriados.json', import.meta.url), 'utf8'));

const MESES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DIAS = { domingo: 'sunday', segunda: 'monday', terca: 'tuesday', quarta: 'wednesday', quinta: 'thursday', sexta: 'friday', sabado: 'saturday' };
const ORDINAIS = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th' };

/** dia_da_semana na regra do date-holidays: '2nd monday in May'; a última do mês vira 'monday before 06-01'. */
function regraDiaDaSemana({ mes, dia, ordem }) {
  const d = DIAS[dia];
  if (!d || !Number.isInteger(mes) || mes < 1 || mes > 12) return null;
  // Para dezembro, '01-01' é o 1º de janeiro seguinte: o date-holidays devolve o dia no mesmo ano.
  if (ordem === -1) return `${d} before ${String(mes % 12 + 1).padStart(2, '0')}-01`;
  return ORDINAIS[ordem] ? `${ORDINAIS[ordem]} ${d} in ${MESES[mes - 1]}` : null;
}

/** Converte um feriado cadastrado na regra de texto do date-holidays ('01-25', 'easter 60', '2nd monday in May', ... 'since 2000'). */
export function regraDateHolidays(f) {
  let r;
  if (f.data) r = f.data;
  else if (Number.isInteger(f.pascoa)) r = f.pascoa === 0 ? 'easter' : `easter ${f.pascoa}`;
  else if (f.dia_da_semana) r = regraDiaDaSemana(f.dia_da_semana);
  if (!r) throw new TypeError(`Formato de feriado ainda não suportado na integração com date-holidays: ${f.nome}`);
  if (f.desde !== undefined) r += ` since ${f.desde}`;
  // "prior to AAAA" no date-holidays exclui o próprio ano; aqui "ate" inclui.
  if (f.ate !== undefined) r += ` prior to ${f.ate + 1}`;
  return r;
}

const item = (f, esfera) => ({
  regra: regraDateHolidays(f), nome: f.nome, esfera, fonte: f.fonte,
  ...(f.data ? { data: f.data } : f.dia_da_semana ? { dia_da_semana: f.dia_da_semana } : { pascoa: f.pascoa }),
  ...(f.desde !== undefined && { desde: f.desde }),
  ...(f.ate !== undefined && { ate: f.ate }),
});

/** AAAA-MM-DD do feriado no ano. */
function data(f, ano) {
  if (f.data) return `${ano}-${f.data}`;
  if (f.dia_da_semana) {
    const { mes, dia, ordem } = f.dia_da_semana;
    return diaDaSemanaNoMes(ano, mes, dia, ordem);
  }
  const [a, mes, d] = pascoa(ano).split('-').map(Number);
  return new Date(Date.UTC(a, mes - 1, d + f.pascoa)).toISOString().slice(0, 10);
}

/**
 * Regras no formato do date-holidays para os feriados do município
 * (e, se `estaduais` for true, os estaduais da UF que estiverem nesta base).
 * Cada item: { regra, nome, esfera, fonte } mais data (MM-DD), pascoa ou dia_da_semana, e desde/ate quando houver.
 */
export function regrasDateHolidays(ibge, { estaduais = true } = {}) {
  const m = municipio(ibge);
  if (!m) throw new RangeError(`Ainda não temos dados do município ${ibge}. Contribua: https://github.com/phsa7/feriados-municipais-br`);
  const est = estaduais ? base.estados?.[m.uf]?.feriados ?? [] : [];
  return [
    ...est.map((f) => item(f, 'estadual')),
    ...m.feriados.map((f) => item(f, 'municipal')),
  ];
}

const dataLocal = (h) => String(h.date).slice(0, 10);

/**
 * Acrescenta a uma instância de date-holidays os feriados do município.
 * Se a instância já tem um feriado do tipo 'public' no mesmo dia, ele fica como está
 * (ex.: Finados). Caso contrário o feriado entra como 'public', inclusive quando o
 * date-holidays o tinha com outro tipo (ex.: Corpus Christi como 'bank').
 * Retorna as regras adicionadas.
 */
export function adicionarAoDateHolidays(hd, ibge, { estaduais = true, idioma = 'pt' } = {}) {
  if (!hd || typeof hd.setHoliday !== 'function' || typeof hd.getHolidays !== 'function') {
    throw new TypeError('Passe uma instância de date-holidays: new Holidays("BR", "SP")');
  }
  const anoAtual = new Date().getFullYear();
  const adicionadas = [];
  for (const r of regrasDateHolidays(ibge, { estaduais })) {
    // Confere num ano em que o feriado vale se a instância já o trata como feriado público.
    const ano = Math.min(Math.max(anoAtual, r.desde ?? anoAtual), r.ate ?? anoAtual);
    const dia = data(r, ano);
    const jaTem = hd.getHolidays(ano).some((h) => h.type === 'public' && dataLocal(h) === dia);
    if (jaTem || adicionadas.includes(r.regra)) continue;
    if (hd.setHoliday(r.regra, { name: { [idioma]: r.nome }, type: 'public' })) adicionadas.push(r.regra);
  }
  return adicionadas;
}
