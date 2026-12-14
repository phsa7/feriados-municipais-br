import type { Fonte } from './index.js';

export interface RegraDateHolidays {
  /** Regra no formato do date-holidays, ex.: '01-25', 'easter 60', '2nd monday in May', '03-19 since 2013'. */
  regra: string;
  nome: string;
  esfera: 'estadual' | 'municipal';
  fonte: Fonte;
}

export interface OpcoesDateHolidays {
  /** Inclui os feriados estaduais desta base (padrão: true). */
  estaduais?: boolean;
}

/** Instância de date-holidays (só usamos setHoliday e getHolidays). */
export interface InstanciaDateHolidays {
  setHoliday(rule: string, opts: { name: Record<string, string>; type: string }): boolean;
  getHolidays(year: number): Array<{ date: string; type: string }>;
}

/** Regra de texto do date-holidays para um feriado no formato desta base (data, pascoa ou dia_da_semana, com desde/ate). */
export function regraDateHolidays(feriado: {
  nome: string;
  data?: string;
  pascoa?: number;
  dia_da_semana?: { mes: number; dia: string; ordem: number };
  desde?: number;
  ate?: number;
}): string;
export function regrasDateHolidays(ibge: number | string, opcoes?: OpcoesDateHolidays): RegraDateHolidays[];
export function adicionarAoDateHolidays(
  hd: InstanciaDateHolidays,
  ibge: number | string,
  opcoes?: OpcoesDateHolidays & { idioma?: string },
): string[];
