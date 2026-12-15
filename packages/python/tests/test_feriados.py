from datetime import date, datetime, timedelta

import pytest

from feriados_municipais_br import (
    MunicipioSemDados,
    dia_da_semana_no_mes,
    dias_uteis,
    estados_disponiveis,
    feriados_estaduais,
    eh_dia_util,
    eh_feriado,
    feriados,
    feriados_municipais,
    feriados_nacionais,
    municipio,
    municipios_disponiveis,
    pascoa,
    somar_dias_uteis,
    listar_dias_uteis,
    proximo_dia_util,
    dia_util_anterior,
    enesimo_dia_util,
)

SAO_PAULO = 3550308


def test_pascoa():
    assert pascoa(2024) == date(2024, 3, 31)
    assert pascoa(2025) == date(2025, 4, 20)
    assert pascoa(2026) == date(2026, 4, 5)
    assert pascoa(2027) == date(2027, 3, 28)


def test_nacionais_respeitam_ano_de_inicio():
    assert date(2023, 11, 20) not in {f.data for f in feriados_nacionais(2023)}
    assert date(2024, 11, 20) in {f.data for f in feriados_nacionais(2024)}


def test_municipais_sao_paulo_2026():
    datas = [f.data.isoformat() for f in feriados_municipais(SAO_PAULO, 2026)]
    assert datas == ["2026-01-25", "2026-04-03", "2026-06-04", "2026-11-02", "2026-11-20"]
    assert all(f.fonte["url"].startswith("https://") for f in feriados_municipais(SAO_PAULO, 2026))


def test_feriados_sem_datas_repetidas():
    lista = feriados(SAO_PAULO, 2026)
    datas = [f.data for f in lista]
    assert len(set(datas)) == len(datas)
    assert next(f for f in lista if f.data == date(2026, 11, 20)).esfera == "nacional"


def test_dia_util():
    assert eh_feriado("2026-06-04", SAO_PAULO)
    assert not eh_dia_util("2026-06-04", SAO_PAULO)
    assert eh_dia_util(date(2026, 6, 5), SAO_PAULO)
    assert not eh_dia_util("2026-06-06", SAO_PAULO)
    assert dias_uteis("2026-01-01", "2026-01-31", SAO_PAULO) == 21
    assert somar_dias_uteis("2026-06-03", 1, SAO_PAULO) == date(2026, 6, 5)
    assert somar_dias_uteis("2026-06-05", -1, SAO_PAULO) == date(2026, 6, 3)


def test_municipio_sem_dados():
    assert municipio(1) is None
    with pytest.raises(MunicipioSemDados):
        feriados(1, 2026)
    assert len(municipios_disponiveis()) >= 1


def test_estaduais():
    assert "SP" in estados_disponiveis()
    assert [f.data for f in feriados_estaduais("SP", 2026)] == [date(2026, 7, 9)]
    f = next(x for x in feriados(SAO_PAULO, 2026) if x.data == date(2026, 7, 9))
    assert f.esfera == "estadual"
    assert not eh_dia_util("2026-07-09", SAO_PAULO)
    assert len(feriados(1302603, 2026)) > 0
    with pytest.raises(MunicipioSemDados):
        feriados_estaduais("MT", 2026)


def test_brasilia_usa_feriados_do_df():
    brasilia = 5300108
    assert municipio(brasilia)["uf"] == "DF"
    assert any(m["ibge"] == brasilia for m in municipios_disponiveis())
    assert {f.data for f in feriados(brasilia, 2026)} >= {date(2026, 11, 30), date(2026, 6, 4), date(2026, 4, 3)}
    assert not eh_dia_util("2026-11-30", brasilia)
    assert not eh_dia_util("2026-06-04", brasilia)


