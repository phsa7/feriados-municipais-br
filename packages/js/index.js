import { readFileSync } from 'node:fs';

const base = JSON.parse(readFileSync(new URL('./data/feriados.json', import.meta.url), 'utf8'));

/** Feriados nacionais (Lei nº 662/1949 com a redação da Lei nº 10.607/2002, Lei nº 6.802/1980 e Lei nº 14.759/2023). */
const NACIONAIS = [
  { data: '01-01', nome: 'Confraternização Universal', norma: 'Lei nº 662/1949' },
  { data: '04-21', nome: 'Tiradentes', norma: 'Lei nº 662/1949' },
  { data: '05-01', nome: 'Dia do Trabalho', norma: 'Lei nº 662/1949' },
  { data: '09-07', nome: 'Independência do Brasil', norma: 'Lei nº 662/1949' },
  { data: '10-12', nome: 'Nossa Senhora Aparecida', norma: 'Lei nº 6.802/1980', desde: 1980 },
  { data: '11-02', nome: 'Finados', norma: 'Lei nº 662/1949' },
  { data: '11-15', nome: 'Proclamação da República', norma: 'Lei nº 662/1949' },
  { data: '11-20', nome: 'Dia Nacional de Zumbi e da Consciência Negra', norma: 'Lei nº 14.759/2023', desde: 2024 },
  { data: '12-25', nome: 'Natal', norma: 'Lei nº 662/1949' },
];

const pad = (n) => String(n).padStart(2, '0');
const iso = (ano, mes, dia) => `${ano}-${pad(mes)}-${pad(dia)}`;

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano). */
export function pascoa(ano) {
  const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return iso(ano, mes, dia);
}

function paraIso(data) {
  if (data instanceof Date) {
    if (Number.isNaN(data.getTime())) throw new TypeError('Data inválida');
    return iso(data.getFullYear(), data.getMonth() + 1, data.getDate());
  }
  if (typeof data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data)) return data;
  throw new TypeError('Use um Date ou uma string no formato AAAA-MM-DD');
}

function somarDias(dataIso, dias) {
  const [a, m, d] = dataIso.split('-').map(Number);
  const t = new Date(Date.UTC(a, m - 1, d + dias));
  return iso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

const diaDaSemana = (dataIso) => {
  const [a, m, d] = dataIso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d)).getUTCDay();
};

const DIAS_DA_SEMANA = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];

/**
 * Data da n-ésima ocorrência de um dia da semana no mês (ordem 1 a 4, ou -1 para a última).
 * Ex.: diaDaSemanaNoMes(2026, 5, 'segunda', 2) === '2026-05-11'.
 */
export function diaDaSemanaNoMes(ano, mes, dia, ordem) {
  const alvo = DIAS_DA_SEMANA.indexOf(dia);
  if (alvo < 0) throw new RangeError(`Dia da semana inválido: ${dia}`);
  if (ordem === -1) {
    const ultimo = new Date(Date.UTC(ano, mes, 0));
    return iso(ano, mes, ultimo.getUTCDate() - ((ultimo.getUTCDay() - alvo + 7) % 7));
  }
  if (![1, 2, 3, 4].includes(ordem)) throw new RangeError(`Ordem inválida: ${ordem} (use 1 a 4 ou -1)`);
  const primeiro = new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay();
  return iso(ano, mes, 1 + ((alvo - primeiro + 7) % 7) + 7 * (ordem - 1));
}

const vale = (f, ano) => (f.desde === undefined || ano >= f.desde) && (f.ate === undefined || ano <= f.ate);

// Brasília é o único município do DF e não tem feriados municipais próprios:
// os feriados dela são os distritais, que ficam em data/estados/DF.json.
const BRASILIA = { ibge: 5300108, municipio: 'Brasília', uf: 'DF', feriados: [] };

/** Dados do município (nome, UF e feriados cadastrados) ou null se ainda não houver dados. */
export function municipio(ibge) {
  const n = Number(ibge);
  return base.municipios[n] ?? (n === BRASILIA.ibge && base.estados?.DF ? BRASILIA : null);
}

/** Lista de municípios com dados: [{ ibge, municipio, uf }]. */
export function municipiosDisponiveis() {
  const lista = Object.values(base.municipios);
  if (!base.municipios[BRASILIA.ibge] && municipio(BRASILIA.ibge)) lista.push(BRASILIA);
  return lista.map(({ ibge, municipio: nome, uf }) => ({ ibge, municipio: nome, uf }));
}

/** Feriados nacionais de um ano. */
export function feriadosNacionais(ano) {
  return NACIONAIS.filter((f) => vale(f, ano)).map((f) => ({
    data: `${ano}-${f.data}`, nome: f.nome, esfera: 'nacional', fonte: { norma: f.norma },
  }));
}

