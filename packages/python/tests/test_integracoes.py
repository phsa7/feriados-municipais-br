import copy
import pickle
from datetime import date

import pytest

holidays = pytest.importorskip("holidays")

from feriados_municipais_br import MunicipioSemDados, feriados  # noqa: E402
from feriados_municipais_br.integracoes import HolidaysMunicipio, holidays_municipio  # noqa: E402

SAO_PAULO = 3550308


def test_inclui_feriados_municipais_e_estaduais():
    sp = holidays_municipio(SAO_PAULO)
    assert isinstance(sp, holidays.HolidayBase)
    assert sp.subdiv == "SP"
    assert sp.get("2026-01-25") == "Aniversário da Cidade de São Paulo"
    assert date(2026, 6, 4) in sp  # Corpus Christi (lei municipal)
    assert date(2026, 7, 9) in sp  # Revolução Constitucionalista (estadual)
    assert date(2026, 1, 26) not in sp


def test_cobre_todas_as_datas_da_base():
    sp = holidays_municipio(SAO_PAULO, years=2026)
    for f in feriados(SAO_PAULO, 2026):
        assert f.data in sp, f


def test_nao_duplica_nomes_em_dia_ja_existente():
    sp = holidays_municipio(SAO_PAULO, years=2026)
    assert ";" not in sp.get("2026-11-02")


def test_expande_anos_sob_demanda():
    sp = holidays_municipio(SAO_PAULO, years=2026)
    assert date(2030, 1, 25) in sp


def test_copia_e_pickle():
    sp = HolidaysMunicipio(SAO_PAULO, years=2026)
    assert len(copy.copy(sp)) == len(sp)
    outro = pickle.loads(pickle.dumps(sp))
    assert outro.ibge == SAO_PAULO
    assert date(2027, 1, 25) in outro


def test_municipio_sem_dados():
    with pytest.raises(MunicipioSemDados):
        holidays_municipio(1)
