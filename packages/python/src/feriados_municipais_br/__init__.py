"""Feriados municipais do Brasil por código IBGE, com a lei de cada feriado como fonte."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta
from functools import lru_cache
from importlib.resources import files
from typing import Any, Dict, List, Literal, Optional, Union

__all__ = [
    "Feriado",
    "MunicipioSemDados",
    "pascoa",
    "dia_da_semana_no_mes",
    "municipio",
    "municipios_disponiveis",
    "feriados_nacionais",
    "feriados_estaduais",
    "estados_disponiveis",
    "feriados_municipais",
    "feriados",
    "eh_feriado",
    "eh_dia_util",
    "dias_uteis",
    "somar_dias_uteis",
    "listar_dias_uteis",
    "proximo_dia_util",
    "dia_util_anterior",
    "enesimo_dia_util",
    "PontoFacultativo",
    "PontosFacultativosSemDados",
    "pontos_facultativos",
    "anos_com_pontos_facultativos",
    "VERSAO_DADOS",
]

_BASE: Dict[str, Any] = json.loads(
    files("feriados_municipais_br").joinpath("data/feriados.json").read_text(encoding="utf-8")
)
VERSAO_DADOS: str = _BASE["versao_dados"]

# Lei nº 662/1949 (redação da Lei nº 10.607/2002), Lei nº 6.802/1980 e Lei nº 14.759/2023.
_NACIONAIS = [
    ((1, 1), "Confraternização Universal", "Lei nº 662/1949", None),
    ((4, 21), "Tiradentes", "Lei nº 662/1949", None),
    ((5, 1), "Dia do Trabalho", "Lei nº 662/1949", None),
    ((9, 7), "Independência do Brasil", "Lei nº 662/1949", None),
    ((10, 12), "Nossa Senhora Aparecida", "Lei nº 6.802/1980", 1980),
    ((11, 2), "Finados", "Lei nº 662/1949", None),
    ((11, 15), "Proclamação da República", "Lei nº 662/1949", None),
    ((11, 20), "Dia Nacional de Zumbi e da Consciência Negra", "Lei nº 14.759/2023", 2024),
    ((12, 25), "Natal", "Lei nº 662/1949", None),
]

Data = Union[date, str]


class MunicipioSemDados(LookupError):
    """O município ainda não tem dados na base."""


@dataclass(frozen=True)
class Feriado:
    data: date
    nome: str
    esfera: str  # "nacional", "estadual" ou "municipal"
    fonte: Dict[str, str] = field(default_factory=dict, compare=False, hash=False)


def _data(valor: Data) -> date:
    if isinstance(valor, datetime):
        return valor.date()
    if isinstance(valor, date):
        return valor
    return date.fromisoformat(valor)


def pascoa(ano: int) -> date:
    """Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher)."""
    a, b, c = ano % 19, ano // 100, ano % 100
    d, e = b // 4, b % 4
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    mes = (h + l - 7 * m + 114) // 31
    dia = (h + l - 7 * m + 114) % 31 + 1
    return date(ano, mes, dia)


_DIAS_DA_SEMANA = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"]


def dia_da_semana_no_mes(ano: int, mes: int, dia: str, ordem: int) -> date:
    """N-ésima ocorrência de um dia da semana no mês (ordem 1 a 4, ou -1 para a última).

    Ex.: dia_da_semana_no_mes(2026, 5, "segunda", 2) == date(2026, 5, 11).
    """
    if dia not in _DIAS_DA_SEMANA:
        raise ValueError(f"Dia da semana inválido: {dia}")
    alvo = _DIAS_DA_SEMANA.index(dia)
    if ordem == -1:
        proximo = date(ano + (mes == 12), mes % 12 + 1, 1)
        ultimo = proximo - timedelta(days=1)
        return ultimo - timedelta(days=(ultimo.weekday() - alvo) % 7)
    if ordem not in (1, 2, 3, 4):
        raise ValueError(f"Ordem inválida: {ordem} (use 1 a 4 ou -1)")
    primeiro = date(ano, mes, 1)
    return primeiro + timedelta(days=(alvo - primeiro.weekday()) % 7 + 7 * (ordem - 1))


def _vale(desde: Optional[int], ate: Optional[int], ano: int) -> bool:
    return (desde is None or ano >= desde) and (ate is None or ano <= ate)


# Brasília é o único município do DF e não tem feriados municipais próprios:
# os feriados dela são os distritais, que ficam em data/estados/DF.json.
_BRASILIA = {"ibge": 5300108, "municipio": "Brasília", "uf": "DF", "feriados": []}


def municipio(ibge: Union[int, str]) -> Optional[Dict[str, Any]]:
    """Dados do município (nome, UF e feriados cadastrados) ou None se ainda não houver dados."""
    m = _BASE["municipios"].get(str(int(ibge)))
    if m is None and int(ibge) == _BRASILIA["ibge"] and "DF" in _BASE.get("estados", {}):
        return _BRASILIA
    return m


def municipios_disponiveis() -> List[Dict[str, Any]]:
    """Municípios com dados: [{"ibge", "municipio", "uf"}]."""
    lista = list(_BASE["municipios"].values())
    if str(_BRASILIA["ibge"]) not in _BASE["municipios"] and municipio(_BRASILIA["ibge"]):
        lista.append(_BRASILIA)
    return [{"ibge": m["ibge"], "municipio": m["municipio"], "uf": m["uf"]} for m in lista]


def feriados_nacionais(ano: int) -> List[Feriado]:
    return [
        Feriado(date(ano, mes, dia), nome, "nacional", {"norma": norma})
        for (mes, dia), nome, norma, desde in _NACIONAIS
        if _vale(desde, None, ano)
    ]


def _expandir(lista: List[Dict[str, Any]], ano: int, esfera: str) -> List[Feriado]:
    p = pascoa(ano)
    saida = []
    for f in lista:
        if not _vale(f.get("desde"), f.get("ate"), ano):
            continue
        if "data" in f:
            mes, dia = (int(x) for x in f["data"].split("-"))
            d = date(ano, mes, dia)
        elif "pascoa" in f:
            d = p + timedelta(days=f["pascoa"])
        else:
            r = f["dia_da_semana"]
            d = dia_da_semana_no_mes(ano, r["mes"], r["dia"], r["ordem"])
        saida.append(Feriado(d, f["nome"], esfera, f["fonte"]))
    return sorted(saida, key=lambda x: x.data)


def estados_disponiveis() -> List[str]:
    """UFs que já têm feriados estaduais cadastrados."""
    return sorted(_BASE.get("estados", {}).keys())


def feriados_estaduais(uf: str, ano: int) -> List[Feriado]:
    """Feriados estaduais do ano. Lança MunicipioSemDados se a UF ainda não tiver dados."""
    e = _BASE.get("estados", {}).get(str(uf).upper())
    if e is None:
        raise MunicipioSemDados(
            f"Ainda não temos os feriados estaduais de {uf}. "
            "Contribua: https://github.com/phsa7/feriados-municipais-br"
        )
    return _expandir(e["feriados"], ano, "estadual")


def feriados_municipais(ibge: Union[int, str], ano: int) -> List[Feriado]:
    """Feriados municipais do ano. Lança MunicipioSemDados se o município ainda não tiver dados."""
    m = municipio(ibge)
    if m is None:
        raise MunicipioSemDados(
            f"Ainda não temos dados do município {ibge}. "
            "Contribua: https://github.com/phsa7/feriados-municipais-br"
        )
    return _expandir(m["feriados"], ano, "municipal")


def feriados(ibge: Union[int, str], ano: int) -> List[Feriado]:
    """Feriados nacionais, estaduais e municipais do ano, em ordem de data.

    Se dois caem no mesmo dia, fica o de esfera mais ampla (nacional > estadual > municipal).
    Os estaduais só entram se a UF do município já tiver dados (veja estados_disponiveis()).
    """
    mun = feriados_municipais(ibge, ano)
    uf = municipio(ibge)["uf"]
    est = feriados_estaduais(uf, ano) if uf in _BASE.get("estados", {}) else []
    vistos = set()
    lista = []
    for f in feriados_nacionais(ano) + est + mun:
        if f.data in vistos:
            continue
        vistos.add(f.data)
        lista.append(f)
    return sorted(lista, key=lambda x: x.data)


@lru_cache(maxsize=1024)
def _datas_feriado(ibge: int, ano: int) -> frozenset:
    return frozenset(f.data for f in feriados(ibge, ano))


def eh_feriado(data: Data, ibge: Union[int, str]) -> bool:
    d = _data(data)
    return d in _datas_feriado(int(ibge), d.year)


def _eh_inteiro(n: Any) -> bool:
    return isinstance(n, int) and not isinstance(n, bool)


# ---- Pontos facultativos (opcionais) ----
# Ponto facultativo não é feriado: o órgão decide se abre. As datas vêm de um ato publicado
# para cada ano (portaria federal), por isso só existem para os anos já cadastrados.


class PontosFacultativosSemDados(LookupError):
    """O ano ainda não tem pontos facultativos cadastrados."""


@dataclass(frozen=True)
class PontoFacultativo:
    data: date
    nome: str
    esfera: str  # "federal"
    # None = dia inteiro; {"ate": "14:00"} = até as 14h; {"apos": "13:00"} = a partir das 13h.
    periodo: Optional[Dict[str, str]] = field(default=None, compare=False, hash=False)
    fonte: Dict[str, str] = field(default_factory=dict, compare=False, hash=False)
    tipo: str = "ponto_facultativo"


def anos_com_pontos_facultativos() -> List[int]:
    """Anos com pontos facultativos federais cadastrados, em ordem crescente."""
    fed = _BASE.get("pontos_facultativos", {}).get("federal")
    return [a["ano"] for a in fed["anos"]] if fed else []


def pontos_facultativos(ano: int) -> List[PontoFacultativo]:
    """Pontos facultativos federais do ano (Carnaval, Quarta-feira de Cinzas, Corpus Christi,
    vésperas de Natal e Ano Novo etc.), em ordem de data.

    Lança PontosFacultativosSemDados se o ano ainda não tiver dados
    (veja anos_com_pontos_facultativos()).
    """
    fed = _BASE.get("pontos_facultativos", {}).get("federal") or {"anos": []}
    for a in fed["anos"]:
        if a["ano"] == int(ano):
            return [
                PontoFacultativo(
                    date.fromisoformat(p["data"]),
                    p["nome"],
                    "federal",
                    dict(p["periodo"]) if "periodo" in p else None,
                    p.get("fonte", a["fonte"]),
                )
                for p in a["pontos"]
            ]
    raise PontosFacultativosSemDados(
        f"Ainda não temos os pontos facultativos federais de {ano}: o governo publica a portaria "
        "de cada ano por volta de dezembro do ano anterior. "
        "Contribua: https://github.com/phsa7/feriados-municipais-br"
    )


OpcaoPontos = Union[bool, Literal["todos", "integral"]]


@lru_cache(maxsize=64)
def _datas_ponto_facultativo(ano: int, modo: str) -> frozenset:
    return frozenset(
        p.data for p in pontos_facultativos(ano) if modo == "todos" or p.periodo is None
    )


def _modo_pontos(valor: OpcaoPontos) -> Optional[str]:
    if valor is False or valor is None:
        return None
    if valor is True or valor == "todos":
        return "todos"
    if valor == "integral":
        return "integral"
    raise ValueError("pontos_facultativos deve ser True, False, 'todos' ou 'integral'")


def _conta_como_util(
    d: date, ibge: Union[int, str], sabado_util: bool = False, pontos_facultativos: OpcaoPontos = False
) -> bool:
    """Decide se um dia conta como útil.

    É o único lugar com essa regra: as funções de dia útil passam por aqui,
    e novas opções entram só neste ponto.
    pontos_facultativos: True ou "todos" = pontos facultativos federais não contam como dia útil;
    "integral" = só os de dia inteiro não contam (os de meio período, como a Quarta-feira de
    Cinzas, contam); False (padrão) = todos contam.
    """
    dia = d.weekday()
    if dia == 6 or (dia == 5 and not sabado_util):
        return False
    if eh_feriado(d, ibge):
        return False
    modo = _modo_pontos(pontos_facultativos)
    return not (modo and d in _datas_ponto_facultativo(d.year, modo))


def eh_dia_util(data: Data, ibge: Union[int, str], *, sabado_util: bool = False, pontos_facultativos: OpcaoPontos = False) -> bool:
    """True se a data é dia útil: de segunda a sexta (ou também sábado, com sabado_util=True)
    e não é feriado nacional, estadual ou municipal."""
    return _conta_como_util(_data(data), ibge, sabado_util, pontos_facultativos)


def listar_dias_uteis(
    inicio: Data, fim: Data, ibge: Union[int, str], *, sabado_util: bool = False, pontos_facultativos: OpcaoPontos = False
) -> List[date]:
    """Lista dos dias úteis entre inicio e fim, incluindo as duas pontas."""
    d, f = _data(inicio), _data(fim)
    lista = []
    while d <= f:
        if _conta_como_util(d, ibge, sabado_util, pontos_facultativos):
            lista.append(d)
        d += timedelta(days=1)
    return lista


def dias_uteis(inicio: Data, fim: Data, ibge: Union[int, str], *, sabado_util: bool = False, pontos_facultativos: OpcaoPontos = False) -> int:
    """Quantidade de dias úteis entre inicio e fim, incluindo as duas pontas."""
    return len(listar_dias_uteis(inicio, fim, ibge, sabado_util=sabado_util, pontos_facultativos=pontos_facultativos))


def somar_dias_uteis(data: Data, n: int, ibge: Union[int, str], *, sabado_util: bool = False, pontos_facultativos: OpcaoPontos = False) -> date:
    """Soma (ou subtrai, se negativo) n dias úteis a partir da data."""
    if not _eh_inteiro(n):
        raise TypeError("n deve ser um número inteiro")
    d = _data(data)
    passo = timedelta(days=-1 if n < 0 else 1)
    faltam = abs(n)
    while faltam > 0:
        d += passo
        if _conta_como_util(d, ibge, sabado_util, pontos_facultativos):
            faltam -= 1
    return d


def proximo_dia_util(data: Data, ibge: Union[int, str], *, sabado_util: bool = False, pontos_facultativos: OpcaoPontos = False) -> date:
    """A própria data, se for dia útil; senão, o próximo dia útil."""
    d = _data(data)
    while not _conta_como_util(d, ibge, sabado_util, pontos_facultativos):
        d += timedelta(days=1)
    return d


def dia_util_anterior(data: Data, ibge: Union[int, str], *, sabado_util: bool = False, pontos_facultativos: OpcaoPontos = False) -> date:
    """A própria data, se for dia útil; senão, o dia útil anterior."""
    d = _data(data)
    while not _conta_como_util(d, ibge, sabado_util, pontos_facultativos):
        d -= timedelta(days=1)
    return d


def enesimo_dia_util(
    ano: int, mes: int, n: int, ibge: Union[int, str], *, sabado_util: bool = False, pontos_facultativos: OpcaoPontos = False
) -> date:
    """O n-ésimo dia útil do mês (n = 1, 2, ...), ou contado do fim com n negativo (-1 = último).

    Ex.: quinto dia útil para pagar o salário (CLT, art. 459), em que o sábado conta como útil:
    enesimo_dia_util(2026, 2, 5, 3550308, sabado_util=True).
    Lança ValueError se o mês não tiver tantos dias úteis.
    """
    if not _eh_inteiro(n) or n == 0:
        raise ValueError("n deve ser um inteiro diferente de zero")
    if not _eh_inteiro(ano) or not 1 <= ano <= 9999:
        raise ValueError(f"Ano inválido: {ano}")
    if not _eh_inteiro(mes) or not 1 <= mes <= 12:
        raise ValueError(f"Mês inválido: {mes}")
    inicio = date(ano, mes, 1)
    fim = (date(ano + 1, 1, 1) if mes == 12 else date(ano, mes + 1, 1)) - timedelta(days=1)
    lista = listar_dias_uteis(inicio, fim, ibge, sabado_util=sabado_util, pontos_facultativos=pontos_facultativos)
    if abs(n) > len(lista):
        raise ValueError(f"{ano}-{mes:02d} tem só {len(lista)} dias úteis")
    return lista[n - 1] if n > 0 else lista[n]
