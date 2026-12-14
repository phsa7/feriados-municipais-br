from django.urls import path

from feriados_app import views

urlpatterns = [
    path("", views.agendar, name="agendar"),
    path("api/feriados/<int:ibge>/<int:ano>/", views.api_feriados, name="api_feriados"),
]
