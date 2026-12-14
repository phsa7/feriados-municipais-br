// Valida todos os arquivos em data/municipios e data/estados. Sem dependências: rode com `node scripts/validar.mjs`.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { relative, join } from 'node:path';
import { ROOT, lerMunicipiosIbge, listarArquivos, problemasUrl, dominioPermitido } from './lib.mjs';

const ibge = lerMunicipiosIbge();
const erros = [];
const UFS = { RO: 'Rondônia', AC: 'Acre', AM: 'Amazonas', RR: 'Roraima', PA: 'Pará', AP: 'Amapá', TO: 'Tocantins', MA: 'Maranhão', PI: 'Piauí', CE: 'Ceará', RN: 'Rio Grande do Norte', PB: 'Paraíba', PE: 'Pernambuco', AL: 'Alagoas', SE: 'Sergipe', BA: 'Bahia', MG: 'Minas Gerais', ES: 'Espírito Santo', RJ: 'Rio de Janeiro', SP: 'São Paulo', PR: 'Paraná', SC: 'Santa Catarina', RS: 'Rio Grande do Sul', MS: 'Mato Grosso do Sul', MT: 'Mato Grosso', GO: 'Goiás', DF: 'Distrito Federal' };
const CHAVES_ESTADO = new Set(['$schema', 'uf', 'estado', 'feriados']);
const CHAVES_MUNICIPIO = new Set(['$schema', 'ibge', 'municipio', 'uf', 'feriados']);
const CHAVES_FERIADO = new Set(['nome', 'data', 'pascoa', 'dia_da_semana', 'desde', 'ate', 'fonte']);
const CHAVES_DIA_DA_SEMANA = new Set(['mes', 'dia', 'ordem']);
const DIAS_DA_SEMANA = new Set(['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado']);
const ORDENS = new Set([1, 2, 3, 4, -1]);
const CHAVES_FONTE = new Set(['norma', 'url', 'verificacao', 'consultado_em', 'observacao']);
const VERIFICACOES = new Set(['texto_da_lei', 'documento_oficial', 'secundaria']);
const DIAS_NO_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

