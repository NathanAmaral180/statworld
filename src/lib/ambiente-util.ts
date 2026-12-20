// Contas e textos comuns às abas de Meio ambiente (src/lib/ambiente*.ts).
import cfg from '../config/temas/ambiente.json';
import { carregarDados } from './dados';

export const T = cfg.textos;
export const nf = (d = 0) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const int = (v: number | null | undefined) => (v == null || !isFinite(v) ? T.semDado : nf(0).format(v));
export const num = (v: number | null | undefined, d = 1) => (v == null || !isFinite(v) ? T.semDado : nf(d).format(v));
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const dataLonga = (s: string) => { const [a, m, d] = s.slice(0, 10).split('-'); return `${+d} de ${MESES[+m - 1]} de ${a}`; };
export const diaMes = (s: string) => { const [, m, d] = s.split('-'); return `${+d} de ${MESES[+m - 1]}`; };
export const P = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? `{${k}}`));
export const soma = (xs: (number | null | undefined)[]) => xs.reduce<number>((s, v) => s + (v ?? 0), 0);
export const classe = (v: number, cortes: number[]) => { const i = cortes.findIndex((c) => v <= c); return (i === -1 ? cortes.length : i) + 1; };
// Área em km² (estados ou municípios).
export const area = (pais: any, nivel: 'estados' | 'municipios') =>
  carregarDados<any>('demografia', nivel === 'estados' ? pais.arquivos.demografia.estado : pais.arquivos.ambiente.areaMunicipios).indicadores.area.valores as Record<string, number | null>;
