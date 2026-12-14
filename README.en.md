# Brazilian municipal holidays

[Português](README.md) · **English**

An open dataset of Brazil's **municipal holidays**, keyed by **IBGE code**, where **every holiday cites the law that creates it**. It ships with JavaScript and Python libraries that compute holidays and business days (national + state + municipal).

[![Validate](https://github.com/phsa7/feriados-municipais-br/actions/workflows/validar.yml/badge.svg)](https://github.com/phsa7/feriados-municipais-br/actions/workflows/validar.yml)
![Data: CC0](https://img.shields.io/badge/data-CC0-blue)
![Code: MIT](https://img.shields.io/badge/code-MIT-green)

National holidays are easy to find. Municipal ones are not: each of Brazil's 5,571 municipalities has its own law, and the lists floating around rarely say where a date came from. That breaks deadline calculations, delivery estimates, payroll and scheduling (see the request in [BrasilAPI#380](https://github.com/BrasilAPI/BrasilAPI/issues/380)).

This project fixes that in a verifiable way: **no holiday gets in without the law and a link to check it**.

## Coverage

We started with the state capitals and are moving on to the largest cities. See which cities are ready and which are missing in the **[list of missing municipalities](https://phsa7.github.io/feriados-municipais-br/faltantes/)**.

## Usage

### JavaScript / TypeScript

```bash
npm install feriados-municipais-br
```

```js
import { feriados, ehDiaUtil, diasUteis, somarDiasUteis } from 'feriados-municipais-br';

feriados(3550308, 2026);                             // holidays in São Paulo, 2026
// [{ data: '2026-01-01', nome: 'Confraternização Universal', esfera: 'nacional', ... },
//  { data: '2026-01-25', nome: 'Aniversário da Cidade de São Paulo', esfera: 'municipal',
//    fonte: { norma: 'Lei Municipal nº 14.485, de 19 de julho de 2007, art. 10', url: 'https://...' } }, ...]

ehDiaUtil('2026-06-04', 3550308);                    // false (Corpus Christi in São Paulo)
diasUteis('2026-01-01', '2026-01-31', 3550308);      // 21 business days, both ends included
somarDiasUteis('2026-06-03', 1, 3550308);            // '2026-06-05' (add, or subtract if negative)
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

The function names are in Portuguese:

| JavaScript | Python | Meaning |
|---|---|---|
| `feriados(ibge, ano)` | `feriados(ibge, ano)` | All holidays (national, state, municipal) for a year |
| `ehFeriado(data, ibge)` | `eh_feriado(data, ibge)` | Is this date a holiday? |
| `ehDiaUtil(data, ibge)` | `eh_dia_util(data, ibge)` | Is it a business day (Mon–Fri, not a holiday)? |
| `diasUteis(inicio, fim, ibge)` | `dias_uteis(inicio, fim, ibge)` | Number of business days in a range |
| `somarDiasUteis(data, n, ibge)` | `somar_dias_uteis(data, n, ibge)` | Add (or subtract) n business days |
| `listarDiasUteis(inicio, fim, ibge)` | `listar_dias_uteis(inicio, fim, ibge)` | List the business days in a range |
| `proximoDiaUtil(data, ibge)` | `proximo_dia_util(data, ibge)` | The date itself if it is a business day, else the next one |
| `diaUtilAnterior(data, ibge)` | `dia_util_anterior(data, ibge)` | The date itself if it is a business day, else the previous one |
| `enesimoDiaUtil(ano, mes, n, ibge)` | `enesimo_dia_util(ano, mes, n, ibge)` | The nth business day of a month (`-1` = last) |
| `municipiosDisponiveis()` | `municipios_disponiveis()` | Municipalities that have data |
| `estadosDisponiveis()` | `estados_disponiveis()` | States that have state-holiday data |

Every business-day function takes an optional last argument: `{ sabadoUtil: true }` in JS, `sabado_util=True` in Python, to count Saturdays as business days (as in the Brazilian "fifth business day" salary rule). The default is Monday to Friday.

Municipalities without data raise an error (`RangeError` in JS, `MunicipioSemDados` in Python) instead of silently returning national holidays only.

### Optional days off (*pontos facultativos*)

A *ponto facultativo* is not a holiday: each public body decides whether to open. They are **off by default** and never appear in `feriados()`. The federal ones (Carnival, Ash Wednesday until 2 p.m., Corpus Christi, Public Servant Day, Christmas Eve and New Year's Eve afternoons, etc.) come from the yearly Ministry of Management (MGI) ordinance in the Diário Oficial da União, cited as the source of each date, in [`data/pontos-facultativos/federal.json`](data/pontos-facultativos/federal.json). They apply to the federal public administration; states, cities and companies follow their own rules.

```js
pontosFacultativos(2026);                                          // [{ data: '2026-02-16', nome: 'Carnaval', periodo: null, ... }, ...]
ehDiaUtil('2026-02-16', 3550308, { pontosFacultativos: true });    // false (default: true)
ehDiaUtil('2026-02-18', 3550308, { pontosFacultativos: 'integral' }); // true: half days still count
```

```python
pontos_facultativos(2026)
eh_dia_util("2026-02-16", 3550308, pontos_facultativos=True)       # False
```

The option works in every business-day function and combines with `sabadoUtil`. Years without data raise an error instead of answering wrong; `anosComPontosFacultativos()` / `anos_com_pontos_facultativos()` lists the available years.

### `holidays` (Python) and `date-holidays` (JS) integration

Already using one of these libraries? Add a city's holidays without switching.

```python
# pip install "feriados-municipais-brasil[holidays]"
from feriados_municipais_br.integracoes import holidays_municipio

sp = holidays_municipio(3550308)          # holidays Brazil(subdiv="SP") + city holidays
"2026-01-25" in sp                        # True (São Paulo anniversary)
```

It is a regular `holidays` object: works with pandas (`CustomBusinessDay(holidays=...)`), `numpy.busday_offset` and anything that accepts `holidays`. Years are computed on demand.

```js
// npm install date-holidays feriados-municipais-br
import Holidays from 'date-holidays';
import { adicionarAoDateHolidays } from 'feriados-municipais-br/date-holidays';

const hd = new Holidays('BR', 'SP');
adicionarAoDateHolidays(hd, 3550308);     // ['01-25', 'easter 60', ...] rules added
hd.isHoliday(new Date('2026-01-25T12:00:00-03:00'));
```

Holidays the library already has as public on the same day are kept; the rest are added, with the law from this dataset as the source.

### Subscribe to a calendar (.ics)

Every municipality has a calendar at `https://phsa7.github.io/feriados-municipais-br/api/v1/calendario/{ibge}.ics` with national, state and municipal holidays from last year to two years ahead, and the law for each one in the description. In Google Calendar: **Other calendars > + > From URL** and paste the address (e.g. [São Paulo](https://phsa7.github.io/feriados-municipais-br/api/v1/calendario/3550308.ics)). Outlook and Apple Calendar: "Subscribe to calendar" with the same address. The [project page](https://phsa7.github.io/feriados-municipais-br/) has ready links per city.

### Examples

Ready-to-use examples in [examples/](examples): court deadlines in business days, an Express API and a Django integration (form validator, template filter, JSON endpoint).

### Raw data

- One file per state in `data/estados/UF.json` and one per municipality in [`data/municipios/UF/IBGE_CODE.json`](data/municipios).
- Everything in one JSON: `feriados.json`, published on GitHub Pages and inside the npm package (served by CDNs such as jsDelivr).
- Static API: `/api/v1/municipios.json` (index), `/api/v1/municipios/{ibge}.json` `/api/v1/estados/{UF}.json` and `/api/v1/calendario/{ibge}.ics` (calendar) under `https://phsa7.github.io/feriados-municipais-br`.

Each holiday looks like this:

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

Fixed holidays use `data` (`MM-DD`); movable ones use `pascoa` (days relative to Easter Sunday); those tied to a weekday use `dia_da_semana` (e.g. second Monday of May = `{ "mes": 5, "dia": "segunda", "ordem": 2 }`, `ordem` 1 to 4 or -1 for the last one). `verificacao` says how direct the source is: `texto_da_lei` (the law's text), `documento_oficial` (e.g. a court calendar that cites the law) or `secundaria` (secondary). Full schema: [schema/municipio.schema.json](schema/municipio.schema.json).

## Scope

- Municipal holidays defined by law are included, including Good Friday when the municipal law declares it (Federal Law 9.093/1995).
- The libraries combine **national**, **state** and **municipal** holidays. State holidays are being added state by state.
- Optional days off (*pontos facultativos*) are not holidays and are off by default. The federal ones can be turned on as an option (see below).

## Contributing

Contributions are very welcome, especially adding your city. You can do it entirely from the browser: find your city in the [list of missing municipalities](https://phsa7.github.io/feriados-municipais-br/faltantes/), click *Adicionar no GitHub* (Add on GitHub), and the file opens prefilled with IBGE code, name and state. Fill in the holidays and the law, then open the pull request. Automatic validation checks schema, IBGE code, municipality name and the presence of a source on every PR.

The full guide is in Portuguese: [CONTRIBUTING.md](CONTRIBUTING.md). Issues and PRs in English are fine too.

## License

- Data (`data/`): public domain, [CC0 1.0](LICENSE-DADOS). Use it however you like, no attribution required (but it helps the project).
- Code and libraries: [MIT](LICENSE).
