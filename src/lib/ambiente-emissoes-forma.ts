// Contas e desenho da aba Emissões usados no servidor (Brasil, Campinas e Borá) e no navegador (estado ou cidade escolhida), para os
// dois saírem iguais. Tudo entra em toneladas de CO₂ equivalente; cada número é arredondado uma vez só, aqui.
export interface Gases { n: string; s: number[][]; r: number[]; f: number[][] } // setores, remoções (negativas) e fontes, ano a ano
export interface GasesCidade { s: number[]; r: number; f: [fonte: number, t: number]; p: number | null }
const nf = (d: number) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const MENOS = '−';
/** "214,0 mi t", "35 mil t", "menos de mil t"; zero é zero, e pouco não vira zero. */
export function quanto(t: number) {
  const a = Math.abs(t), s = t < 0 ? MENOS : '';
  return a === 0 ? '0' : a < 1000 ? 'menos de mil t' : a < 999500 ? `${s}${nf(0).format(a / 1e3)} mil t` : `${s}${nf(1).format(a / 1e6)} mi t`;
}
export const porPessoa = (t: number, p: number | null) => (p ? `${t < 0 ? MENOS : ''}${Math.abs(t / p) < 0.05 && t ? '<0,1' : nf(1).format(Math.abs(t / p))} t` : null);
export const somar = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const bruta = (g: Gases, i: number) => somar(g.s.map((x) => x[i]));

export const W = 1000, H = 400;
/** Áreas empilhadas (a última da lista embaixo de todas), remoções abaixo do zero, linha do saldo e marcas do eixo. */
export function areas(g: Gases) {
  const n = g.r.length, tot = g.r.map((_, i) => bruta(g, i)), max = Math.max(...tot), min = Math.min(0, ...g.r, ...tot.map((t, i) => t + g.r[i]));
  const faixa = (max - min) * 1.04, Y = (v: number) => +(((max * 1.02 + (max - min) * 0.01 - v) / faixa) * H).toFixed(1), X = (i: number) => +((i / (n - 1)) * W).toFixed(1);
  const linha = (v: number[]) => v.map((y, i) => `${X(i)} ${Y(y)}`), base = g.r.map(() => 0), d: string[] = [];
  for (let k = g.s.length - 1; k >= 0; k--) { const de = [...base]; g.s[k].forEach((v, i) => { base[i] += v; }); d[k] = `M${linha(base).join('L')}L${linha(de).reverse().join('L')}Z`; }
  const bruto = faixa / 5, p = 10 ** Math.floor(Math.log10(bruto)), passo = [1, 2, 5, 10].map((m) => m * p).find((x) => x >= bruto)!;
  const marcas = []; for (let v = Math.ceil(min / passo) * passo; v <= max; v += passo) { const x = Math.round(v / passo) * passo; marcas.push({ y: (Y(x) / H) * 100, t: rotulo(x) }); }
  return { d, rem: `M0 ${Y(0)}L${linha(g.r).join('L')}L${W} ${Y(0)}Z`, liq: `M${linha(tot.map((t, i) => t + g.r[i])).join('L')}`, zero: Y(0), marcas };
}
const rotulo = (t: number) => { const a = Math.abs(t), s = t < 0 ? MENOS : '', f = (v: number, u: string) => `${s}${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(v)} ${u}`; return a === 0 ? '0' : a >= 1e9 ? f(a / 1e9, 'bi t') : a >= 1e6 ? f(a / 1e6, 'mi t') : f(a / 1e3, 'mil t'); };
/** Ordem da lista de fontes: da maior para a menor; empate fica na ordem fixa. */
export const ordem = (v: number[]) => v.map((_, k) => k).sort((a, b) => v[b] - v[a] || a - b);

// ---------- cidade ----------
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const P = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
export interface CtxCidade { setores: { id: string; nome: string }[]; fontes: string[]; T: any }
/** Uma linha: nome, quanto emite por pessoa e no total, e a mistura de cada 100 toneladas. 
 *  Setor abaixo de zero na estimativa (24 cidades, nos resíduos): sem total nem conta por pessoa, com aviso. */
export function linhaCidade(nome: string, c: GasesCidade, { setores, fontes, T }: CtxCidade, destaque = false) {
  const t = somar(c.s), pos = c.s.map((v) => Math.max(v, 0)), tp = somar(pos), falha = c.s.some((v) => v < 0), pp = falha ? null : porPessoa(t, c.p), liq = t + c.r;
  const pct = (v: number) => { const x = (v / tp) * 100; return x < 1 ? T.menos : nf(0).format(x); };
  const seg = setores.map((s, k) => ({ ...s, v: pos[k] })).filter((s) => s.v > 0);
  return `<div class="em-cid"${destaque ? ' data-minha' : ''}><div class="em-cid-n"><b>${esc(nome)}</b><span><strong>${pp ?? T.semDado}</strong> ${T.pessoa}</span></div>`
    + `<div class="em-cid-b" role="img" aria-label="${esc(`${nome}: ${seg.map((s) => `${s.nome} ${pct(s.v)}%`).join(', ')}`)}">${seg.map((s) => `<i data-g="${s.id}" style="flex:${((s.v / tp) * 100).toFixed(2)}" title="${esc(`${s.nome}: ${pct(s.v)}%`)}">${s.v / tp >= 0.12 ? `<b>${pct(s.v)}%</b>` : ''}</i>`).join('')}</div>`
    + `<p>${falha ? '' : `${P(T.total, { v: quanto(t) })} `}${P(T.frase, { fonte: esc(fontes[c.f[0]]), f: quanto(c.f[1]) })}${c.r ? ` ${P(liq < 0 && !falha ? T.tiraMais : T.tira, { r: quanto(-c.r) })}` : ''}${falha ? ` ${P(T.negativo, { setor: setores.filter((_, k) => c.s[k] < 0).map((s) => s.nome).join(' e ') })}` : ''}</p></div>`;
}
