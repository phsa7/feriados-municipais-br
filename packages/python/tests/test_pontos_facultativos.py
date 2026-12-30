from datetime import date

import pytest

from feriados_municipais_br import (
    PontosFacultativosSemDados,
    anos_com_pontos_facultativos,
    dias_uteis,
    eh_dia_util,
    feriados,
    pontos_facultativos,
    somar_dias_uteis,
)

SAO_PAULO = 3550308


def test_anos_cadastrados():
    anos = anos_com_pontos_facultativos()
    assert {2024, 2025, 2026, 2027} <= set(anos)
    assert anos == sorted(anos)


def test_pontos_facultativos_2026():
    lista = pontos_facultativos(2026)
    assert [p.data.isoformat() for p in lista] == [
        "2026-02-16", "2026-02-17", "2026-02-18", "2026-04-20", "2026-06-04",
        "2026-06-05", "2026-10-30", "2026-12-24", "2026-12-31",
    ]
    cinzas = next(p for p in lista if p.data == date(2026, 2, 18))
    assert cinzas.periodo == {"ate": "14:00"}
    assert cinzas.esfera == "federal" and cinzas.tipo == "ponto_facultativo"
    assert "11.460" in cinzas.fonte["norma"]
    assert next(p for p in lista if p.data == date(2026, 2, 16)).periodo is None
    assert "8.821" in next(p for p in lista if p.data == date(2026, 10, 30)).fonte["norma"]


def test_pontos_facultativos_2027():
    lista = pontos_facultativos(2027)
    # 4/1 e 5/1 (posse presidencial) valem só no DF e ficam de fora.
    assert [p.data.isoformat() for p in lista] == [
        "2027-02-08", "2027-02-09", "2027-02-10", "2027-05-27",
        "2027-05-28", "2027-11-01", "2027-12-24", "2027-12-31",
    ]
    assert next(p for p in lista if p.data == date(2027, 2, 10)).periodo == {"ate": "14:00"}
    assert next(p for p in lista if p.data == date(2027, 12, 31)).periodo == {"apos": "13:00"}
    assert "10.334" in lista[0].fonte["norma"]


def test_ano_sem_dados():
    with pytest.raises(PontosFacultativosSemDados):
        pontos_facultativos(1999)


def test_padrao_nao_muda():
    assert eh_dia_util("2026-02-16", SAO_PAULO)
    assert date(2026, 2, 16) not in {f.data for f in feriados(SAO_PAULO, 2026)}


def test_opcao_nas_funcoes_de_dia_util():
    assert not eh_dia_util("2026-02-16", SAO_PAULO, pontos_facultativos=True)
    assert not eh_dia_util("2026-02-18", SAO_PAULO, pontos_facultativos=True)
    assert eh_dia_util("2026-02-18", SAO_PAULO, pontos_facultativos="integral")
    assert not eh_dia_util("2026-02-16", SAO_PAULO, pontos_facultativos="integral")
    assert dias_uteis("2026-02-01", "2026-02-28", SAO_PAULO) == 20
    assert dias_uteis("2026-02-01", "2026-02-28", SAO_PAULO, pontos_facultativos=True) == 17
    assert somar_dias_uteis("2026-02-13", 1, SAO_PAULO, pontos_facultativos=True) == date(2026, 2, 19)
    assert somar_dias_uteis("2026-02-13", 1, SAO_PAULO, pontos_facultativos="integral") == date(2026, 2, 18)
    assert eh_dia_util("2026-02-14", SAO_PAULO, sabado_util=True, pontos_facultativos=True)


def test_opcao_invalida_ou_ano_sem_dados():
    with pytest.raises(ValueError):
        eh_dia_util("2026-02-16", SAO_PAULO, pontos_facultativos="sim")
    with pytest.raises(ValueError):
        eh_dia_util("2026-02-14", SAO_PAULO, pontos_facultativos="sim")
    with pytest.raises(PontosFacultativosSemDados):
        eh_dia_util("1999-02-16", SAO_PAULO, pontos_facultativos=True)
