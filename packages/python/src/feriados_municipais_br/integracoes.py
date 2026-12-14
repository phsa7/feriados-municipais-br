"""Integração com a biblioteca `holidays` (https://github.com/vacanza/holidays).

Instale com ``pip install "feriados-municipais-brasil[holidays]"`` e use::

    from feriados_municipais_br.integracoes import holidays_municipio

    sp = holidays_municipio(3550308)       # holidays Brazil(subdiv="SP") + feriados da cidade
    date(2026, 1, 25) in sp                # True (Aniversário de São Paulo)
    sp.get("2026-01-25")                   # 'Aniversário da Cidade de São Paulo'

O objeto devolvido é um ``Brazil`` do ``holidays`` (serve para pandas,
``numpy.busday_offset`` e tudo que aceita um objeto do ``holidays``); só ganha,
ano a ano e sob demanda, os feriados estaduais e municipais desta base.
"""

from __future__ import annotations

from typing import Any, Union

from . import _BASE, MunicipioSemDados, feriados_estaduais, feriados_municipais, municipio

try:
    from holidays.countries import Brazil as _Brazil
except ImportError:  # pragma: no cover - depende do ambiente
    _Brazil = None

__all__ = ["HolidaysMunicipio", "holidays_municipio"]


if _Brazil is not None:

    class HolidaysMunicipio(_Brazil):
        """``holidays`` Brazil com os feriados estaduais e municipais de um município.

        ``HolidaysMunicipio(3550308, years=2026)`` aceita os mesmos argumentos de
        ``holidays.Brazil``; a UF (``subdiv``) vem do código IBGE.
        """

        def __init__(self, ibge: Union[int, str], **kwargs: Any) -> None:
            m = municipio(ibge)
            if m is None:
                raise MunicipioSemDados(
                    f"Ainda não temos dados do município {ibge}. "
                    "Contribua: https://github.com/phsa7/feriados-municipais-br"
                )
            self.ibge = int(m["ibge"])
            self.municipio = m["municipio"]
            kwargs.setdefault("subdiv", m["uf"])
            super().__init__(**kwargs)

        def _populate(self, year: int) -> None:
            super()._populate(year)
            uf = municipio(self.ibge)["uf"]
            extras = feriados_estaduais(uf, year) if uf in _BASE.get("estados", {}) else []
            extras += feriados_municipais(self.ibge, year)
            for f in extras:
                # Não sobrescreve nem duplica o que o holidays já tem nesse dia.
                if not dict.__contains__(self, f.data):
                    dict.__setitem__(self, f.data, f.nome)

else:  # pragma: no cover

    class HolidaysMunicipio:  # type: ignore[no-redef]
        def __init__(self, *args: Any, **kwargs: Any) -> None:
            raise ImportError(
                'Esta integração precisa da biblioteca holidays: pip install "feriados-municipais-brasil[holidays]"'
            )


def holidays_municipio(ibge: Union[int, str], **kwargs: Any) -> "HolidaysMunicipio":
    """Atalho para ``HolidaysMunicipio(ibge, **kwargs)``."""
    return HolidaysMunicipio(ibge, **kwargs)
