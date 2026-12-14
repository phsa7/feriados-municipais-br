"""Prazo processual em dias úteis (CPC, arts. 219, 220 e 224), contado em um município.

    pip install feriados-municipais-brasil
    python prazo.py 2026-12-11 15 3550308

Regras aplicadas:
- só dias úteis contam (art. 219): fins de semana e feriados nacionais, estaduais e municipais ficam de fora;
- o dia do começo (intimação ou publicação) é excluído e o do vencimento é incluído (art. 224);
- se a intimação cai em dia que não conta, ela vale no primeiro dia que conta;
- de 20 de dezembro a 20 de janeiro os prazos ficam suspensos (art. 220, recesso forense).

Não cobre: suspensões por portaria do tribunal, indisponibilidade do sistema e pontos facultativos.
Confira sempre com o calendário oficial do seu tribunal.
"""

import sys
from datetime import date, timedelta

from feriados_municipais_br import eh_dia_util, municipio


def em_recesso(d: date) -> bool:
    """True entre 20/12 e 20/01 (art. 220 do CPC)."""
    return (d.month, d.day) >= (12, 20) or (d.month, d.day) <= (1, 20)


def conta_no_prazo(d: date, ibge: int) -> bool:
    return eh_dia_util(d, ibge) and not em_recesso(d)


def vencimento(intimacao: date, dias: int, ibge: int) -> date:
    """Data de vencimento de um prazo de `dias` dias úteis a partir da intimação."""
    d = intimacao
    # Intimação em dia que não conta: considera feita no próximo dia que conta.
    while not conta_no_prazo(d, ibge):
        d += timedelta(days=1)
    faltam = dias
    while faltam > 0:
        d += timedelta(days=1)
        if conta_no_prazo(d, ibge):
            faltam -= 1
    return d


if __name__ == "__main__":
    padrao = ["2026-12-11", "15", "3550308"]
    args = sys.argv[1:] + padrao[len(sys.argv) - 1 :]
    intimacao, dias, ibge = args[:3]
    m = municipio(ibge)
    if m is None:
        sys.exit(
            f"Ainda não temos os feriados do município {ibge}. Que tal adicionar? "
            "https://phsa7.github.io/feriados-municipais-br/faltantes/"
        )
    venc = vencimento(date.fromisoformat(intimacao), int(dias), int(ibge))
    print(f"Intimação em {intimacao}, prazo de {dias} dias úteis em {m['municipio']}/{m['uf']}: vence em {venc}")
