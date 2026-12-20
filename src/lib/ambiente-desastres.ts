// Aba Desastres (rodada 24, tela 7): dados/ambiente/brasil-desastres.json (Atlas Digital de Desastres, Defesa Civil).
// Registro não é todo desastre: nada aqui compara anos nem diz que aumentou. Mortes ficam de fora de propósito (faltam Mariana e Brumadinho no arquivo).
import cfg from '../config/temas/ambiente.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';
import { MESES, MESES_CURTOS, P, T, dataLonga, int, nf, soma } from './ambiente-util';
import type { CtxDesastres, Registro } from './ambiente-cidade';
import type { Bloco, Cartao, Forma, Pagina } from './seguranca';

const D = cfg.desastres, GR = D.grupos;
const grupoDe = Object.fromEntries(GR.flatMap((g) => g.tipos.map((t) => [t, g.id]))) as Record<string, string>;
const ler = (pais: any) => carregarDados<any>('ambiente', pais.arquivos.ambiente.desastres);
const nomesCidades = (pais: any) => carregarDados<any>('geo', pais.arquivos.ambiente.nomesMunicipios).nomes as Record<string, string>;
const cor = (g: string) => `var(--d-${g})`;

export function contextoDesastres(pais: any): CtxDesastres {
  const d = ler(pais);
  const semGrupo = d.tipos.filter((t: string) => !grupoDe[t]);
  if (semGrupo.length) throw new Error(`Desastres: tipo sem grupo em ambiente.json: ${semGrupo.join(', ')}`);
  return { periodo: d.periodo, tipos: d.tipos.map((t: string) => ({ g: grupoDe[t], nome: (D.nomesTipos as any)[t] ?? t })), textos: D.cidade };
}
export const desastresDaUf = (pais: any, codigo: string) => Object.fromEntries(Object.entries<Registro[]>(ler(pais).porMunicipio).filter(([c]) => c.startsWith(codigo)));