// Campos de texto curtos e sem marcação, para evitar conteúdo escondido (ver docs/REVISAO.md).
const LIMITES = { nome: 120, municipio: 80, estado: 40, norma: 300, observacao: 500 };
const PROIBIDOS = /[<>`\u0000-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff\u{E0000}-\u{E007F}]/u;
const avisos = [];
function texto(valor, campo, onde, erro) {
  if (typeof valor !== 'string') return;
  if (valor.length > LIMITES[campo]) erro(`${onde}: "${campo}" tem ${valor.length} caracteres (máximo ${LIMITES[campo]})`);
  if (PROIBIDOS.test(valor)) erro(`${onde}: "${campo}" contém caracteres não permitidos (quebra de linha, <, >, crase ou caracteres invisíveis)`);
}

function extras(obj, permitidas, onde, erro) {
  for (const k of Object.keys(obj)) if (!permitidas.has(k)) erro(`${onde}: campo desconhecido "${k}"`);
}

const arquivos = listarArquivos();
for (const { uf, nome, caminho } of arquivos) {
  const rel = relative(ROOT, caminho);
  const erro = (msg) => erros.push(`${rel}: ${msg}`);
  if (!/^\d{7}\.json$/.test(nome)) { erro('o nome do arquivo deve ser o código IBGE de 7 dígitos seguido de .json'); continue; }
  let doc;
  try { doc = JSON.parse(readFileSync(caminho, 'utf8')); } catch (e) { erro(`JSON inválido (${e.message})`); continue; }
  if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) { erro('o arquivo deve conter um objeto'); continue; }
  extras(doc, CHAVES_MUNICIPIO, 'raiz', erro);
  texto(doc.municipio, 'municipio', 'raiz', erro);

  const codigo = Number(nome.slice(0, 7));
  if (doc.ibge !== codigo) erro(`"ibge" (${doc.ibge}) deve ser igual ao nome do arquivo (${codigo})`);
  const oficial = ibge.get(codigo);
  if (!oficial) erro(`código IBGE ${codigo} não existe na lista de municípios (data/ibge/municipios.csv)`);
  else {
    if (doc.municipio !== oficial.nome) erro(`"municipio" deve ser "${oficial.nome}" (nome oficial do IBGE), encontrado "${doc.municipio}"`);
    if (doc.uf !== oficial.uf) erro(`"uf" deve ser "${oficial.uf}", encontrado "${doc.uf}"`);
    if (uf !== oficial.uf) erro(`o arquivo deve ficar na pasta data/municipios/${oficial.uf}/`);
  }

  validarFeriados(doc, rel, erro);
}

// Estados: data/estados/UF.json
const DIR_ESTADOS = join(ROOT, 'data', 'estados');
const estados = existsSync(DIR_ESTADOS) ? readdirSync(DIR_ESTADOS).sort() : [];
for (const nome of estados) {
  const caminho = join(DIR_ESTADOS, nome);
  const rel = relative(ROOT, caminho);
  const erro = (msg) => erros.push(`${rel}: ${msg}`);
  const m = /^([A-Z]{2})\.json$/.exec(nome);
  if (!m || !UFS[m[1]]) { erro('o nome do arquivo deve ser a sigla da UF seguida de .json, ex.: SP.json'); continue; }
  let doc;
  try { doc = JSON.parse(readFileSync(caminho, 'utf8')); } catch (e) { erro(`JSON inválido (${e.message})`); continue; }
  if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) { erro('o arquivo deve conter um objeto'); continue; }
  extras(doc, CHAVES_ESTADO, 'raiz', erro);
  texto(doc.estado, 'estado', 'raiz', erro);
  if (doc.uf !== m[1]) erro(`"uf" deve ser "${m[1]}"`);
  if (doc.estado !== UFS[m[1]]) erro(`"estado" deve ser "${UFS[m[1]]}"`);
  validarFeriados(doc, rel, erro);
}

function validarFeriados(doc, rel, erro) {
  if (!Array.isArray(doc.feriados) || doc.feriados.length === 0) return erro('"feriados" deve ser uma lista com pelo menos um feriado');
  const vistos = new Set();
  doc.feriados.forEach((f, i) => {
    const onde = `feriados[${i}]${f && f.nome ? ` (${f.nome})` : ''}`;
    if (typeof f !== 'object' || f === null) return erro(`${onde}: deve ser um objeto`);
    extras(f, CHAVES_FERIADO, onde, erro);
    texto(f.nome, 'nome', onde, erro);
    if (typeof f.nome !== 'string' || f.nome.trim().length < 3) erro(`${onde}: "nome" é obrigatório`);
    const temData = 'data' in f, temPascoa = 'pascoa' in f, temSemana = 'dia_da_semana' in f;
    if (temData + temPascoa + temSemana !== 1) erro(`${onde}: informe exatamente um entre "data" (MM-DD), "pascoa" (dias em relação à Páscoa) e "dia_da_semana" ({ mes, dia, ordem })`);
    if (temData) {
      const m = /^(\d{2})-(\d{2})$/.exec(String(f.data));
      if (!m || +m[1] < 1 || +m[1] > 12 || +m[2] < 1 || +m[2] > DIAS_NO_MES[+m[1] - 1]) erro(`${onde}: "data" deve estar no formato MM-DD e ser uma data válida`);
    }
    if (temPascoa && (!Number.isInteger(f.pascoa) || f.pascoa < -60 || f.pascoa > 70)) erro(`${onde}: "pascoa" deve ser um inteiro entre -60 e 70`);
    if (temSemana) {
      const s = f.dia_da_semana;
      if (typeof s !== 'object' || s === null || Array.isArray(s)) erro(`${onde}: "dia_da_semana" deve ser um objeto { mes, dia, ordem }`);
      else {
        extras(s, CHAVES_DIA_DA_SEMANA, `${onde}.dia_da_semana`, erro);
        if (!Number.isInteger(s.mes) || s.mes < 1 || s.mes > 12) erro(`${onde}: "dia_da_semana.mes" deve ser um inteiro de 1 a 12`);
        if (!DIAS_DA_SEMANA.has(s.dia)) erro(`${onde}: "dia_da_semana.dia" deve ser domingo, segunda, terca, quarta, quinta, sexta ou sabado`);
        if (!ORDENS.has(s.ordem)) erro(`${onde}: "dia_da_semana.ordem" deve ser 1, 2, 3, 4 ou -1 (última do mês)`);
      }
    }
    for (const k of ['desde', 'ate']) if (k in f && (!Number.isInteger(f[k]) || f[k] < 1800)) erro(`${onde}: "${k}" deve ser um ano`);
    if ('desde' in f && 'ate' in f && f.ate < f.desde) erro(`${onde}: "ate" não pode ser anterior a "desde"`);
    const s = f.dia_da_semana ?? {};
    const chave = temData ? `d${f.data}` : temPascoa ? `p${f.pascoa}` : `s${s.mes}-${s.dia}-${s.ordem}`;
    if (vistos.has(chave)) erro(`${onde}: feriado repetido na mesma data`);
    vistos.add(chave);

    validarFonte(f.fonte, onde, rel, erro);
  });
}

function validarFonte(fonte, onde, rel, erro) {
  if (typeof fonte !== 'object' || fonte === null) return erro(`${onde}: "fonte" é obrigatória (norma, url, verificacao, consultado_em)`);
  extras(fonte, CHAVES_FONTE, `${onde}.fonte`, erro);
  texto(fonte.norma, 'norma', `${onde}.fonte`, erro);
  texto(fonte.observacao, 'observacao', `${onde}.fonte`, erro);
  if (problemasUrl(fonte.url).length === 0 && !dominioPermitido(fonte.url)) {
    avisos.push(`${rel}: ${onde}: fonte em domínio fora da lista permitida (${new URL(fonte.url).hostname}); confira a lei em site oficial`);
  }
  if (typeof fonte.norma !== 'string' || fonte.norma.trim().length < 5) erro(`${onde}: "fonte.norma" deve citar a lei, ex.: "Lei nº 1.234, de 1º de janeiro de 2000"`);
  for (const problema of problemasUrl(fonte.url)) erro(`${onde}: "fonte.url" ${problema}`);
  if (!VERIFICACOES.has(fonte.verificacao)) erro(`${onde}: "fonte.verificacao" deve ser texto_da_lei, documento_oficial ou secundaria`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(fonte.consultado_em)) || Number.isNaN(Date.parse(fonte.consultado_em))) erro(`${onde}: "fonte.consultado_em" deve ser uma data AAAA-MM-DD`);
  if ('observacao' in fonte && typeof fonte.observacao !== 'string') erro(`${onde}: "fonte.observacao" deve ser texto`);
}

// Pontos facultativos: data/pontos-facultativos/federal.json (datas completas, agrupadas por ano).
const DIR_PONTOS = join(ROOT, 'data', 'pontos-facultativos');
const ESFERAS_PONTOS = new Set(['federal']);
const CHAVES_PONTOS = new Set(['$schema', 'esfera', 'abrangencia', 'anos']);
const CHAVES_ANO = new Set(['ano', 'fonte', 'pontos']);
const CHAVES_PONTO = new Set(['data', 'nome', 'periodo', 'fonte']);
const HORA = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
const arquivosPontos = existsSync(DIR_PONTOS) ? readdirSync(DIR_PONTOS).sort() : [];
for (const nome of arquivosPontos) {
  const caminho = join(DIR_PONTOS, nome);
  const rel = relative(ROOT, caminho);
  const erro = (msg) => erros.push(`${rel}: ${msg}`);
  const m = /^([a-z]+)\.json$/.exec(nome);
  if (!m || !ESFERAS_PONTOS.has(m[1])) { erro('por enquanto só existe data/pontos-facultativos/federal.json'); continue; }
  let doc;
  try { doc = JSON.parse(readFileSync(caminho, 'utf8')); } catch (e) { erro(`JSON inválido (${e.message})`); continue; }
  if (typeof doc !== 'object' || doc === null || Array.isArray(doc)) { erro('o arquivo deve conter um objeto'); continue; }
  extras(doc, CHAVES_PONTOS, 'raiz', erro);
  if (doc.esfera !== m[1]) erro(`"esfera" deve ser "${m[1]}"`);
  if (typeof doc.abrangencia !== 'string' || doc.abrangencia.length < 5) erro('"abrangencia" é obrigatória');
  else if (doc.abrangencia.length > LIMITES.observacao || PROIBIDOS.test(doc.abrangencia)) erro('"abrangencia" é longa demais ou tem caracteres não permitidos');
  if (!Array.isArray(doc.anos) || doc.anos.length === 0) { erro('"anos" deve ser uma lista com pelo menos um ano'); continue; }
  const anosVistos = new Set();
  doc.anos.forEach((a, i) => {
    const ondeAno = `anos[${i}]${a && a.ano ? ` (${a.ano})` : ''}`;
    if (typeof a !== 'object' || a === null) return erro(`${ondeAno}: deve ser um objeto`);
    extras(a, CHAVES_ANO, ondeAno, erro);
    if (!Number.isInteger(a.ano) || a.ano < 2000) return erro(`${ondeAno}: "ano" deve ser um ano`);
    if (anosVistos.has(a.ano)) erro(`${ondeAno}: ano repetido`);
    if (i > 0 && a.ano < doc.anos[i - 1].ano) erro(`${ondeAno}: os anos devem estar em ordem crescente`);
    anosVistos.add(a.ano);
    validarFonte(a.fonte, ondeAno, rel, erro);
    if (!Array.isArray(a.pontos) || a.pontos.length === 0) return erro(`${ondeAno}: "pontos" deve ser uma lista com pelo menos um ponto facultativo`);
    const datas = new Set();
    a.pontos.forEach((p, j) => {
      const onde = `${ondeAno}.pontos[${j}]${p && p.nome ? ` (${p.nome})` : ''}`;
      if (typeof p !== 'object' || p === null) return erro(`${onde}: deve ser um objeto`);
      extras(p, CHAVES_PONTO, onde, erro);
      texto(p.nome, 'nome', onde, erro);
      if (typeof p.nome !== 'string' || p.nome.trim().length < 3) erro(`${onde}: "nome" é obrigatório`);
      const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(p.data));
      if (!d || +d[2] < 1 || +d[2] > 12 || +d[3] < 1 || +d[3] > new Date(Date.UTC(+d[1], +d[2], 0)).getUTCDate()) erro(`${onde}: "data" deve ser uma data válida AAAA-MM-DD`);
      else if (+d[1] !== a.ano) erro(`${onde}: "data" deve ser do ano ${a.ano}`);
      if (datas.has(p.data)) erro(`${onde}: data repetida`);
      if (j > 0 && String(p.data) < String(a.pontos[j - 1].data)) erro(`${onde}: os pontos devem estar em ordem de data`);
      datas.add(p.data);
      if ('periodo' in p) {
        const per = p.periodo;
        const chaves = per && typeof per === 'object' && !Array.isArray(per) ? Object.keys(per) : [];
        if (chaves.length !== 1 || !['ate', 'apos'].includes(chaves[0]) || !HORA.test(String(per[chaves[0]]))) {
          erro(`${onde}: "periodo" deve ser { "ate": "HH:MM" } ou { "apos": "HH:MM" }`);
        }
      }
      if ('fonte' in p) validarFonte(p.fonte, onde, rel, erro);
    });
  });
}

for (const a of avisos) console.warn(`Aviso: ${a}`);
if (process.env.GITHUB_ACTIONS) for (const a of avisos) console.log(`::warning::${a}`);

if (erros.length) {
  console.error(`Encontrei ${erros.length} problema(s):\n`);
  for (const e of erros) console.error(`  - ${e}`);
  if (process.env.GITHUB_ACTIONS) for (const e of erros) console.log(`::error::${e}`);
  process.exit(1);
}
console.log(`OK: ${arquivos.length} município(s), ${estados.length} estado(s) e ${arquivosPontos.length} arquivo(s) de pontos facultativos válidos.`);
