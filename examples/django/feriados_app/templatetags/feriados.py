from django import template
from django.conf import settings
from feriados_municipais_br import MunicipioSemDados, somar_dias_uteis

register = template.Library()


@register.filter
def mais_dias_uteis(data, n):
    """{{ pedido.criado_em|mais_dias_uteis:5 }} -> previsão de entrega em 5 dias úteis."""
    try:
        return somar_dias_uteis(data, int(n), settings.FERIADOS_IBGE)
    except MunicipioSemDados:
        return ""
