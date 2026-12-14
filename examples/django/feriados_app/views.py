from dataclasses import asdict
from datetime import date

from django.http import JsonResponse
from django.shortcuts import render
from feriados_municipais_br import MunicipioSemDados, feriados

from .forms import AgendamentoForm


def agendar(request):
    form = AgendamentoForm(request.POST or None)
    agendado = form.cleaned_data if request.method == "POST" and form.is_valid() else None
    return render(request, "feriados_app/agendar.html", {"form": form, "agendado": agendado, "hoje": date.today()})


def api_feriados(request, ibge, ano):
    try:
        lista = feriados(ibge, ano)
    except MunicipioSemDados as e:
        return JsonResponse({"erro": str(e)}, status=404)
    return JsonResponse({"ibge": ibge, "ano": ano, "feriados": [asdict(f) | {"data": f.data.isoformat()} for f in lista]})
