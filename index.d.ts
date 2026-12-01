export type DataISO = string; // 'AAAA-MM-DD'
export interface Feriado { data: DataISO; nome: string; tipo: 'feriado' | 'facultativo'; }
export interface OpcoesDiaUtil { extras?: DataISO[]; facultativos?: boolean; sabado?: boolean; }
export function pascoa(ano: number): DataISO;
export function feriados(ano: number, opcoes?: { facultativos?: boolean }): Feriado[];
export function ehFeriado(data: DataISO | Date, opcoes?: { facultativos?: boolean }): Feriado | null;
export function ehDiaUtil(data: DataISO | Date, opcoes?: OpcoesDiaUtil): boolean;
export function proximoDiaUtil(data: DataISO | Date, opcoes?: OpcoesDiaUtil): DataISO;
export function adicionarDiasUteis(data: DataISO | Date, n: number, opcoes?: OpcoesDiaUtil): DataISO;
export function contarDiasUteis(inicio: DataISO | Date, fim: DataISO | Date, opcoes?: OpcoesDiaUtil): number;
