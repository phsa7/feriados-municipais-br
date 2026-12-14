<!--
Obrigado pela contribuição! Preencha o que se aplica e apague o resto.
Guia: https://github.com/phsa7/feriados-municipais-br/blob/main/CONTRIBUTING.md
-->

## O que muda

<!-- Ex.: adiciona Campinas (SP), IBGE 3509502 / troca a fonte da Sexta-feira Santa de Curitiba pelo texto da lei / corrige teste do pacote Python -->

Closes #<!-- número da issue; use "Refs #" se resolve só parte dela -->

## Fontes (PRs de dados)

<!-- Um link por lei, de preferência em site oficial (Câmara, Prefeitura, Diário Oficial, Assembleia, leismunicipais.com.br). -->

-

## Checklist dos dados

- [ ] Abri cada `fonte.url` e conferi que a lei declara a data como **feriado** (não ponto facultativo) nessa cidade ou estado
- [ ] Usei `verificacao` correta: `texto_da_lei` (o link é o texto da lei), `documento_oficial` (órgão público que cita a lei) ou `secundaria`
- [ ] `consultado_em` tem a data em que conferi os links
- [ ] Se removi um feriado ou mudei uma data, citei a lei que revogou ou alterou

## Checklist de código (PRs que mexem fora de `data/`)

- [ ] Rodei os testes (`node scripts/validar.mjs`, `cd packages/js && npm test`, `pytest packages/python/tests`)
- [ ] Se mudei uma regra numa biblioteca, mudei também na outra
