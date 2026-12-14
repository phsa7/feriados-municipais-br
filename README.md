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

### Exemplos

Exemplos prontos em [examples/](examples): vencimento de prazo processual em dias úteis, API com Express e integração com Django (validador de formulário, filtro de template e endpoint JSON).

### Dados puros

- Um arquivo por estado em `data/estados/UF.json` e um por município em [`data/municipios/UF/CODIGO_IBGE.json`](data/municipios).
- Tudo junto em um JSON: `feriados.json`, publicado no GitHub Pages e dentro do pacote npm (servido por CDNs como jsDelivr).
- API estática: `/api/v1/municipios.json` (índice), `/api/v1/municipios/{ibge}.json` e `/api/v1/estados/{UF}.json`.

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
- Pontos facultativos não entram.

## Contribuir

Toda ajuda conta, principalmente adicionar a sua cidade. Leia o [guia de contribuição](CONTRIBUTING.md). A validação automática confere schema, código IBGE, nome do município e presença de fonte em cada pull request.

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