/** UFs que já têm feriados estaduais cadastrados. */
export function estadosDisponiveis() {
  return Object.keys(base.estados ?? {}).sort();
}

function dataNoAno(f, ano, p) {
  if (f.data) return `${ano}-${f.data}`;
  if (f.pascoa !== undefined) return somarDias(p, f.pascoa);
  const { mes, dia, ordem } = f.dia_da_semana;
  return diaDaSemanaNoMes(ano, mes, dia, ordem);
}

const expandir = (lista, ano, esfera) => {
  const p = pascoa(ano);
  return lista.filter((f) => vale(f, ano)).map((f) => ({
    data: dataNoAno(f, ano, p), nome: f.nome, esfera, fonte: f.fonte,
  })).sort((a, b) => a.data.localeCompare(b.data));
};

/** Feriados estaduais de um ano. Lança erro se a UF ainda não tiver dados (veja estadosDisponiveis()). */
export function feriadosEstaduais(uf, ano) {
  const e = base.estados?.[String(uf).toUpperCase()];
  if (!e) throw new RangeError(`Ainda não temos os feriados estaduais de ${uf}. Contribua: https://github.com/phsa7/feriados-municipais-br`);
  return expandir(e.feriados, ano, 'estadual');
}

/** Feriados municipais de um ano. Lança erro se o município ainda não tiver dados. */
export function feriadosMunicipais(ibge, ano) {
  const m = municipio(ibge);
  if (!m) throw new RangeError(`Ainda não temos dados do município ${ibge}. Contribua: https://github.com/phsa7/feriados-municipais-br`);
  return expandir(m.feriados, ano, 'municipal');
}

/**
 * Feriados nacionais, estaduais e municipais de um ano, em ordem de data.
 * Se dois caem no mesmo dia, fica o de esfera mais ampla (nacional > estadual > municipal).
 * Os estaduais só entram se a UF do município já tiver dados (veja estadosDisponiveis()).
 */
export function feriados(ibge, ano) {
  const mun = feriadosMunicipais(ibge, ano);
  const uf = municipio(ibge).uf;
  const est = base.estados?.[uf] ? feriadosEstaduais(uf, ano) : [];
  const vistos = new Set();
  const lista = [];
  for (const f of [...feriadosNacionais(ano), ...est, ...mun]) {
    if (vistos.has(f.data)) continue;
    vistos.add(f.data);
    lista.push(f);
  }
  return lista.sort((a, b) => a.data.localeCompare(b.data));
}

const cache = new Map();
function datasFeriado(ibge, ano) {
  const chave = `${ibge}:${ano}`;
  if (!cache.has(chave)) cache.set(chave, new Set(feriados(ibge, ano).map((f) => f.data)));
  return cache.get(chave);
}

/** true se a data é feriado nacional, estadual ou municipal no município. */
export function ehFeriado(data, ibge) {
  const d = paraIso(data);
  return datasFeriado(ibge, Number(d.slice(0, 4))).has(d);
}

// ---- Pontos facultativos (opcionais) ----
// Ponto facultativo não é feriado: o órgão decide se abre. As datas vêm de um ato publicado
// para cada ano (portaria federal), por isso só existem para os anos já cadastrados.

/** Anos com pontos facultativos federais cadastrados, em ordem crescente. */
export function anosComPontosFacultativos() {
  return (base.pontos_facultativos?.federal?.anos ?? []).map((a) => a.ano);
}

/**
 * Pontos facultativos federais de um ano (Carnaval, Quarta-feira de Cinzas, Corpus Christi,
 * vésperas de Natal e Ano Novo etc.), em ordem de data. Lança erro se o ano ainda não tiver
 * dados (veja anosComPontosFacultativos()).
 */
export function pontosFacultativos(ano) {
  const fed = base.pontos_facultativos?.federal;
  const a = fed?.anos.find((x) => x.ano === Number(ano));
  if (!a) {
    throw new RangeError(`Ainda não temos os pontos facultativos federais de ${ano}: o governo publica a portaria de cada ano por volta de dezembro do ano anterior. Contribua: https://github.com/phsa7/feriados-municipais-br`);
  }
  return a.pontos.map((p) => ({
    data: p.data,
    nome: p.nome,
    esfera: 'federal',
    tipo: 'ponto_facultativo',
    periodo: p.periodo ? { ...p.periodo } : null,
    fonte: p.fonte ?? a.fonte,
  }));
}

const cachePontos = new Map();
function datasPontoFacultativo(ano, modo) {
  const chave = `${ano}:${modo}`;
  if (!cachePontos.has(chave)) {
    const lista = pontosFacultativos(ano).filter((p) => modo === 'todos' || p.periodo === null);
    cachePontos.set(chave, new Set(lista.map((p) => p.data)));
  }
  return cachePontos.get(chave);
}

