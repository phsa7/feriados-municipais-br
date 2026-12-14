# Como contribuir

Obrigado por ajudar! O objetivo é ter os feriados municipais de todos os 5.571 municípios do Brasil, **cada um com a lei que o institui**. Quase tudo dá para fazer pelo navegador, sem instalar nada e sem saber programar.

## Por onde começar

| Tarefa | Tempo médio | Precisa programar? | Onde achar |
|---|---|---|---|
| **Melhorar uma fonte**: trocar o link de um feriado pelo texto da lei | 15 a 30 min | Não | Issues [`melhorar fonte`](https://github.com/phsa7/feriados-municipais-br/issues?q=is%3Aissue+is%3Aopen+label%3A%22melhorar+fonte%22) |
| **Adicionar uma cidade** | 30 a 60 min | Não | Issues [`nova cidade`](https://github.com/phsa7/feriados-municipais-br/issues?q=is%3Aissue+is%3Aopen+label%3A%22nova+cidade%22) ou qualquer cidade da [lista de faltantes](https://phsa7.github.io/feriados-municipais-br/faltantes/) |
| **Adicionar os feriados de um estado** | 30 a 60 min | Não | Issues [`feriado estadual`](https://github.com/phsa7/feriados-municipais-br/issues?q=is%3Aissue+is%3Aopen+label%3A%22feriado+estadual%22) |
| **Bibliotecas** JavaScript e Python | varia | Sim | Pasta [`packages/`](packages/) |

Todas as issues marcadas como [`good first issue`](https://github.com/phsa7/feriados-municipais-br/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) têm um passo a passo e um link que abre o arquivo certo já pronto para editar. Se é a sua primeira contribuição, comece por uma delas.

### Pegando uma issue

1. Comente na issue que vai fazer (ex.: "vou pegar"). Assim ninguém faz o mesmo trabalho.
2. Se não conseguir terminar, tudo bem: comente o que achou. Uma issue sem PR uma semana depois do comentário fica livre para outra pessoa.
3. Achou só parte? Mande o PR com o que conseguiu e escreva `Refs #número` na descrição. `Closes #número` fica para quando a issue estiver toda resolvida.

## Melhorar uma fonte, passo a passo

Muitos feriados entraram com base em um decreto ou num calendário de tribunal que **cita** a lei, mas sem o link para o texto da própria lei. Esses feriados têm `verificacao` igual a `documento_oficial` ou `secundaria`, e cada cidade nessa situação tem uma issue.

1. **Abra a issue** e veja a lista de feriados a conferir, com a norma citada e a fonte atual.
2. **Ache o texto da lei** (veja [Onde achar a lei](#onde-achar-a-lei)). A `observacao` de cada feriado, no arquivo, conta o que já foi tentado.
3. **Confira** se a lei declara a data como **feriado** (não ponto facultativo) e se continua valendo, sem revogação nem alteração por lei mais nova.
4. **Edite o arquivo pelo navegador**: use o link *Abra o arquivo para edição* da issue, ou abra o arquivo no GitHub e clique no ícone de lápis (*Edit this file*). Na primeira vez, o GitHub cria uma cópia do repositório (fork) na sua conta; é normal.
5. Em cada feriado conferido, troque `fonte.url` pelo link da lei, ajuste `fonte.norma` (número, data e artigo), mude `verificacao` para `"texto_da_lei"` e ponha a data de hoje em `consultado_em`.
6. Clique em *Commit changes*, depois em *Propose changes* e em *Create pull request*. O modelo de PR já vem preenchido com o que precisa.

## Adicionar uma cidade em 5 passos

> **Atalho:** na [lista de municípios que faltam](https://phsa7.github.io/feriados-municipais-br/faltantes/), digite o nome da cidade e clique em *Adicionar no GitHub*. O arquivo abre já criado no lugar certo, com código IBGE, nome e UF preenchidos; você só troca os campos de exemplo pelos feriados e pela lei e abre o PR. Isso substitui os passos 3 e 4 abaixo.

1. **Escolha a cidade.** Veja na [lista de municípios que faltam](https://phsa7.github.io/feriados-municipais-br/faltantes/) se ela ainda falta. Para evitar trabalho em dobro, comente na issue da cidade (se houver) dizendo que vai fazer.
2. **Ache a lei.** Procure a lei municipal que define os feriados (veja [Onde achar a lei](#onde-achar-a-lei)).
3. **Ache o código IBGE.** Procure a cidade em [data/ibge/municipios.csv](data/ibge/municipios.csv). Ex.: Campinas é `3509502`, UF `SP`.
4. **Crie o arquivo.** No GitHub, abra a pasta `data/municipios/SUA_UF/` e clique em *Add file > Create new file*. Nomeie como `CODIGO_IBGE.json` (ex.: `data/municipios/SP/3509502.json`). Use o modelo abaixo.
5. **Abra o PR.** Clique em *Commit changes > Propose changes > Create pull request*. O GitHub cria um fork e o pull request para você. A validação automática roda em um ou dois minutos (veja [Depois de abrir o PR](#depois-de-abrir-o-pr)).

## Modelo de arquivo

```json
{
  "$schema": "../../../schema/municipio.schema.json",
  "ibge": 3550308,
  "municipio": "São Paulo",
  "uf": "SP",
  "feriados": [
    {
      "nome": "Aniversário da Cidade de São Paulo",
      "data": "01-25",
      "fonte": {
        "norma": "Lei Municipal nº 14.485, de 19 de julho de 2007, art. 10",
        "url": "https://saopaulo.sp.leg.br/iah/fulltext/leis/L14485.pdf",
        "verificacao": "texto_da_lei",
        "consultado_em": "2026-12-05"
      }
    },
    {
      "nome": "Corpus Christi",
      "pascoa": 60,
      "fonte": {
        "norma": "Lei Municipal nº 14.485, de 19 de julho de 2007, art. 10",
        "url": "https://saopaulo.sp.leg.br/iah/fulltext/leis/L14485.pdf",
        "verificacao": "texto_da_lei",
        "consultado_em": "2026-12-05"
      }
    }
  ]
}
```

### Campos

| Campo | O que é |
|---|---|
| `ibge` | Código IBGE de 7 dígitos (igual ao nome do arquivo). |
| `municipio`, `uf` | Nome e UF exatamente como em `municipios.csv`. |
| `feriados[].nome` | Nome do feriado. |
| `feriados[].data` | Feriado de data fixa, no formato `MM-DD`. Ex.: `"12-08"`. |
| `feriados[].pascoa` | Feriado móvel, em dias a partir do Domingo de Páscoa. Sexta-feira Santa = `-2`, Corpus Christi = `60`, terça de Carnaval = `-47`. Use só um entre `data`, `pascoa` e `dia_da_semana`. |
| `feriados[].dia_da_semana` | Feriado num dia da semana de um mês, ex.: segunda segunda-feira de maio = `{ "mes": 5, "dia": "segunda", "ordem": 2 }`. `dia`: `domingo`, `segunda`, `terca`, `quarta`, `quinta`, `sexta` ou `sabado`. `ordem`: `1` a `4`, ou `-1` para a última do mês. |
| `feriados[].desde` / `ate` | Opcional. Ano em que o feriado passou a valer ou deixou de valer. |
| `fonte.norma` | Número e data da lei (e artigo, se puder). |
| `fonte.url` | Link onde a lei pode ser conferida. |
| `fonte.verificacao` | `texto_da_lei` se o link é o texto da própria lei; `documento_oficial` se é um documento de órgão público que cita a lei (decreto, portaria de tribunal); `secundaria` se é imprensa ou outro site. |
| `fonte.consultado_em` | Dia em que você conferiu o link, `AAAA-MM-DD`. |
| `fonte.observacao` | Opcional. Qualquer contexto útil. |

## Onde achar a lei

Comece pelos sites oficiais. Eles são as fontes que valem como `texto_da_lei`:

- **Câmara Municipal.** Muitas têm um sistema de legislação com busca por número e ano. Os endereços costumam terminar em `.leg.br` (ex.: `camara.SUACIDADE.sp.leg.br`, `sapl.SUACIDADE.uf.leg.br`).
- **Prefeitura** e **Diário Oficial do Município** (`.gov.br`). Às vezes a lei está no portal de legislação da Prefeitura, e não no da Câmara.
- **[leismunicipais.com.br](https://leismunicipais.com.br)**, que reúne leis de muitos municípios.
- Para **estados**: o site da Assembleia Legislativa (`al.XX.gov.br` ou `.leg.br`) ou o portal de legislação do governo estadual.

Dicas de busca:

- Busque pelo número e ano da lei com a palavra feriado, ex.: `"lei nº 3.902" 1970 feriado Campinas`. Experimente também sem o ponto (`3902`) e com o ano completo.
- Se não souber o número, busque `feriados municipais` com o nome da cidade no site da Câmara, ou procure o decreto anual de feriados da Prefeitura: ele costuma citar as leis.
- Calendários de tribunais (TJ, TRT, TRF, TRE) listam os feriados de cada comarca e às vezes citam a lei. Eles valem como `documento_oficial` e são uma boa pista para achar o número da lei.
- Leis antigas às vezes só existem em PDF digitalizado (imagem). Tudo bem: se o PDF é oficial e dá para ler a data, ele vale como `texto_da_lei`.
- Não achou a lei online? Comente na issue onde procurou. Isso também é uma contribuição e evita que outra pessoa repita a busca.

## Regras de qualidade

- **Só feriados, não pontos facultativos.** Aniversário da cidade só entra se a lei diz que é feriado.
- **Toda data precisa de fonte.** Sem lei, sem feriado. Na dúvida, abra uma issue em vez de chutar.
- **Inclua o que a lei municipal diz**, mesmo que coincida com um feriado nacional (ex.: Finados). As bibliotecas tiram as repetições.
- A Lei Federal nº 9.093/1995 permite até 4 feriados religiosos municipais, incluindo a Sexta-feira Santa. Se a sua cidade tiver mais que isso, confira se algum não é ponto facultativo.
- Feriados únicos (ex.: um centenário) entram com `desde` e `ate` no mesmo ano.

## Feriados estaduais

Cada UF tem um arquivo `data/estados/UF.json` (ex.: [`data/estados/SP.json`](data/estados/SP.json)), no mesmo formato dos municípios, trocando `ibge` e `municipio` por `uf` e `estado` (nome por extenso). Normalmente é a data magna do estado, definida em lei estadual. A fonte ideal é o site da Assembleia Legislativa (`.leg.br` ou `al.XX.gov.br`).

## Pontos facultativos federais

Ficam em [`data/pontos-facultativos/federal.json`](data/pontos-facultativos/federal.json), um bloco por ano, com datas completas (`AAAA-MM-DD`), porque mudam todo ano. A fonte é a portaria do Ministério da Gestão (MGI) publicada no Diário Oficial da União (`in.gov.br`), normalmente em dezembro do ano anterior. Para meio período use `"periodo": { "ate": "14:00" }` ou `"periodo": { "apos": "13:00" }`. Se uma portaria posterior mudar uma data, troque a data e ponha a portaria nova no campo `fonte` do próprio ponto. Pontos facultativos que só valem em alguns lugares ficam de fora (cite-os na `observacao` do ano). O schema está em [schema/pontos-facultativos.schema.json](schema/pontos-facultativos.schema.json).

## Outras formas de ajudar

- **Melhorar uma fonte.** Veja [Melhorar uma fonte, passo a passo](#melhorar-uma-fonte-passo-a-passo).
- **Corrigir** algo errado ou revogado (abra uma issue *Corrigir feriado*).
- **Bibliotecas** em `packages/` (JavaScript e Python): testes, novas funções, novas linguagens.

## Depois de abrir o PR

1. **Validação automática.** O check *Dados (schema, IBGE e fontes)* roda em um ou dois minutos. Se aparecer um ❌, clique em *Details*: a mensagem diz o arquivo, o campo e o que está errado (ex.: data fora do formato `MM-DD`, `consultado_em` fora do formato `AAAA-MM-DD`, nome da cidade diferente do nome oficial do IBGE).
2. **Corrigir.** Na aba *Files changed* do PR, clique nos três pontinhos do arquivo e em *Edit file*. Salve com *Commit changes* no mesmo branch: o PR é atualizado e a validação roda de novo. Não precisa abrir outro PR.
3. **Revisão.** Alguém confere as fontes seguindo a [política de revisão](docs/REVISAO.md). Se faltar algo, você recebe um comentário no PR explicando o quê.
4. **Merge.** Quando entra, você recebe um agradecimento no PR e aparece na lista de contribuidores do README.

## Contribuindo com código

As bibliotecas ficam em `packages/js` e `packages/python` e leem os mesmos dados gerados por `scripts/build.mjs`.

- Para mudanças grandes, abra uma issue antes para combinar a ideia.
- Mantenha as duas bibliotecas com o mesmo comportamento: se mudar uma regra numa, mude na outra e cubra com testes nas duas.
- Os scripts em `scripts/` não usam dependências externas; prefira manter assim.
- Rode os testes antes de abrir o PR (veja abaixo).

## Rodando localmente (opcional)

Precisa só do Node 18+.

```bash
node scripts/validar.mjs     # valida os dados
node scripts/build.mjs       # gera dist/ e os dados das bibliotecas
cd packages/js && npm test   # testes da biblioteca JS
```

Para Python: `pip install pytest ./packages/python && pytest packages/python/tests`.

## Licença das contribuições

Ao contribuir com dados, você os dedica ao domínio público sob [CC0 1.0](LICENSE-DADOS). Código fica sob [MIT](LICENSE).

## Reconhecimento

Quando o seu PR é aceito, você entra na lista de contribuidores do README, com o seu usuário e a foto do GitHub e o tipo de contribuição, e é mencionado nas notas da próxima versão. Não publicamos e-mail nem nome real. Se preferir não aparecer, é só pedir em uma issue ou no próprio PR.

## Revisão

PRs de dados entram assim que a validação passa e a fonte é conferida. Veja a [política de revisão](docs/REVISAO.md). Escreva no PR só o que ajuda a conferir os dados.

## Conduta

Seja gentil e respeitoso. Veja o [Código de Conduta](CODE_OF_CONDUCT.md).
