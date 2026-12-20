// Abas O que ocupa a terra e De onde veio a lavoura (rodadas 24, tela 2, e 25): dados/ambiente/brasil-terra*.json (MapBiomas).
// Comparações só entre o primeiro e o último ano; "vegetação natural" = classes de terra.natural em ambiente.json.
import cfg from '../config/temas/ambiente.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';
import { P, T, dataLonga, int, nf, soma } from './ambiente-util';
import { faixas, type Medido, type Virou } from './ambiente-terra-forma';
import type { Bloco, Cartao, Forma, Pagina } from './seguranca';

const C = cfg.terra, L = cfg.lavoura, CL = C.classes;
const ler = (pais: any) => carregarDados<any>('ambiente', pais.arquivos.ambiente.terra);
const lerCidades = (pais: any) => carregarDados<any>('ambiente', pais.arquivos.ambiente.terraMunicipios);
const nomesCidades = (pais: any) => carregarDados<any>('geo', pais.arquivos.ambiente.nomesMunicipios).nomes as Record<string, string>;
const km2 = (ha: number) => { const v = ha / 100 / 100; return nf(v < 10 ? 1 : 0).format(v); };  // 1% da área
// Da ordem do arquivo para a ordem da página.
const ordemDe = (d: any) => { const o = CL.map((c) => d.classes.indexOf(c.id)); if (o.includes(-1) || o.length !== d.classes.length) throw new Error('Terra: classes de ambiente.json diferentes do arquivo'); return o as number[]; };
const pct = (v: number) => (v === 0 ? '0' : v < 1 ? C.desenho.menos : v > 99 && v < 100 ? C.desenho.quaseTudo : nf(0).format(v));

function base(pais: any) {
  const d = ler(pais), o = ordemDe(d), [ini, fim] = d.periodo as [number, number], { geo, unidades } = contextoDoPais(pais, 'estado');
  const ufs = unidades.map((u: any) => ({ codigo: String(u.codigo), sigla: u.sigla as string, nome: u.nome as string }));
  return { d, o, ini, fim, geo, ufs, fonte: P(cfg.fonte.terra, { col: d.colecao, ini, fim, data: dataLonga(d.baixadoEm) }), anos: (s: string) => d.lugares[s].anos.map((v: number[]) => o.map((k) => v[k])) as number[][] };
}
// Cidades de um estado, para o navegador: inteiros de 100 em cada ano em que algo muda.
export function terraDaUf(pais: any, codigo: string) {
  const d = lerCidades(pais), o = ordemDe(d);
  return Object.fromEntries(Object.entries<any>(d.municipios).filter(([c]) => c.startsWith(codigo)).map(([c, m]) => [c, {
    km: km2(m.ha), q: m.q.map((p: number[]) => [p[0], ...o.map((k) => p[k + 1])]), x: o.map((k, i) => (m.hoje[k] === 0 && m.q.every((p: number[]) => p[k + 1] === 0) ? i : -1)).filter((i) => i >= 0),
  }]));
}