function modoPontos(valor) {
  if (valor === undefined || valor === false) return null;
  if (valor === true || valor === 'todos') return 'todos';
  if (valor === 'integral') return 'integral';
  throw new TypeError("pontosFacultativos deve ser true, false, 'todos' ou 'integral'");
}

/**
 * Decide se um dia conta como útil. É o único lugar com essa regra: as funções de dia útil
 * abaixo passam por aqui, e novas opções entram só neste ponto.
 * Opções: sabadoUtil (sábado conta como dia útil; padrão false) e pontosFacultativos
 * (true ou 'todos' = pontos facultativos federais não contam como dia útil; 'integral' = só os
 * de dia inteiro não contam, e os de meio período, como a Quarta-feira de Cinzas, contam; padrão false).
 */
function contaComoUtil(d, ibge, opcoes) {
  const s = diaDaSemana(d);
  if (s === 0 || (s === 6 && !opcoes?.sabadoUtil)) return false;
  if (ehFeriado(d, ibge)) return false;
  const modo = modoPontos(opcoes?.pontosFacultativos);
  return !(modo && datasPontoFacultativo(Number(d.slice(0, 4)), modo).has(d));
}

/**
 * true se a data é dia útil: de segunda a sexta (ou também sábado, com { sabadoUtil: true })
 * e não é feriado nacional, estadual ou municipal.
 */
export function ehDiaUtil(data, ibge, opcoes) {
  return contaComoUtil(paraIso(data), ibge, opcoes);
}

/** Lista dos dias úteis entre inicio e fim, incluindo as duas pontas, em AAAA-MM-DD. */
export function listarDiasUteis(inicio, fim, ibge, opcoes) {
  let d = paraIso(inicio);
  const f = paraIso(fim);
  const lista = [];
  while (d <= f) {
    if (contaComoUtil(d, ibge, opcoes)) lista.push(d);
    d = somarDias(d, 1);
  }
  return lista;
}

/** Quantidade de dias úteis entre inicio e fim, incluindo as duas pontas. */
export function diasUteis(inicio, fim, ibge, opcoes) {
  return listarDiasUteis(inicio, fim, ibge, opcoes).length;
}

/** Soma (ou subtrai, se negativo) n dias úteis a partir da data. Retorna AAAA-MM-DD. */
export function somarDiasUteis(data, n, ibge, opcoes) {
  if (!Number.isInteger(n)) throw new TypeError('n deve ser um número inteiro');
  let d = paraIso(data);
  const passo = n < 0 ? -1 : 1;
  let faltam = Math.abs(n);
  while (faltam > 0) {
    d = somarDias(d, passo);
    if (contaComoUtil(d, ibge, opcoes)) faltam--;
  }
  return d;
}

/** A própria data, se for dia útil; senão, o próximo dia útil. Retorna AAAA-MM-DD. */
export function proximoDiaUtil(data, ibge, opcoes) {
  let d = paraIso(data);
  while (!contaComoUtil(d, ibge, opcoes)) d = somarDias(d, 1);
  return d;
}

/** A própria data, se for dia útil; senão, o dia útil anterior. Retorna AAAA-MM-DD. */
export function diaUtilAnterior(data, ibge, opcoes) {
  let d = paraIso(data);
  while (!contaComoUtil(d, ibge, opcoes)) d = somarDias(d, -1);
  return d;
}

/**
 * O n-ésimo dia útil do mês (n = 1, 2, ...), ou contado do fim com n negativo (-1 = último).
 * Ex.: quinto dia útil para pagar o salário (CLT, art. 459), em que o sábado conta como útil:
 * enesimoDiaUtil(2026, 2, 5, 3550308, { sabadoUtil: true }).
 * Lança RangeError se o mês não tiver tantos dias úteis.
 */
export function enesimoDiaUtil(ano, mes, n, ibge, opcoes) {
  if (!Number.isInteger(n) || n === 0) throw new RangeError('n deve ser um inteiro diferente de zero');
  if (!Number.isInteger(ano) || ano < 1000 || ano > 9999) throw new RangeError(`Ano inválido: ${ano} (use um número de 4 dígitos)`);
  if (!Number.isInteger(mes) || mes < 1 || mes > 12) throw new RangeError(`Mês inválido: ${JSON.stringify(mes)} (use um número de 1 a 12)`);
  const ultimo = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  const lista = listarDiasUteis(iso(ano, mes, 1), iso(ano, mes, ultimo), ibge, opcoes);
  const d = n > 0 ? lista[n - 1] : lista[lista.length + n];
  if (d === undefined) throw new RangeError(`${ano}-${pad(mes)} tem só ${lista.length} dias úteis`);
  return d;
}

export const versaoDados = base.versao_dados;
