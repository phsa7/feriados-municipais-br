# Publicação (para mantenedores)

Tudo roda no GitHub Actions. Nenhum token fica no repositório depois da configuração inicial.

## Lançar uma versão

1. Atualize `version` em `packages/js/package.json` e `packages/python/pyproject.toml` (as duas iguais).
2. Crie um release no GitHub com a tag `vX.Y.Z`, **ou** dispare o workflow **Publicar** manualmente em *Actions* (ele cria o release sozinho).
3. O workflow **Publicar** confere as versões, valida os dados, roda os testes e publica no npm e no PyPI.

## Configuração única (dono do repositório)

### PyPI (dá para fazer tudo pelo navegador)

1. Crie uma conta em pypi.org e ative o 2FA.
2. Em *Your account > Publishing > Add a new pending publisher*, preencha:
   - PyPI project name: `feriados-municipais-brasil` (o nome `feriados-municipais-br` no PyPI pertence a outra pessoa; o import continua `feriados_municipais_br`)
   - Owner: `phsa7` · Repository: `feriados-municipais-br`
   - Workflow name: `publicar.yml` · Environment name: `pypi`
3. Pronto. O primeiro release cria o projeto no PyPI.

### npm

O pacote `feriados-municipais-br` já existe no npm (a primeira publicação, v0.1.0, usou um token temporário). Agora o workflow publica só por trusted publishing (OIDC), sem token:

1. Em npmjs.com, no pacote `feriados-municipais-br` > *Settings > Trusted Publisher*, escolha **GitHub Actions** e preencha:
   - Organization or user: `phsa7` · Repository: `feriados-municipais-br`
   - Workflow filename: `publicar.yml` · Environment name: `npm`
2. Faça um release em até 2 dias. Uma configuração nova que não publica nada em 2 dias expira e precisa ser apagada e recriada.
3. Depois que o release publicar, em *Settings > Publishing access*, marque **Require two-factor authentication and disallow tokens**. O trusted publishing continua funcionando.
4. No GitHub, apague o secret `NPM_TOKEN` (*Settings > Secrets and variables > Actions*) e, no npm, revogue o token da primeira publicação, se ainda não venceu.

### GitHub Pages (API estática)

Quando o repositório for público: *Settings > Pages > Source: GitHub Actions*. O workflow **API estática** publica a cada mudança em `data/`.