export function paginaTerra(pais: any): Pagina {
  const { d, o, ini, fim, geo, ufs, fonte, anos } = base(pais), D = C.desenho, nat = C.natural.map((id) => CL.findIndex((c) => c.id === id));
  const legenda = CL, natural = (v: number[]) => (soma(nat.map((k) => v[k])) / soma(v)) * 100;
  const lugares: Record<string, Medido> = {};
  for (const [s, n] of [['BR', pais.nome], ...ufs.map((u) => [u.sigla, u.nome])] as [string, string][]) {
    const t = anos(s);
    lugares[s] = { n, km: km2(soma(t.at(-1)!)), x: CL.map((_, k) => (t.every((v) => v[k] === 0) ? k : -1)).filter((k) => k >= 0), s: t.map((v) => { const a = soma(v); return v.map((y) => (y > 0 ? Math.round((y / a) * 1000) || 0.3 : 0)); }) };
  }
  const nomes = nomesCidades(pais), refs = [pais.arquivos.ambiente.cidadeReferencia, pais.arquivos.ambiente.cidadePequena] as string[];
  const ufDe = (c: string) => ufs.find((u) => c.startsWith(u.codigo))!;
  const desenho: Forma = { id: 'desenho', tipo: 'desenho', p: { lugares, classes: CL, ini, fim, ufs, refs: refs.map((c) => ({ c, n: nomes[c], uf: ufDe(c).sigla })), pasta: `/dados/${pais.slug}/ambiente`, textos: { ...T, ...D } } };

  const faixa = (t: number[][]) => faixas(t, 4).map((dd, k) => ({ d: dd, g: CL[k].id })).reverse();
  const minis = ufs.map((u) => { const t = anos(u.sigla), a = natural(t[0]), b = natural(t.at(-1)!); return { id: u.sigla, nome: u.nome, v: b - a, n: `${Math.round(b - a) > 0 ? '+' : b - a <= -0.5 ? '−' : ''}${Math.abs(Math.round(b - a))}`, aria: P(C.faixas.aria, { lugar: u.nome, a: nf(0).format(a), b: nf(0).format(b) }), f: faixa(t) }; }).sort((x, y) => x.v - y.v);
  const estados: Forma = { id: 'faixas', tipo: 'faixas', p: { minis, legenda, ini, fim, largura: (fim - ini) * 4 } };

  const V = C.virou, mi = (v: number) => (v >= 1e6 ? P(V.area, { v: `${nf(1).format(v / 1e6)} ${v >= 2e6 ? 'milhões' : 'milhão'}`, ini }) : P(V.areaPouca, { v: v >= 1e3 ? `${nf(0).format(v / 1e3)} mil` : int(v), ini }));
  const mudou = Object.fromEntries(Object.keys(lugares).map((s) => {
    const m = d.lugares[s].virou as number[][], tot = soma(m.flat());
    return [s, (Object.keys(V.era) as (keyof typeof V.era)[]).map((id) => { const l = m[d.classes.indexOf(id)], t = soma(l); return { t, r: { era: id, tit: V.era[id], area: mi(t), p: o.map((k) => Math.round((l[k] / t) * 1e4) / 100) } as Virou }; }).filter((x) => x.t / tot >= 0.005).map((x) => x.r)];
  }));
  const formaVirou: Forma = { id: 'virou', tipo: 'virou', p: { mudou, classes: CL, ufs, nome: pais.nome, menos: D.menos, textos: V } };

  const W = C.vencedor, cid = lerCidades(pais).municipios as Record<string, any>, cods = Object.keys(cid);
  const parte = (v: number[]) => CL.map((c, k) => ({ id: c.id, nome: c.nome, v: (v[k] / soma(v)) * 100 }));
  const topo = (cs: string[], id: string) => { const k = d.classes.indexOf(id), x = cs.reduce((m, c) => (cid[c].hoje[k] / cid[c].ha > cid[m].hoje[k] / cid[m].ha ? c : m)); return `${nomes[x]} (${pct((cid[x].hoje[k] / cid[x].ha) * 100)}%)`; };
  const cartao = (s: string, cs: string[]) => {
    const t = anos(s), ps = parte(t.at(-1)!);
    return { selo: T.anual, numero: `${nf(0).format(natural(t.at(-1)!))}%`, rotulo: P(W.rotulo, { fim }), titCoracao: W.coracao, linhas: ps.filter((p) => p.v > 0).sort((a, b) => b.v - a.v).slice(0, 6).map((p) => ({ nome: p.nome, cor: `var(--d-${p.id})`, v: pct(p.v), w: p.v })),
      fatos: [{ r: P(W.antes, { ini }), v: `${nf(0).format(natural(t[0]))}%` }, ...(cs.length > 1 ? Object.entries(W.usos).map(([id, uso]) => ({ r: P(W.cidade, { uso }), v: topo(cs, id) })) : [])], fonte };
  };
  const uf = Object.fromEntries(ufs.map((u) => { const [a, b] = parte(anos(u.sigla).at(-1)!).sort((x, y) => y.v - x.v), par = a.v - b.v <= C.empate; return [u.sigla, { a: a.id, b: par ? b.id : null, rot: [a, ...(par ? [b] : [])].map((x) => `${x.nome} ${pct(x.v)}%`).join(', ') }]; }));
  const mapa: Forma = { id: 'mapa', tipo: 'vencedor', p: { geo, ajustes: pais.mapa, legenda, uf, nota: P(W.empate, { n: C.empate }), textos: W } };
  const cartoes: Cartao[] = ufs.map((u) => ({ foco: u.sigla, sobre: W.sobre, lugar: u.nome, ...cartao(u.sigla, cods.filter((c) => c.startsWith(u.codigo))) }));

  const blocos: Bloco[] = [
    { id: 'desenho', titulo: D.titulo, desc: P(D.desc, { ini, fim }), formas: [desenho], largo: true, nota: `${D.nota} ${fonte}` },
    { id: 'faixas', titulo: C.faixas.titulo, desc: P(C.faixas.desc, { ini, fim }), formas: [estados], largo: true, nota: `${P(C.faixas.nota, { ini, fim })} ${fonte}` },
    { id: 'virou', titulo: V.titulo, desc: P(V.desc, { ini, fim }), formas: [formaVirou], largo: true, nota: `${P(V.nota, { ini })} ${fonte}` },
    { id: 'vencedor', titulo: W.titulo, desc: P(W.desc, { fim }), selos: [T.anual], formas: [mapa], lado: { base: { sobre: W.sobreBR, lugar: pais.nome, ...cartao('BR', cods) }, cartoes }, nota: fonte },
    { id: 'conta', titulo: C.conta.titulo, formas: [{ id: 'textos', tipo: 'textos', p: { itens: C.conta.itens } }], largo: true },
  ];
  return { aba: 'terra', titulo: C.titulo, descricao: C.descricao, blocos, aviso: C.aviso };
}

