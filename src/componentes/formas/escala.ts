// Contas comuns das formas: escala de 0 a 100% e marcas do eixo.

export interface Item { id: string; nome: string; v: number | null; rot: string }
export interface Referencia { nome: string; v: number; rot: string }

// Escala linear que sempre inclui o zero e a referência, com uma folga nas pontas.
export function escala(vals: number[], folga = 0.04) {
  let min = Math.min(...vals), max = Math.max(...vals);
  const pad = (max - min) * folga;
  if (min < 0) min -= pad;
  max += pad;
  const span = max - min || 1;
  return { min, max, span, X: (v: number) => ((v - min) / span) * 100 };
}

// Marcas redondas do eixo (no máximo 6), com o rótulo feito por quem chama.
export function marcas(min: number, max: number) {
  const passos = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000];
  const span = max - min;
  const p = passos.find((s) => span / s <= 6) ?? passos[passos.length - 1];
  const out: number[] = [];
  for (let t = Math.ceil(min / p) * p; t <= max + 1e-9; t += p) out.push(Math.round(t * 1000) / 1000 || 0);
  return out;
}
