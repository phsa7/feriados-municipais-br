# Exemplos

Exemplos prontos para copiar e adaptar. Todos usam os pacotes publicados (`feriados-municipais-br` no npm e `feriados-municipais-brasil` no PyPI).

| Exemplo | O que mostra |
|---|---|
| [prazo-dias-uteis](prazo-dias-uteis) | Vencimento de prazo processual em dias úteis (CPC, arts. 219, 220 e 224), em JavaScript e Python |
| [node-express](node-express) | API HTTP com Express: feriados do ano, dia útil, contagem e soma de dias úteis |
| [django](django) | Validador de formulário que recusa feriados, filtro de template de previsão de entrega e endpoint JSON |

## Prazo em dias úteis

```bash
cd prazo-dias-uteis
npm install feriados-municipais-br
node prazo.mjs 2026-12-11 15 3550308
# Intimação em 2026-12-11, prazo de 15 dias úteis em São Paulo/SP: vence em 2027-02-04
```

```bash
pip install feriados-municipais-brasil
python prazo.py 2026-12-11 15 3550308
```

Exclui o dia da intimação, inclui o do vencimento, pula fins de semana, feriados nacionais, estaduais e municipais e o recesso forense de 20/12 a 20/01. Não cobre suspensões por portaria de tribunal: confira sempre o calendário oficial do seu tribunal.

## Node + Express

```bash
cd node-express
npm install
npm start
curl localhost:3000/feriados/3550308/2026
curl localhost:3000/dia-util/3550308/2026-06-04          # {"data":"2026-06-04","diaUtil":false}
curl "localhost:3000/dias-uteis/3550308?inicio=2026-01-01&fim=2026-01-31"
curl "localhost:3000/somar-dias-uteis/3550308?data=2026-06-03&n=1"
```

Município sem dados responde `404` com o link para contribuir, em vez de fingir que não há feriado.

## Django

```bash
cd django
pip install -r requirements.txt
python manage.py test        # 6 testes
python manage.py runserver   # http://localhost:8000
```

- `feriados_app/validators.py`: `validar_dia_util`, para usar em qualquer `DateField` (`validators=[validar_dia_util]`). A mensagem diz qual feriado é ("04/06/2026 não é dia útil: é feriado (Corpus Christi).").
- `feriados_app/templatetags/feriados.py`: filtro `{{ data|mais_dias_uteis:5 }}`.
- `feriados_app/views.py`: endpoint `/api/feriados/<ibge>/<ano>/`.
- O município padrão fica em `settings.FERIADOS_IBGE`.

## A sua cidade não aparece?

As funções lançam erro (`RangeError` no JS, `MunicipioSemDados` no Python) quando o município ainda não tem dados. Os exemplos tratam esse caso. Adicionar a sua cidade leva poucos minutos pelo navegador: veja a [lista de municípios que faltam](https://phsa7.github.io/feriados-municipais-br/faltantes/).

Tem outro exemplo útil (Flask, FastAPI, Next.js, planilha)? Abra um PR.
