// Contas da aba "O que ocupa a terra", usadas no servidor (o que abre) e no navegador (ano, estado ou cidade que a pessoa
// escolhe), para os dois saírem iguais. Os desenhos (Planetinha e Serra) estão em ambiente-terra-desenho.ts.
// Estado: s = um vetor por ano, em décimos de 1 por 100 (469 = 46,9; arredondado uma vez só; 0.3 = existe, mas é menos de 0,1). Cidade: q = [anos depois do primeiro, inteiro de cada classe]
// só nos anos em que algo muda. x = classes que nunca existiram ali (0 de verdade; nas outras, 0 quer dizer "menos de 1").
export interface Medido { n: string; km: string; x: number[]; s?: number[][]; q?: number[][] }
export interface Lugar { n: string; km: string; x: number[]; dec: number; s: number[][] }
export function abrir(m: Medido, anos: number): Lugar {
  if (m.s) return { ...m, dec: 1, s: m.s.map((v) => v.map((y) => y / 10)) };
  let k = 0; const q = m.q!;
  return { n: m.n, km: m.km, x: m.x, dec: 0, s: Array.from({ length: anos }, (_, i) => { while (k + 1 < q.length && q[k + 1][0] <= i) k++; return q[k].slice(1); }) };
}
// Faixas no tempo: cada classe vai do chão até a sua altura somada (0 a 100); pintar da última para a primeira. passo = largura de um ano.
export function faixas(s: number[][], passo: number) {
  return s[0].map((_, k) => {
    const y = s.map((v) => { const t = v.reduce((a, b) => a + b, 0); return Math.round(1000 - (v.slice(0, k + 1).reduce((a, b) => a + b, 0) / t) * 1000) / 10; });
    return `M0 100V${y[0]}${y.slice(1).map((v, i) => `l${passo} ${Math.round((v - y[i]) * 10) / 10}`).join('')}V100z`;
  });
}
export interface Virou { era: string; tit: string; area: string; p: number[] }
export const virou = (xs: Virou[], classes: { id: string; nome: string }[], menos: string) => xs.map((x) => {
  const ord = x.p.map((v, k) => ({ v, ...classes[k] })).filter((c) => c.v > 0), r = (v: number) => (v < 1 ? menos : String(Math.round(v)));
  return `<div class="am-vi-l"><div class="am-vi-n"><i data-g="${x.era}"></i><b>${x.tit}</b><span>${x.area}</span></div><div class="am-vi-b" role="img" aria-label="${x.tit}: ${ord.map((c) => `${c.nome} ${r(c.v)}%`).join(', ')}">`
    + ord.map((c) => `<span data-g="${c.id}" style="flex:${c.v.toFixed(2)}" title="${c.nome}: ${r(c.v)}%">${c.v >= 7 ? `<b>${r(c.v)}</b>` : ''}</span>`).join('') + '</div></div>';
}).join('');
