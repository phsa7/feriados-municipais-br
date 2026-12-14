// Calendários .ics por município (RFC 5545), para assinar no Google Agenda, Outlook ou Apple.
// Gera dist/api/v1/calendario/{ibge}.ics com os feriados nacionais, estaduais e municipais
// do ano anterior até dois anos à frente. Usa a biblioteca JS (packages/js) como fonte única.

const REPO = 'https://github.com/phsa7/feriados-municipais-br';
const ESFERA = { nacional: 'Feriado nacional', estadual: 'Feriado estadual', municipal: 'Feriado municipal' };

/** Escapa texto conforme RFC 5545 (3.3.11). */
export const escapar = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

/** Quebra linhas com mais de 75 octetos (RFC 5545, 3.1), sem partir caracteres UTF-8. */
export function dobrar(linha) {
  const partes = [];
  let atual = '';
  let bytes = 0;
  for (const ch of linha) {
    const n = Buffer.byteLength(ch);
    const limite = partes.length === 0 ? 75 : 74; // linhas de continuação começam com um espaço
    if (bytes + n > limite) { partes.push(atual); atual = ''; bytes = 0; }
    atual += ch;
    bytes += n;
  }
  partes.push(atual);
  return partes.join('\r\n ');
}

const compacta = (iso) => iso.replace(/-/g, '');
const diaSeguinte = (iso) => {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d + 1)).toISOString().slice(0, 10);
};

/**
 * Conteúdo .ics de um município.
 * @param lib módulo packages/js (feriados, municipio)
 * @param ibge código IBGE
 * @param anos lista de anos
 * @param agora Date usado em DTSTAMP
 */
export function gerarIcs(lib, ibge, anos, agora = new Date()) {
  const m = lib.municipio(ibge);
  const nomeCal = `Feriados de ${m.municipio} (${m.uf})`;
  const stamp = agora.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//feriados-municipais-br//Calendario de feriados//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapar(nomeCal)}`,
    `X-WR-CALDESC:${escapar(`Feriados nacionais, estaduais e municipais de ${m.municipio} (${m.uf}), com a lei de cada um. Fonte: ${REPO}`)}`,
    'X-WR-TIMEZONE:America/Sao_Paulo',
    'REFRESH-INTERVAL;VALUE=DURATION:P7D',
    'X-PUBLISHED-TTL:P7D',
  ];
  for (const ano of anos) {
    for (const f of lib.feriados(ibge, ano)) {
      const desc = [ESFERA[f.esfera], f.fonte?.norma, f.fonte?.url].filter(Boolean).join('\n');
      linhas.push(
        'BEGIN:VEVENT',
        `UID:${f.data}-${m.ibge}@feriados-municipais-br`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${compacta(f.data)}`,
        `DTEND;VALUE=DATE:${compacta(diaSeguinte(f.data))}`,
        `SUMMARY:${escapar(f.nome)}`,
        `DESCRIPTION:${escapar(desc)}`,
        ...(f.fonte?.url ? [`URL:${f.fonte.url}`] : []),
        `CATEGORIES:${escapar(ESFERA[f.esfera])}`,
        'TRANSP:TRANSPARENT',
        'END:VEVENT',
      );
    }
  }
  linhas.push('END:VCALENDAR');
  return linhas.map(dobrar).join('\r\n') + '\r\n';
}
