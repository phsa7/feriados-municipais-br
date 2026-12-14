# Feriados municipais do Brasil

**Português** · [English](README.en.md)

Base de dados aberta dos **feriados municipais** do Brasil, por **código IBGE**, em que **cada feriado cita a lei que o institui**. Vem com bibliotecas para JavaScript e Python que calculam feriados e dias úteis.

[![Validar](https://github.com/phsa7/feriados-municipais-br/actions/workflows/validar.yml/badge.svg)](https://github.com/phsa7/feriados-municipais-br/actions/workflows/validar.yml)
![Dados: CC0](https://img.shields.io/badge/dados-CC0-blue)
![Código: MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-green)

Feriado nacional é fácil de achar. Feriado municipal não: cada um dos 5.571 municípios tem a sua lei, e as listas que circulam por aí raramente dizem de onde tiraram a data. Isso trava cálculo de prazos, entregas, folha de pagamento e agendamentos (veja o pedido em [BrasilAPI#380](https://github.com/BrasilAPI/BrasilAPI/issues/380)).

Este projeto resolve isso de um jeito verificável: **nenhum feriado entra sem a norma e um link para conferir**.

## Cobertura

Começamos pelas capitais. Veja quais já estão prontas e quais faltam na **[lista de municípios que faltam](https://phsa7.github.io/feriados-municipais-br/faltantes/)**. A sua cidade está faltando? Procure-a na lista e clique em *Adicionar no GitHub*: o arquivo já abre preenchido com código IBGE, nome e UF. Detalhes no [guia de contribuição](CONTRIBUTING.md).

## Usar

### JavaScript / TypeScript

```bash
npm install feriados-municipais-br
```

```js
import { feriados, ehDiaUtil, diasUteis, somarDiasUteis } from 'feriados-municipais-br';

feriados(3550308, 2026);
// [{ data: '2026-01-01', nome: 'Confraternização Universal', esfera: 'nacional', ... },
//  { data: '2026-01-25', nome: 'Aniversário da Cidade de São Paulo', esfera: 'municipal',
//    fonte: { norma: 'Lei Municipal nº 14.485, de 19 de julho de 2007, art. 10', url: 'https://...' } }, ...]

ehDiaUtil('2026-06-04', 3550308);                    // false (Corpus Christi em São Paulo)
diasUteis('2026-01-01', '2026-01-31', 3550308);      // 21
somarDiasUteis('2026-06-03', 1, 3550308);            // '2026-06-05'
```

### Python

```bash
pip install feriados-municipais-brasil
```

```python
from feriados_municipais_br import feriados, eh_dia_util, dias_uteis, somar_dias_uteis

feriados(3550308, 2026)
eh_dia_util("2026-06-04", 3550308)                   # False
dias_uteis("2026-01-01", "2026-01-31", 3550308)      # 21
```

### Dias úteis

Todas as funções consideram fins de semana e os feriados nacionais, estaduais e municipais da cidade.

| JavaScript | Python | O que faz |
|---|---|---|
| `ehDiaUtil(data, ibge)` | `eh_dia_util(data, ibge)` | A data é dia útil? |
| `diasUteis(inicio, fim, ibge)` | `dias_uteis(inicio, fim, ibge)` | Quantos dias úteis há no intervalo (com as duas pontas) |
| `listarDiasUteis(inicio, fim, ibge)` | `listar_dias_uteis(inicio, fim, ibge)` | Lista os dias úteis do intervalo |
| `somarDiasUteis(data, n, ibge)` | `somar_dias_uteis(data, n, ibge)` | Soma (ou subtrai, com n negativo) n dias úteis |
| `proximoDiaUtil(data, ibge)` | `proximo_dia_util(data, ibge)` | A própria data, se for útil; senão, o próximo dia útil |
| `diaUtilAnterior(data, ibge)` | `dia_util_anterior(data, ibge)` | A própria data, se for útil; senão, o dia útil anterior |
| `enesimoDiaUtil(ano, mes, n, ibge)` | `enesimo_dia_util(ano, mes, n, ibge)` | O n-ésimo dia útil do mês (`-1` = o último) |

```js
proximoDiaUtil('2026-06-04', 3550308);               // '2026-06-05' (boleto que vence no Corpus Christi)
enesimoDiaUtil(2026, 12, -1, 3550308);               // '2026-12-31' (último dia útil do mês)
// Quinto dia útil para pagar o salário (CLT, art. 459): o sábado conta como dia útil
enesimoDiaUtil(2026, 5, 5, 3550308, { sabadoUtil: true });   // '2026-05-07'
```

```python
proximo_dia_util("2026-06-04", 3550308)              # date(2026, 6, 5)
enesimo_dia_util(2026, 5, 5, 3550308, sabado_util=True)   # date(2026, 5, 7)
```

A opção `sabadoUtil` (JS) / `sabado_util=True` (Python) vale para todas as funções de dia útil e faz o sábado contar como dia útil, como na regra do quinto dia útil do salário ([Instrução Normativa SRT nº 1/1989](https://www.normasbrasil.com.br/norma/instrucao-normativa-1-1989_73538.html)). O padrão é segunda a sexta.

### Pontos facultativos (opcional)

Ponto facultativo não é feriado: o órgão público decide se abre. Por isso, **por padrão eles não entram** em `feriados()` nem nas contas de dia útil. Quem precisa deles (RH de órgão público, sistemas jurídicos, quem atende o governo federal) liga a opção.

Por enquanto a base traz os **pontos facultativos federais** (Carnaval, Quarta-feira de Cinzas até as 14h, Corpus Christi, Dia do Servidor, vésperas de Natal e Ano Novo etc.), tirados da portaria anual do Ministério da Gestão (MGI) publicada no Diário Oficial da União, com a portaria como fonte de cada data. Eles valem para a administração pública federal; estados, municípios e empresas seguem as próprias regras. Os dados ficam em [`data/pontos-facultativos/federal.json`](data/pontos-facultativos/federal.json).

```js
import { pontosFacultativos, ehDiaUtil, diasUteis } from 'feriados-municipais-br';

pontosFacultativos(2026);
// [{ data: '2026-02-16', nome: 'Carnaval', esfera: 'federal', tipo: 'ponto_facultativo', periodo: null,
//    fonte: { norma: 'Portaria MGI nº 11.460, de 29 de dezembro de 2025 ...', url: 'https://www.in.gov.br/...' } },
//  { data: '2026-02-18', nome: 'Quarta-feira de Cinzas', periodo: { ate: '14:00' }, ... }, ...]

ehDiaUtil('2026-02-16', 3550308);                                   // true (padrão)
ehDiaUtil('2026-02-16', 3550308, { pontosFacultativos: true });     // false
diasUteis('2026-02-01', '2026-02-28', 3550308, { pontosFacultativos: true });       // 17 (em vez de 20)
ehDiaUtil('2026-02-18', 3550308, { pontosFacultativos: 'integral' });              // true (meio período conta)
```

```python
from feriados_municipais_br import pontos_facultativos, eh_dia_util

pontos_facultativos(2026)
eh_dia_util("2026-02-16", 3550308, pontos_facultativos=True)        # False
eh_dia_util("2026-02-18", 3550308, pontos_facultativos="integral")  # True
```

- `pontosFacultativos: true` (ou `'todos'`): nenhum ponto facultativo conta como dia útil.
- `pontosFacultativos: 'integral'`: só os de dia inteiro deixam de contar; os de meio período (Quarta-feira de Cinzas até as 14h, vésperas a partir das 13h) continuam dia útil.
- A opção vale para todas as funções de dia útil e combina com `sabadoUtil`.
- O governo publica a portaria de cada ano por volta de dezembro do ano anterior. Para um ano ainda sem dados, `pontosFacultativos(ano)` e a opção lançam erro em vez de responder errado; `anosComPontosFacultativos()` (`anos_com_pontos_facultativos()` em Python) lista os anos disponíveis.
- Mudanças feitas depois da portaria (como a troca do Dia do Servidor de 2026 para 30/10) entram com a fonte da portaria que alterou. Os horários especiais em dias de jogos da Copa não são pontos facultativos e ficam de fora.

### Integração com `holidays` (Python) e `date-holidays` (JS)

Já usa uma dessas bibliotecas? Acrescente os feriados da cidade sem trocar de biblioteca.

```python
# pip install "feriados-municipais-brasil[holidays]"
from feriados_municipais_br.integracoes import holidays_municipio

sp = holidays_municipio(3550308)          # holidays Brazil(subdiv="SP") + feriados da cidade
"2026-01-25" in sp                        # True (Aniversário de São Paulo)
```

O objeto é um `holidays` normal: funciona com pandas (`CustomBusinessDay(holidays=...)`), `numpy.busday_offset` e tudo que aceita `holidays`. Os anos são calculados sob demanda.

```js
// npm install date-holidays feriados-municipais-br
import Holidays from 'date-holidays';
import { adicionarAoDateHolidays } from 'feriados-municipais-br/date-holidays';

const hd = new Holidays('BR', 'SP');
adicionarAoDateHolidays(hd, 3550308);     // ['01-25', 'easter 60', ...] regras adicionadas
hd.isHoliday(new Date('2026-01-25T12:00:00-03:00'));
```

Feriados que a biblioteca já tem como públicos no mesmo dia ficam como estão; os demais entram com a lei como fonte desta base.

### Calendário para assinar (.ics)

Cada município tem um calendário em `https://phsa7.github.io/feriados-municipais-br/api/v1/calendario/{ibge}.ics`, com os feriados nacionais, estaduais e municipais do ano passado até dois anos à frente, e a lei de cada um na descrição. Para assinar no Google Agenda: **Outras agendas > + > Do URL** e cole o endereço (ex.: [São Paulo](https://phsa7.github.io/feriados-municipais-br/api/v1/calendario/3550308.ics)). No Outlook e no Apple Calendário, use "Assinar calendário" com o mesmo endereço. A [página do projeto](https://phsa7.github.io/feriados-municipais-br/) tem os links prontos por cidade.

### Exemplos

Exemplos prontos em [examples/](examples): vencimento de prazo processual em dias úteis, API com Express e integração com Django (validador de formulário, filtro de template e endpoint JSON).

### Dados puros

- Um arquivo por estado em `data/estados/UF.json` e um por município em [`data/municipios/UF/CODIGO_IBGE.json`](data/municipios).
- Tudo junto em um JSON: `feriados.json`, publicado no GitHub Pages e dentro do pacote npm (servido por CDNs como jsDelivr).
- API estática: `/api/v1/municipios.json` (índice), `/api/v1/municipios/{ibge}.json` `/api/v1/estados/{UF}.json` e `/api/v1/calendario/{ibge}.ics` (calendário).

Formato de cada feriado:

```json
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
```

Feriados fixos usam `data` (`MM-DD`); móveis usam `pascoa` (dias em relação ao Domingo de Páscoa); os que caem num dia da semana usam `dia_da_semana` (ex.: segunda segunda-feira de maio = `{ "mes": 5, "dia": "segunda", "ordem": 2 }`, com `ordem` de 1 a 4 ou -1 para a última). O campo `verificacao` diz o quão direta é a fonte: `texto_da_lei`, `documento_oficial` (ex.: calendário de tribunal que cita a lei) ou `secundaria`. O schema completo está em [schema/municipio.schema.json](schema/municipio.schema.json).

## O que entra e o que não entra

- Entram feriados municipais definidos em lei, inclusive a Sexta-feira Santa quando a lei municipal a declara (Lei Federal nº 9.093/1995).
- As bibliotecas somam feriados **nacionais**, **estaduais** e **municipais**. Os estaduais estão sendo cadastrados UF por UF: veja quais já existem com `estadosDisponiveis()` e ajude com o seu estado.
- Pontos facultativos não são feriados e ficam fora por padrão. Os federais podem ser ligados como opção (veja [Pontos facultativos](#pontos-facultativos-opcional)).

## Contribuir

Toda ajuda conta, e não precisa saber programar: dá para fazer tudo pelo navegador. Para começar, escolha uma issue [`good first issue`](https://github.com/phsa7/feriados-municipais-br/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22): cada uma tem passo a passo e link para o arquivo certo. A mais rápida é trocar a fonte de um feriado pelo texto da lei (15 a 30 minutos). Leia o [guia de contribuição](CONTRIBUTING.md). A validação automática confere schema, código IBGE, nome do município e presença de fonte em cada pull request.

## Contribuidores

Obrigado a quem já ajudou a montar esta base! 💚

<!-- Lista mantida à mão: usuário do GitHub e tipo de contribuição. -->
| | Contribuidor | Contribuição |
|---|---|---|
| <img src="https://github.com/NginxL.png?size=48" width="48" alt=""> | [@NginxL](https://github.com/NginxL) | Feriado estadual de Sergipe |

Quer aparecer aqui? Veja como [contribuir](CONTRIBUTING.md).

## Licença

- Dados (`data/`): domínio público, [CC0 1.0](LICENSE-DADOS). Use como quiser, sem precisar citar (mas citar ajuda o projeto).
- Código e bibliotecas: [MIT](LICENSE).