def test_dia_da_semana_no_mes():
    assert dia_da_semana_no_mes(2026, 5, "segunda", 2) == date(2026, 5, 11)
    assert dia_da_semana_no_mes(2027, 5, "segunda", 2) == date(2027, 5, 10)
    assert dia_da_semana_no_mes(2026, 1, "domingo", 1) == date(2026, 1, 4)
    assert dia_da_semana_no_mes(2026, 5, "segunda", -1) == date(2026, 5, 25)
    assert dia_da_semana_no_mes(2026, 12, "quinta", -1) == date(2026, 12, 31)
    assert dia_da_semana_no_mes(2028, 2, "sexta", -1) == date(2028, 2, 25)
    with pytest.raises(ValueError):
        dia_da_semana_no_mes(2026, 5, "feriado", 1)
    with pytest.raises(ValueError):
        dia_da_semana_no_mes(2026, 5, "segunda", 5)
    nomes = ["segunda", "terca", "quarta", "quinta", "sexta", "sabado", "domingo"]
    for ano in range(2020, 2036):
        for mes in range(1, 13):
            d = date(ano, mes, 1)
            por_dia = {n: [] for n in nomes}
            while d.month == mes:
                por_dia[nomes[d.weekday()]].append(d)
                d += timedelta(days=1)
            for nome, datas in por_dia.items():
                for ordem in (1, 2, 3, 4):
                    assert dia_da_semana_no_mes(ano, mes, nome, ordem) == datas[ordem - 1]
                assert dia_da_semana_no_mes(ano, mes, nome, -1) == datas[-1]


def test_listar_proximo_e_anterior():
    # 04/06/2026 é Corpus Christi em São Paulo; 06 e 07 são fim de semana
    assert listar_dias_uteis("2026-06-03", "2026-06-08", SAO_PAULO) == [
        date(2026, 6, 3), date(2026, 6, 5), date(2026, 6, 8)
    ]
    assert listar_dias_uteis("2026-06-08", "2026-06-03", SAO_PAULO) == []
    assert proximo_dia_util("2026-06-03", SAO_PAULO) == date(2026, 6, 3)
    assert proximo_dia_util("2026-06-04", SAO_PAULO) == date(2026, 6, 5)
    assert proximo_dia_util("2026-06-06", SAO_PAULO) == date(2026, 6, 8)
    assert dia_util_anterior("2026-06-07", SAO_PAULO) == date(2026, 6, 5)
    assert dia_util_anterior(date(2026, 6, 4), SAO_PAULO) == date(2026, 6, 3)
    assert proximo_dia_util(date(2026, 12, 25), SAO_PAULO) == date(2026, 12, 28)


def test_enesimo_dia_util():
    # maio/2026: 01 (sexta) é feriado, 02 é sábado
    assert enesimo_dia_util(2026, 5, 1, SAO_PAULO) == date(2026, 5, 4)
    assert enesimo_dia_util(2026, 5, 5, SAO_PAULO) == date(2026, 5, 8)
    assert enesimo_dia_util(2026, 12, -1, SAO_PAULO) == date(2026, 12, 31)
    with pytest.raises(ValueError, match="tem só 20 dias úteis"):
        enesimo_dia_util(2026, 5, 30, SAO_PAULO)
    with pytest.raises(ValueError):
        enesimo_dia_util(2026, 5, 0, SAO_PAULO)
    with pytest.raises(ValueError):
        enesimo_dia_util(2026, 13, 1, SAO_PAULO)
    with pytest.raises(ValueError):
        enesimo_dia_util(2026, 5, True, SAO_PAULO)
    with pytest.raises(ValueError):
        enesimo_dia_util(2026, 5, 1.5, SAO_PAULO)


def test_datetime_e_n_fracionario():
    # datetime vira date: 04/06/2026 às 10h continua sendo Corpus Christi
    assert not eh_dia_util(datetime(2026, 6, 4, 10), SAO_PAULO)
    assert proximo_dia_util(datetime(2026, 6, 4), SAO_PAULO) == date(2026, 6, 5)
    assert type(proximo_dia_util(datetime(2026, 6, 3), SAO_PAULO)) is date
    with pytest.raises(TypeError):
        somar_dias_uteis("2026-06-01", 2.5, SAO_PAULO)


def test_sabado_util():
    # quinto dia útil do salário: o sábado conta (CLT, art. 459)
    assert eh_dia_util("2026-06-06", SAO_PAULO, sabado_util=True)
    assert not eh_dia_util("2026-06-07", SAO_PAULO, sabado_util=True)
    assert enesimo_dia_util(2026, 5, 5, SAO_PAULO, sabado_util=True) == date(2026, 5, 7)
    assert dias_uteis("2026-01-01", "2026-01-31", SAO_PAULO, sabado_util=True) == 26
    assert somar_dias_uteis("2026-06-05", 1, SAO_PAULO, sabado_util=True) == date(2026, 6, 6)
    assert proximo_dia_util("2026-06-06", SAO_PAULO, sabado_util=True) == date(2026, 6, 6)
