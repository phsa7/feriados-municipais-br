// Prazo processual em dias úteis (CPC, arts. 219, 220 e 224), contado em um município.
//
//   npm install feriados-municipais-br
//   node prazo.mjs 2026-12-11 15 3550308
//
// Regras aplicadas:
// - só dias úteis contam (art. 219): fins de semana e feriados nacionais, estaduais e municipais ficam de fora;
// - o dia do começo (intimação ou publicação) é excluído e o do vencimento é incluído (art. 224);
// - se a intimação cai em dia que não conta, ela vale no primeiro dia que conta;
// - de 20 de dezembro a 20 de janeiro os prazos ficam suspensos (art. 220, recesso forense).
//
// Não cobre: suspensões por portaria do tribunal, indisponibilidade do sistema e pontos facultativos.
// Confira sempre com o calendário oficial do seu tribunal.

import { ehDiaUtil, municipio } from 'feriados-municipais-br';
import { pathToFileURL } from 'node:url';

function somarDias(iso, n) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** true entre 20/12 e 20/01 (art. 220 do CPC). */
function emRecesso(iso) {
  const md = iso.slice(5);
  return md >= '12-20' || md <= '01-20';
}

function contaNoPrazo(iso, ibge) {
  return ehDiaUtil(iso, ibge) && !emRecesso(iso);
}

/**
 * Data de vencimento de um prazo de `dias` dias úteis.
 * @param {string} intimacao data da intimação ou publicação (AAAA-MM-DD)
 * @param {number} dias quantidade de dias úteis
 * @param {number} ibge código IBGE do município do juízo
 * @returns {string} AAAA-MM-DD
 */
export function vencimento(intimacao, dias, ibge) {
  let d = intimacao;
  // Intimação em dia que não conta: considera feita no próximo dia que conta.
  while (!contaNoPrazo(d, ibge)) d = somarDias(d, 1);
  let faltam = dias;
  while (faltam > 0) {
    d = somarDias(d, 1);
    if (contaNoPrazo(d, ibge)) faltam--;
  }
  return d;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [intimacao = '2026-12-11', dias = '15', ibge = '3550308'] = process.argv.slice(2);
  const m = municipio(ibge);
  if (!m) {
    console.error(`Ainda não temos os feriados do município ${ibge}. Que tal adicionar? https://phsa7.github.io/feriados-municipais-br/faltantes/`);
    process.exit(1);
  }
  console.log(`Intimação em ${intimacao}, prazo de ${dias} dias úteis em ${m.municipio}/${m.uf}: vence em ${vencimento(intimacao, Number(dias), Number(ibge))}`);
}
