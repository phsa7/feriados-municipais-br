import type { Fonte } from './index.js';

export interface RegraDateHolidays {
  /** Regra no formato do date-holidays, ex.: '01-25', 'easter 60', '03-19 since 2013'. */
  regra: string;
  nome: string;
  esfera: 'estadual' | 'municipal';
  fonte: Fonte;
}

export interface OpcoesDateHolidays {
  /** Inclui os feriados estaduais desta base (padrão: true). */
  estaduais?: boolean;
}

/** Instância de date-holidays (só usamos setHoliday e getRule). */
export interface InstanciaDateHolidays {
  setHoliday(rule: string, opts: { name: Record<string, string>; type: string }): boolean;
  getRule?(rule: string): unknown;
}

export function regrasDateHolidays(ibge: number | string, opcoes?: OpcoesDateHolidays): RegraDateHolidays[];
export function adicionarAoDateHolidays(
  hd: InstanciaDateHolidays,
  ibge: number | string,
  opcoes?: OpcoesDateHolidays & { idioma?: string },
): string[];
