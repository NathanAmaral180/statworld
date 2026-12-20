// Desenho de uma cidade nas abas Desastres e Áreas protegidas. Usado no servidor (Campinas e Borá) e no navegador
// (a cidade que a pessoa procura), para os dois saírem iguais. Só monta HTML; números e textos vêm de quem chama.
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const P = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
const quantos = (T: any, n: number, ini: number) => P(n === 0 ? T.zero : n === 1 ? T.um : T.n, { n: n.toLocaleString('pt-BR'), ini });

export type Registro = [ano: number, mes: number, dia: number, tipo: number];
export interface CtxDesastres { periodo: [number, number]; tipos: { g: string; nome: string }[]; textos: any }
export function linhaDoTempo(nome: string, regs: Registro[], c: CtxDesastres) {
  const [ini, fim] = c.periodo, anos: Registro[][] = Array.from({ length: fim - ini + 1 }, () => []);
  for (const r of regs) anos[r[0] - ini].push(r);
  const max = Math.max(0, ...anos.map((a) => a.length)), t = max <= 10 ? 12 : max <= 40 ? 7 : 4;
  const dois = (n: number) => String(n).padStart(2, '0'), n = quantos(c.textos, regs.length, ini);
  return `<div class="am-tl"><div class="am-tl-n"><b>${esc(nome)}</b><span>${n}</span></div><div class="am-tl-anos" style="--d:${t}px" role="img" aria-label="${esc(P(c.textos.aria, { cidade: nome, n }))}">`
    + anos.map((a, i) => `<span data-ano="${ini + i}">${a.map((r) => `<i data-g="${c.tipos[r[3]].g}" title="${dois(r[2])}/${dois(r[1])}/${r[0]}: ${c.tipos[r[3]].nome}"></i>`).join('')}</span>`).join('') + '</div></div>';
}

export type Area = [nome: string, categoria: number, esfera: string, ano: number, ha: number];
export interface CtxAreas { categorias: { nome: string; grupo: string }[]; textos: any }
export function listaDeAreas(nome: string, areas: Area[], c: CtxAreas) {
  const T = c.textos, ha = (v: number) => (v < 1 ? T.haMenos : P(T.ha, { v: v.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) })), MAX = 12;
  const ord = [...areas].sort((a, b) => b[4] - a[4]);
  const li = (a: Area) => `<li data-g="${c.categorias[a[1]].grupo}"><b>${esc(a[0])}</b><span>${esc(c.categorias[a[1]].nome)} ${T.esferas[a[2]] ?? ''} · ${P(T.desde, { ano: a[3] })} · ${ha(a[4])}</span></li>`;
  return `<section class="am-ar"><h3>${esc(nome)}</h3><p>${quantos({ ...T, zero: T.zero }, ord.length, 0)}</p>${ord.length ? `<ul>${ord.slice(0, MAX).map(li).join('')}</ul>` : ''}`
    + (ord.length > MAX ? `<details><summary>${P(T.mais, { n: ord.length - MAX })}</summary><ul>${ord.slice(MAX).map(li).join('')}</ul></details>` : '') + '</section>';
}