export function paginaLavoura(pais: any): Pagina {
  const { d, ini, fim, ufs, fonte } = base(pais), O = L.origem, kl = d.classes.indexOf('lav');
  const total = (o: Record<string, number[]>, cs: string[]) => d.classes.map((_: string, k: number) => soma(cs.map((c) => o[c]?.[k]))) as number[];
  const todas = Object.keys(L.culturas), legenda = L.grupos.map((g) => ({ id: g.id, nome: g.nome })), mil = (ha: number) => int(ha / 1e3);
  const linha = (s: string, nome: string, cs: string[]) => {
    const v = total(d.lugares[s].origem, cs), t = soma(v), g = L.grupos.map((x) => ({ id: x.id, nome: x.nome, v: (soma(x.classes.map((c) => v[d.classes.indexOf(c)])) / t) * 100 }));
    return { id: s, nome, t, nat: soma(g.filter((x) => C.natural.includes(x.id)).map((x) => x.v)), n: mil(t), s: g.map((x) => ({ g: x.id, w: x.v, rot: `${x.nome}: ${pct(x.v)}%` })) };
  };
  const formas: Forma[] = (Object.keys(O.formas) as (keyof typeof O.formas)[]).map((id) => {
    const cs = id === 'todas' ? todas : [id], { id: _, ...br } = linha('BR', pais.nome, cs);
    return { id, rot: O.formas[id], icone: 'barras', tipo: 'mistura', p: { br, linhas: ufs.map((u) => linha(u.sigla, u.nome, cs)).filter((l) => l.t >= L.minimoHa).sort((a, b) => b.nat - a.nat), legenda, textos: { ...O, cab: P(O.cab, { fim }), aria: P(O.aria, { ini, fim }) } } };
  });
  const cartao = (s: string) => {
    const x = d.lugares[s], hoje = soma(todas.map((c) => x.culturas[c]?.[1])), antes = soma(todas.map((c) => x.culturas[c]?.[0])), gr = hoje >= 1e6, area = soma(x.anos.at(-1));
    const v = (ha: number) => (ha >= 1e6 ? `${nf(1).format(ha / 1e6)} mi ha` : ha >= 1e3 ? `${mil(ha)} mil ha` : `${int(ha)} ha`);
    return { selo: T.anual, numero: gr ? `${nf(1).format(hoje / 1e6)} mi` : int(hoje), rotulo: P(gr ? O.rotulo : O.rotuloPouco, { fim }), titCoracao: O.coracao,
      linhas: todas.map((c) => ({ nome: (L.culturas as any)[c], x: ((x.culturas[c]?.[1] ?? 0) / hoje) * 100 })).filter((c) => c.x > 0).sort((a, b) => b.x - a.x).slice(0, 5).map((c) => ({ nome: c.nome, cor: 'var(--d-lav)', v: `${pct(c.x)}%`, w: c.x })),
      fatos: [{ r: P(O.antes, { ini }), v: v(antes) }, { r: O.parte, v: `${pct((x.anos.at(-1)[kl] / area) * 100)}%` }], fonte };
  };
  const K = L.cresceu, ext = (mi: number) => (mi < 0.001 ? K.menos : mi < 1 ? P(K.mil, { v: nf(0).format(mi * 1000) }) : P(mi < 2 ? K.milhao : K.milhoes, { v: nf(1).format(mi) }));
  const br = d.lugares.BR.culturas, itens = todas.map((c) => ({ id: c, nome: (L.culturas as any)[c], a: br[c][0] / 1e6, b: br[c][1] / 1e6 })).sort((a, b) => b.b - a.b).map((x) => ({ ...x, ra: ext(x.a), rb: ext(x.b) }));
  const pares: Forma = { id: 'cresceu', tipo: 'pares', p: { itens, max: Math.max(...itens.flatMap((x) => [x.a, x.b])), textos: { registros: P(K.corR, { ini }), casas: P(K.corC, { fim }) } } };
  const blocos: Bloco[] = [
    { id: 'origem', titulo: O.titulo, desc: P(O.desc, { ini, fim }), selos: [T.anual], formas, lado: { base: { sobre: O.sobreBR, lugar: pais.nome, ...cartao('BR') }, cartoes: ufs.map((u) => ({ foco: u.sigla, sobre: O.sobre, lugar: u.nome, ...cartao(u.sigla) })) }, nota: `${P(O.nota, { v: L.minimoHa / 1000, fim })} ${fonte}` },
    { id: 'cresceu', titulo: K.titulo, desc: P(K.desc, { ini, fim }), formas: [pares], largo: true, nota: fonte },
    { id: 'conta', titulo: L.conta.titulo, formas: [{ id: 'textos', tipo: 'textos', p: { itens: L.conta.itens } }], largo: true },
  ];
  return { aba: 'lavoura', titulo: L.titulo, descricao: L.descricao, blocos, aviso: L.aviso };
}
