// Desenhos da aba O que ocupa a terra (rodada 25, versões B Serra e C Planetinha). Contas usadas no servidor e no navegador.
// As silhuetas (padrões po-*/pm-*) estão em src/componentes/ambiente/TerraSilhuetas.astro.
const R2 = (x: number) => Math.round(x * 100) / 100;
/** Largura, em unidades do desenho, do pedaço que se repete em cada silhueta. */
export const LARGURA: Record<string, number> = { flo: 56, sav: 96, cam: 48, agu: 40, pas: 72, mis: 80, lav: 26, pla: 20, cid: 88, out: 40 };
/** Pouco não é nada: 0 só quando o uso não existe ali; senão "<0,1" (país e estados) ou "<1" (cidades, que vêm em inteiros). */
export const numero = (v: number, dec: number, nunca = false) => (nunca || (dec && v === 0) ? '0' : dec ? (v < 0.05 ? '<0,1' : v.toFixed(1).replace('.', ',')) : v === 0 ? '<1' : String(v));
/** Ordem da lista ao lado do Planetinha: do maior para o menor; empate fica na ordem fixa; o que nunca existiu ali vem depois; Outros, sempre no fim. */
export function ordemDaLista(classes: { id: string }[], v: number[], nunca: number[]) {
  const peso = (k: number) => (classes[k].id === 'out' ? -2 : nunca.includes(k) ? -1 : v[k]);
  return classes.map((_, k) => k).sort((a, b) => peso(b) - peso(a) || a - b);
}

// --- Serra: morro de base 98 num quadro 98 × 300 (3 unidades = 1 de cada 100) ---
export const SERRA = { b: 98, h: 300, s: 0.3 };
export function morro(v: number, escala = 1) {
  const { b, h } = SERRA, y = h - (v / 100) * h, q = (n: number) => R2(n / escala);
  return `M0,${q(h)}C${q(b * 0.28)},${q(h)} ${q(b * 0.34)},${q(y)} ${q(b / 2)},${q(y)}C${q(b * 0.66)},${q(y)} ${q(b * 0.72)},${q(h)} ${q(b)},${q(h)}Z`;
}

// --- Planetinha: centro em 0,0; a volta começa no alto e segue como o relógio ---
export const PLANETA = { R: 196, dentro: 166, s: 0.62, caixa: 275 };
const P = (r: number, a: number) => `${R2(r * Math.sin(a))},${R2(-r * Math.cos(a))}`;
export function voltas(v: number[]): [number, number][] {
  const soma = v.reduce((a, b) => a + b, 0); let x = 0;
  return v.map((y) => { const a = (x / soma) * 2 * Math.PI; x += y; return [a, (x / soma) * 2 * Math.PI]; });
}
// Uma volta completa (um uso só) não fecha com um arco: para um fio antes.
const fim = (a0: number, a1: number) => Math.min(a1, a0 + 2 * Math.PI - 0.0001);
export function arco(a0: number, a1: number) {
  if (a1 - a0 < 0.0005) return ''; const { R, dentro: r } = PLANETA, b = fim(a0, a1), L = b - a0 > Math.PI ? 1 : 0;
  return `M${P(R, a0)}A${R},${R} 0 ${L} 1 ${P(R, b)}L${P(r, b)}A${r},${r} 0 ${L} 0 ${P(r, a0)}Z`;
}
export function fatia(a0: number, a1: number) {
  if (a1 - a0 < 0.0005) return 'M0,0Z'; const r = PLANETA.R + 80, b = fim(a0, a1), L = b - a0 > Math.PI ? 1 : 0;
  return `M0,0L${P(r, a0)}A${r},${r} 0 ${L} 1 ${P(r, b)}Z`;
}
/** Quantas silhuetas cabem na volta inteira e o ângulo de cada uma (ajustado para fechar sem emenda). */
export function passo(id: string) { const n = Math.round((2 * Math.PI * PLANETA.R) / (LARGURA[id] * PLANETA.s)); return { n, d: (2 * Math.PI) / n }; }
export const aparece = (k: number, d: number, a0: number, a1: number) => a1 - a0 >= 0.0005 && (k + 1) * d > a0 && k * d < a1;
export function silhueta(id: string, k: number) {
  const { d } = passo(id), w = LARGURA[id], { R, s } = PLANETA;
  return `<g transform="rotate(${R2(((k + 0.5) * d * 180) / Math.PI)}) translate(${R2((-w * s) / 2)} ${-R - 100 * s}) scale(${s})"><rect width="${w}" height="100" fill="url(#po-${id})"/></g>`;
}
