export type DataEntrada = Date | string;

export interface OpcoesDiaUtil {
  /** Sábado conta como dia útil (ex.: prazo de pagamento do salário, CLT art. 459). Padrão: false. */
  sabadoUtil?: boolean;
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
export const versaoDados: string;
