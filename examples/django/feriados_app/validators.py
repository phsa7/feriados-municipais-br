from django.conf import settings
from django.core.exceptions import ValidationError
from feriados_municipais_br import MunicipioSemDados, eh_dia_util, feriados


def validar_dia_util(valor, ibge=None):
    """Recusa sábados, domingos e feriados (nacionais, estaduais e municipais) do município.

    Use direto em um campo de formulário ou modelo:
        data = forms.DateField(validators=[validar_dia_util])
    """
    ibge = ibge or settings.FERIADOS_IBGE
    try:
        if eh_dia_util(valor, ibge):
            return
        nomes = [f.nome for f in feriados(ibge, valor.year) if f.data == valor]
    except MunicipioSemDados:
        # Sem dados do município: não bloqueia o usuário, só deixa de checar feriados.
        if valor.weekday() < 5:
            return
        nomes = []
    motivo = f"é feriado ({nomes[0]})" if nomes else "cai no fim de semana"
    raise ValidationError(
        "%(data)s não é dia útil: %(motivo)s.",
        code="dia_nao_util",
        params={"data": valor.strftime("%d/%m/%Y"), "motivo": motivo},
    )
