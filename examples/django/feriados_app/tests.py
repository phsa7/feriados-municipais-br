from datetime import date

from django.core.exceptions import ValidationError
from django.template import Context, Template
from django.test import SimpleTestCase, override_settings

from .forms import AgendamentoForm
from .validators import validar_dia_util


@override_settings(FERIADOS_IBGE=3550308)  # São Paulo
class FeriadosTests(SimpleTestCase):
    def test_corpus_christi_nao_e_dia_util(self):
        with self.assertRaisesMessage(ValidationError, "Corpus Christi"):
            validar_dia_util(date(2026, 6, 4))

    def test_dia_util_passa(self):
        validar_dia_util(date(2026, 6, 5))

    def test_formulario_recusa_feriado_municipal(self):
        form = AgendamentoForm({"nome": "Ana", "data": "2026-01-25"})  # domingo e aniversário de SP
        self.assertFalse(form.is_valid())
        form = AgendamentoForm({"nome": "Ana", "data": "2026-01-26"})
        self.assertTrue(form.is_valid())

    def test_municipio_sem_dados_so_checa_fim_de_semana(self):
        validar_dia_util(date(2026, 6, 4), ibge=1)
        with self.assertRaises(ValidationError):
            validar_dia_util(date(2026, 6, 6), ibge=1)

    def test_filtro_mais_dias_uteis(self):
        html = Template('{% load feriados %}{{ d|mais_dias_uteis:1|date:"Y-m-d" }}').render(Context({"d": date(2026, 6, 3)}))
        self.assertEqual(html, "2026-06-05")

    def test_api(self):
        r = self.client.get("/api/feriados/3550308/2026/")
        self.assertEqual(r.status_code, 200)
        self.assertIn("2026-01-25", [f["data"] for f in r.json()["feriados"]])
        self.assertEqual(self.client.get("/api/feriados/1/2026/").status_code, 404)
