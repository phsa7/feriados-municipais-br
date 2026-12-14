// API HTTP de feriados e dias úteis com Express.
//
//   npm install
//   npm start
//
//   curl localhost:3000/feriados/3550308/2026
//   curl localhost:3000/dia-util/3550308/2026-06-04
//   curl "localhost:3000/dias-uteis/3550308?inicio=2026-01-01&fim=2026-01-31"
//   curl "localhost:3000/somar-dias-uteis/3550308?data=2026-06-03&n=1"

import express from 'express';
import {
  feriados,
  ehDiaUtil,
  diasUteis,
  somarDiasUteis,
  municipio,
  municipiosDisponiveis,
  versaoDados,
} from 'feriados-municipais-br';

const app = express();

// Município sem dados: 404 com link para contribuir, em vez de responder como se não houvesse feriado.
function exigirMunicipio(req, res, next) {
  const m = municipio(req.params.ibge);
  if (!m) {
    return res.status(404).json({
      erro: `Ainda não temos os feriados do município ${req.params.ibge}.`,
      contribua: 'https://phsa7.github.io/feriados-municipais-br/faltantes/',
    });
  }
  req.municipio = m;
  next();
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
function data(valor, res) {
  if (typeof valor !== 'string' || !ISO.test(valor)) {
    res.status(400).json({ erro: 'Use datas no formato AAAA-MM-DD.' });
    return null;
  }
  return valor;
}

app.get('/', (req, res) => {
  res.json({ versaoDados, municipios: municipiosDisponiveis().length });
});

app.get('/municipios', (req, res) => {
  res.json(municipiosDisponiveis());
});

app.get('/feriados/:ibge/:ano', exigirMunicipio, (req, res) => {
  const ano = Number(req.params.ano);
  if (!Number.isInteger(ano)) return res.status(400).json({ erro: 'Ano inválido.' });
  res.json({ ...req.municipio, feriados: feriados(req.params.ibge, ano) });
});

app.get('/dia-util/:ibge/:data', exigirMunicipio, (req, res) => {
  const d = data(req.params.data, res);
  if (!d) return;
  res.json({ data: d, diaUtil: ehDiaUtil(d, req.params.ibge) });
});

app.get('/dias-uteis/:ibge', exigirMunicipio, (req, res) => {
  const inicio = data(req.query.inicio, res);
  if (!inicio) return;
  const fim = data(req.query.fim, res);
  if (!fim) return;
  res.json({ inicio, fim, diasUteis: diasUteis(inicio, fim, req.params.ibge) });
});

app.get('/somar-dias-uteis/:ibge', exigirMunicipio, (req, res) => {
  const d = data(req.query.data, res);
  if (!d) return;
  const n = Number(req.query.n);
  if (!Number.isInteger(n) || Math.abs(n) > 3650) return res.status(400).json({ erro: 'n deve ser um inteiro entre -3650 e 3650.' });
  res.json({ data: d, n, resultado: somarDiasUteis(d, n, req.params.ibge) });
});

const porta = Number(process.env.PORT) || 3000;
app.listen(porta, () => console.log(`Ouvindo em http://localhost:${porta}`));
