from django import forms

from .validators import validar_dia_util


class AgendamentoForm(forms.Form):
    nome = forms.CharField(max_length=100)
    data = forms.DateField(
        validators=[validar_dia_util],
        widget=forms.DateInput(attrs={"type": "date"}),
        help_text="Só dias úteis.",
    )
