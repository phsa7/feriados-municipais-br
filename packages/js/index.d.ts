export type DataEntrada = Date | string;

export interface OpcoesDiaUtil {
  /** Sábado conta como dia útil (ex.: prazo de pagamento do salário, CLT art. 459). Padrão: false. */
  sabadoUtil?: boolean;
  /**
   * Pontos facultativos federais (Carnaval, Quarta-feira de Cinzas, vésperas de Natal e Ano Novo etc.)
   * deixam de contar como dia útil. true ou 'todos' = todos; 'integral' = só os de dia inteiro.
   * Padrão: false. Lança RangeError para anos sem dados (veja anosComPontosFacultativos()).
   */
  pontosFacultativos?: boolean | 'todos' | 'integral';
}

export interface Fonte {
  /** Lei ou norma que institui o feriado. */
  norma: string;
  url?: string;
  verificacao?: 'texto_da_lei' | 'documento_oficial' | 'secundaria';
  consultado_em?: string;
  observacao?: string;
}

export interface Feriado {
  /** AAAA-MM-DD */
  data: string;
  nome: string;
  esfera: 'nacional' | 'estadual' | 'municipal';
  fonte: Fonte;
}

export type DiaDaSemana = 'domingo' | 'segunda' | 'terca' | 'quarta' | 'quinta' | 'sexta' | 'sabado';

export interface RegraDiaDaSemana {
  /** 1 a 12 */
  mes: number;
  dia: DiaDaSemana;
  /** 1 a 4 = primeira a quarta ocorrência no mês; -1 = última. */
  ordem: 1 | 2 | 3 | 4 | -1;
}

export interface FeriadoCadastrado {
  nome: string;
  data?: string;
  pascoa?: number;
  dia_da_semana?: RegraDiaDaSemana;
  desde?: number;
  ate?: number;
  fonte: Required<Pick<Fonte, 'norma' | 'url' | 'verificacao' | 'consultado_em'>> & Pick<Fonte, 'observacao'>;
}

export interface Municipio {
  ibge: number;
  municipio: string;
  uf: string;
  feriados: FeriadoCadastrado[];
}

export interface PontoFacultativo {
  /** AAAA-MM-DD */
  data: string;
  nome: string;
  esfera: 'federal';
  tipo: 'ponto_facultativo';
  /** null = dia inteiro; { ate: '14:00' } = até as 14h; { apos: '13:00' } = a partir das 13h. */
  periodo: { ate: string } | { apos: string } | null;
  fonte: Fonte;
}

export function pascoa(ano: number): string;
export function diaDaSemanaNoMes(ano: number, mes: number, dia: DiaDaSemana, ordem: 1 | 2 | 3 | 4 | -1): string;
export function municipio(ibge: number | string): Municipio | null;
export function municipiosDisponiveis(): Array<Pick<Municipio, 'ibge' | 'municipio' | 'uf'>>;
export function feriadosNacionais(ano: number): Feriado[];
export function estadosDisponiveis(): string[];
export function feriadosEstaduais(uf: string, ano: number): Feriado[];
export function feriadosMunicipais(ibge: number | string, ano: number): Feriado[];
export function feriados(ibge: number | string, ano: number): Feriado[];
export function ehFeriado(data: DataEntrada, ibge: number | string): boolean;
export function ehDiaUtil(data: DataEntrada, ibge: number | string, opcoes?: OpcoesDiaUtil): boolean;
export function diasUteis(inicio: DataEntrada, fim: DataEntrada, ibge: number | string, opcoes?: OpcoesDiaUtil): number;
export function listarDiasUteis(inicio: DataEntrada, fim: DataEntrada, ibge: number | string, opcoes?: OpcoesDiaUtil): string[];
export function somarDiasUteis(data: DataEntrada, n: number, ibge: number | string, opcoes?: OpcoesDiaUtil): string;
export function proximoDiaUtil(data: DataEntrada, ibge: number | string, opcoes?: OpcoesDiaUtil): string;
export function diaUtilAnterior(data: DataEntrada, ibge: number | string, opcoes?: OpcoesDiaUtil): string;
export function enesimoDiaUtil(ano: number, mes: number, n: number, ibge: number | string, opcoes?: OpcoesDiaUtil): string;
export function somarDiasUteis(data: DataEntrada, n: number, ibge: number | string): string;
/** Anos com pontos facultativos federais cadastrados. */
export function anosComPontosFacultativos(): number[];
/** Pontos facultativos federais do ano. Lança RangeError se o ano não tiver dados. */
export function pontosFacultativos(ano: number): PontoFacultativo[];
export const versaoDados: string;