export function paginaDesastres(pais: any): Pagina {
  const d = ler(pais), { geo, unidades } = contextoDoPais(pais, 'estado'), nomes = nomesCidades(pais), [ini, fim] = d.periodo;
  const ufs = unidades.map((u: any) => ({ codigo: String(u.codigo), sigla: u.sigla as string, nome: u.nome as string }));
  const fonte = P(cfg.fonte.desastres, { ini, fim, data: dataLonga(d.baixadoEm) }), A = D.assinatura;
  const fechar = (o: Record<string, number>) => {
    const n = soma(Object.values(o)), v = GR.map((g) => soma(g.tipos.map((t) => o[t]))), ord = GR.map((_, i) => i).sort((a, b) => v[b] - v[a]);
    return { n, partes: GR.map((g, i) => ({ g: g.id, nome: g.nome, pct: (v[i] / n) * 100 })), um: GR[ord[0]].id, dois: ((v[ord[0]] - v[ord[1]]) / n) * 100 <= D.empate ? GR[ord[1]].id : null };
  };
  const pct = (v: number) => (v === 0 ? '0' : v < 0.5 ? A.menos : nf(0).format(v));
  const todos: Record<string, number> = {};
  for (const o of Object.values<any>(d.porUF)) for (const [t, n] of Object.entries<number>(o)) todos[t] = (todos[t] ?? 0) + n;
  const br = fechar(todos), porUf = Object.fromEntries(ufs.map((u) => [u.sigla, fechar(d.porUF[u.sigla])]));
  const linhas = [...ufs].sort((a, b) => porUf[b.sigla].partes[0].pct - porUf[a.sigla].partes[0].pct);
  const seg = (f: typeof br) => f.partes.map((p) => ({ g: p.g, w: p.pct, rot: `${p.nome}: ${pct(p.pct)}%` }));
  const legenda = GR.map((g) => ({ id: g.id, nome: g.nome }));
  const assinatura: Forma = { id: 'mistura', rot: A.forma, icone: 'barras', tipo: 'mistura', p: { br: { nome: pais.nome, n: int(br.n), s: seg(br) }, linhas: linhas.map((u) => ({ id: u.sigla, nome: u.nome, n: int(porUf[u.sigla].n), s: seg(porUf[u.sigla]) })), legenda, textos: A } };
  const mapa: Forma = { id: 'mapa', rot: A.mapa, icone: 'mapa', tipo: 'vencedor', p: { geo, ajustes: pais.mapa, legenda, uf: Object.fromEntries(ufs.map((u) => [u.sigla, { a: porUf[u.sigla].um, b: porUf[u.sigla].dois, rot: [porUf[u.sigla].um, porUf[u.sigla].dois].filter(Boolean).map((g) => { const x = porUf[u.sigla].partes.find((p) => p.g === g)!; return `${x.nome} ${pct(x.pct)}%`; }).join(', ') }])), nota: P(A.empate, { n: D.empate }), textos: A } };
  const cartao = (f: typeof br, cods: string[]): Pick<Cartao, 'numero' | 'rotulo' | 'titCoracao' | 'linhas' | 'fatos' | 'fonte' | 'selo'> => {
    const com = cods.filter((c) => d.porMunicipio[c]), top = com.sort((a, b) => d.porMunicipio[b].length - d.porMunicipio[a].length || nomes[a].localeCompare(nomes[b]))[0];
    const mes = Array(12).fill(0) as number[]; for (const c of com) for (const r of d.porMunicipio[c]) mes[r[1] - 1]++;
    return { selo: T.anual, numero: int(f.n), rotulo: P(A.rotulo, { ini, fim }), titCoracao: A.coracao, linhas: f.partes.map((p) => ({ nome: p.nome, cor: cor(p.g), v: pct(p.pct), w: p.pct })),
      fatos: [{ r: A.mes, v: MESES[mes.indexOf(Math.max(...mes))] }, { r: A.municipios, v: P(A.de, { a: int(com.length), b: int(cods.length) }) }, { r: A.cidade, v: `${nomes[top]} (${int(d.porMunicipio[top].length)})` }], fonte };
  };
  const todas = Object.keys(nomes);
  const cartoes: Cartao[] = ufs.map((u) => ({ foco: u.sigla, sobre: A.sobre, lugar: u.nome, ...cartao(porUf[u.sigla], todas.filter((c) => c.startsWith(u.codigo))) }));
  const base: Cartao = { sobre: A.sobreBR, lugar: pais.nome, ...cartao(br, todas) };

  const C = D.cidade, refs = [pais.arquivos.ambiente.cidadeReferencia, pais.arquivos.ambiente.cidadePequena] as string[];
  const cidade: Forma = { id: 'cidade', tipo: 'cidade-desastres', p: { ctx: contextoDesastres(pais), refs: refs.map((c) => ({ nome: nomes[c], regs: d.porMunicipio[c] ?? [] })), legenda, pasta: `/dados/${pais.slug}/ambiente`, textos: { ...T, ...C } } };

  const M = D.meses;
  const meses: Forma = { id: 'meses', tipo: 'meses', p: { curtos: MESES_CURTOS, grupos: GR.map((g) => {
    const v = Array.from({ length: 12 }, (_, m) => soma(g.tipos.map((t) => d.porMes[t]?.[m]))), max = Math.max(...v), k = v.indexOf(max);
    return { id: g.id, nome: g.nome, pico: P(M.pico, { mes: MESES[k] }), aria: P(M.aria, { tipo: g.nome }), v: v.map((x, m) => ({ h: (x / max) * 100, pico: m === k, rot: `${MESES[m]}: ${int(x)}` })) };
  }) } };

  const K = D.casas, casasDe = (t: string) => d.danos[t].casasDanificadas + d.danos[t].casasDestruidas, totCasas = soma(d.tipos.map(casasDe));
  const p100 = (v: number) => (v > 0 && v < 1 ? K.menos : `${nf(0).format(v)}%`);
  const pares = GR.map((g, i) => ({ id: g.id, nome: g.nome, a: br.partes[i].pct, b: (soma(g.tipos.map(casasDe)) / totCasas) * 100 })).map((x) => ({ ...x, ra: p100(x.a), rb: p100(x.b) }));
  const casas: Forma = { id: 'casas', tipo: 'pares', p: { itens: pares, max: Math.max(...pares.flatMap((x) => [x.a, x.b])), textos: K, nota: P(K.total, { r: int(br.n), c: int(totCasas) }) } };

  const blocos: Bloco[] = [
    { id: 'assinatura', titulo: A.titulo, desc: P(A.desc, { ini, fim }), selos: [T.anual], formas: [assinatura, mapa], lado: { base, cartoes }, nota: fonte },
    { id: 'cidade', titulo: C.titulo, desc: P(C.desc, { a: nomes[refs[0]], b: nomes[refs[1]] }), formas: [cidade], largo: true, nota: fonte },
    { id: 'meses', titulo: M.titulo, desc: P(M.desc, { ini, fim }), formas: [meses], largo: true, nota: fonte },
    { id: 'casas', titulo: K.titulo, desc: P(K.desc, { ini, fim }), formas: [casas], largo: true, nota: fonte },
    { id: 'conta', titulo: D.conta.titulo, formas: [{ id: 'textos', tipo: 'textos', p: { itens: D.conta.itens } }], largo: true },
  ];
  return { aba: 'desastres', titulo: D.titulo, descricao: D.descricao, blocos, aviso: D.aviso };
}
