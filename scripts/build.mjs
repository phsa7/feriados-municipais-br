// Junta todos os municípios em um único JSON e gera a API estática.
// Saídas: dist/feriados.json, dist/api/v1/*.json, dist/api/v1/calendario/*.ics e cópias dentro de packages/.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { readdirSync, existsSync } from 'node:fs';
import { ROOT, listarArquivos } from './lib.mjs';
import { gerarIcs } from './ics.mjs';

const municipios = {};
for (const { caminho } of listarArquivos()) {
  const { $schema, ...doc } = JSON.parse(readFileSync(caminho, 'utf8'));
  municipios[doc.ibge] = doc;
}
const estados = {};
const dirEstados = join(ROOT, 'data', 'estados');
for (const nome of existsSync(dirEstados) ? readdirSync(dirEstados).sort() : []) {
  const { $schema, ...doc } = JSON.parse(readFileSync(join(dirEstados, nome), 'utf8'));
  estados[doc.uf] = doc;
}
// Pontos facultativos (opcionais): data/pontos-facultativos/<esfera>.json
const pontos_facultativos = {};
const dirPontos = join(ROOT, 'data', 'pontos-facultativos');
for (const nome of existsSync(dirPontos) ? readdirSync(dirPontos).sort() : []) {
  const { $schema, ...doc } = JSON.parse(readFileSync(join(dirPontos, nome), 'utf8'));
  pontos_facultativos[doc.esfera] = doc;
}
const versao = JSON.parse(readFileSync(join(ROOT, 'packages', 'js', 'package.json'), 'utf8')).version;
const pacote = { versao_dados: versao, licenca: 'CC0-1.0', fonte: 'https://github.com/phsa7/feriados-municipais-br', estados, municipios, pontos_facultativos };
const json = JSON.stringify(pacote);

const dist = join(ROOT, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'api', 'v1', 'municipios'), { recursive: true });
mkdirSync(join(dist, 'api', 'v1', 'estados'), { recursive: true });
for (const doc of Object.values(estados)) writeFileSync(join(dist, 'api', 'v1', 'estados', `${doc.uf}.json`), JSON.stringify(doc));
writeFileSync(join(dist, 'feriados.json'), json);
mkdirSync(join(dist, 'api', 'v1', 'pontos-facultativos'), { recursive: true });
for (const doc of Object.values(pontos_facultativos)) writeFileSync(join(dist, 'api', 'v1', 'pontos-facultativos', `${doc.esfera}.json`), JSON.stringify(doc));
writeFileSync(join(dist, 'api', 'v1', 'municipios.json'), JSON.stringify(
  Object.values(municipios).map(({ ibge, municipio, uf, feriados }) => ({ ibge, municipio, uf, feriados: feriados.length })),
));
for (const doc of Object.values(municipios)) writeFileSync(join(dist, 'api', 'v1', 'municipios', `${doc.ibge}.json`), JSON.stringify(doc));

for (const destino of [join(ROOT, 'packages', 'js', 'data'), join(ROOT, 'packages', 'python', 'src', 'feriados_municipais_br', 'data')]) {
  mkdirSync(destino, { recursive: true });
  writeFileSync(join(destino, 'feriados.json'), json);
}
// Calendários .ics: usa a biblioteca JS já com a base recém-gerada.
const lib = await import(`../packages/js/index.js?v=${Date.now()}`);
const anoAtual = new Date().getUTCFullYear();
const anos = [anoAtual - 1, anoAtual, anoAtual + 1, anoAtual + 2];
mkdirSync(join(dist, 'api', 'v1', 'calendario'), { recursive: true });
for (const { ibge } of lib.municipiosDisponiveis()) {
  writeFileSync(join(dist, 'api', 'v1', 'calendario', `${ibge}.ics`), gerarIcs(lib, ibge, anos));
}

console.log(`Gerado: ${Object.keys(municipios).length} município(s), ${Object.keys(estados).length} estado(s).`);
