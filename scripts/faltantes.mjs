// Gera a lista de municípios que ainda faltam: capitais e cobertura por UF.
// Uso: node scripts/faltantes.mjs [saida.html]   (padrão: dist/faltantes/index.html)
// Publicado no GitHub Pages pelo workflow "API estática"; não é commitado no main.
import { mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT, lerMunicipiosIbge, listarArquivos } from './lib.mjs';

const saida = process.argv[2] ?? join(ROOT, 'dist', 'faltantes', 'index.html');
const ibge = lerMunicipiosIbge();
const feitos = new Set(listarArquivos().map((a) => Number(a.nome.slice(0, 7))));
// Brasília não tem feriados municipais: usa os distritais de data/estados/DF.json.
if (existsSync(join(ROOT, 'data', 'estados', 'DF.json'))) feitos.add(5300108);
const todos = [...ibge.values()];
const capitais = todos.filter((m) => m.capital).sort((a, b) => a.uf.localeCompare(b.uf));
const porUf = {};
for (const m of todos) {
  porUf[m.uf] ??= { total: 0, feitos: 0 };
  porUf[m.uf].total++;
  if (feitos.has(m.codigo)) porUf[m.uf].feitos++;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const REPO = 'https://github.com/phsa7/feriados-municipais-br';
const issues = `${REPO}/issues?q=is%3Aissue+is%3Aopen+label%3A%22nova+cidade%22`;
const pct = (a, b) => ((a / b) * 100).toFixed(1);

let html = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Municípios que ainda faltam · Feriados municipais do Brasil</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:46rem;margin:2rem auto;padding:0 1rem;color:#1f2328}
table{border-collapse:collapse;width:100%;margin:1rem 0}th,td{border-bottom:1px solid #d0d7de;padding:.35rem .5rem;text-align:left}a{color:#0b5cad}</style>
</head><body>
<h1>Municípios que ainda faltam</h1>
<p>Cobertura: <strong>${feitos.size} de ${todos.length}</strong> municípios (${pct(feitos.size, todos.length)}%).</p>
<p>Quer ajudar? Escolha uma cidade, de preferência a sua, e siga o <a href="${REPO}/blob/main/CONTRIBUTING.md">guia de contribuição</a>. Veja também as <a href="${issues}">issues abertas por cidade</a>. Qualquer município do Brasil é bem-vindo.</p>
<h2>Adicione a sua cidade</h2>
<p>Digite o nome da cidade. O botão <em>Adicionar no GitHub</em> abre o arquivo já criado, com código IBGE, nome e UF preenchidos: só falta trocar os campos de exemplo pelos feriados e pela lei. Se você não tem permissão no repositório, o GitHub cria um fork e abre o pull request para você. A validação automática aponta o que ainda estiver faltando.</p>
<p><label for="busca">Cidade:</label> <input id="busca" type="search" placeholder="Ex.: Campinas" autocomplete="off" style="font:inherit;padding:.3rem .5rem;width:min(22rem,100%)"></p>
<ul id="resultados" style="padding-left:1.2rem"></ul>
<noscript><p>A busca precisa de JavaScript. Siga o <a href="${REPO}/blob/main/CONTRIBUTING.md">guia de contribuição</a>.</p></noscript>
<h2>Capitais</h2>
<table><tr><th>UF</th><th>Capital</th><th>Código IBGE</th><th>Situação</th></tr>
`;
for (const m of capitais) {
  html += `<tr><td>${m.uf}</td><td>${esc(m.nome)}</td><td>${m.codigo}</td><td>${feitos.has(m.codigo) ? '✅ feito' : 'falta'}</td></tr>\n`;
}
const dirEst = join(ROOT, 'data', 'estados');
const estFeitos = new Set(existsSync(dirEst) ? readdirSync(dirEst).map((n) => n.slice(0, 2)) : []);
html += `</table>\n<h2>Feriados estaduais</h2>\n<p>${estFeitos.size} de 27 UFs com dados. Veja as <a href="${REPO}/issues?q=is%3Aissue+is%3Aopen+label%3A%22feriado+estadual%22">issues por estado</a>.</p>\n<table><tr><th>UF</th><th>Situação</th></tr>\n`;
for (const uf of Object.keys(porUf).sort()) html += `<tr><td>${uf}</td><td>${estFeitos.has(uf) ? '✅ feito' : 'falta'}</td></tr>\n`;
html += `</table>\n<h2>Municípios por estado</h2>\n<table><tr><th>UF</th><th>Com dados</th><th>Total</th><th>Cobertura</th></tr>\n`;
for (const uf of Object.keys(porUf).sort()) {
  const { total, feitos: f } = porUf[uf];
  html += `<tr><td>${uf}</td><td>${f}</td><td>${total}</td><td>${pct(f, total)}%</td></tr>\n`;
}
// Busca: [código, nome, UF, 1 se já tem dados]. O link usa os parâmetros filename e value
// da tela "Create new file" do GitHub. Os campos de exemplo reprovam na validação de propósito.
const lista = todos.map((m) => [m.codigo, m.nome, m.uf, feitos.has(m.codigo) ? 1 : 0]);
const busca = `<script>
const LISTA = ${JSON.stringify(lista).replace(/</g, '\\u003c')};
const REPO = ${JSON.stringify(REPO)};
const norm = (s) => s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().trim();
const NOMES = LISTA.map((m) => norm(m[1]));
function modelo(codigo, nome, uf) {
  return JSON.stringify({
    $schema: '../../../schema/municipio.schema.json', ibge: codigo, municipio: nome, uf,
    feriados: [{
      nome: 'TROQUE: nome do feriado (ex.: Aniversário da cidade)',
      data: 'MM-DD',
      fonte: { norma: 'TROQUE: Lei Municipal nº ..., de ...', url: 'https://', verificacao: 'texto_da_lei', consultado_em: 'AAAA-MM-DD' }
    }]
  }, null, 2) + '\\n';
}
function linkNovo(codigo, nome, uf) {
  const q = new URLSearchParams({ filename: codigo + '.json', value: modelo(codigo, nome, uf), message: 'Adicionar ' + nome + ' (' + uf + ')' });
  return REPO + '/new/main/data/municipios/' + uf + '?' + q.toString().replace(/\\+/g, '%20');
}
const el = (tag, attrs, texto) => { const e = document.createElement(tag); Object.assign(e, attrs); if (texto) e.textContent = texto; return e; };
const busca = document.getElementById('busca'), res = document.getElementById('resultados');
busca.addEventListener('input', () => {
  res.replaceChildren();
  const q = norm(busca.value);
  if (q.length < 3) return;
  // Primeiro o nome exato, depois os que começam com o texto, depois os que o contêm.
  const nivel = (n) => (n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : 3);
  const achados = LISTA.map((m, i) => [nivel(NOMES[i]), m]).filter((x) => x[0] < 3)
    .sort((a, b) => a[0] - b[0]).slice(0, 15).map((x) => x[1]);
  if (!achados.length) { res.append(el('li', {}, 'Nenhuma cidade encontrada.')); return; }
  for (const [codigo, nome, uf, feito] of achados) {
    const li = el('li', {}, nome + ' (' + uf + '), IBGE ' + codigo + ': ');
    if (feito) {
      const arq = codigo === 5300108 ? 'data/estados/DF.json' : 'data/municipios/' + uf + '/' + codigo + '.json';
      li.append('já está na base. ', el('a', { href: REPO + '/blob/main/' + arq }, 'Ver ou corrigir'));
    } else {
      li.append(el('a', { href: linkNovo(codigo, nome, uf), target: '_blank', rel: 'noopener' }, 'Adicionar no GitHub'), ' · ',
        el('a', { href: 'https://www.google.com/search?q=' + encodeURIComponent('lei municipal feriados ' + nome + ' ' + uf), target: '_blank', rel: 'noopener' }, 'pesquisar a lei'));
    }
    res.append(li);
  }
});
</script>`;
html += `</table>\n<p>Lista completa de municípios e códigos IBGE: <a href="${REPO}/blob/main/data/ibge/municipios.csv">data/ibge/municipios.csv</a>.</p>\n${busca}\n</body></html>\n`;
mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, html);
console.log(`Faltantes: ${feitos.size}/${todos.length} -> ${saida}`);
