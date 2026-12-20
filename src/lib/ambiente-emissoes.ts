// Aba Emissões (rodada 24, tela 5): dados/ambiente/brasil-emissoes*.json (SEEG). Sempre CO₂ equivalente; bruta e líquida sempre ditas.
// Por pessoa = emissão do último ano ÷ população estimada do IBGE para o mesmo ano. O que a fonte não liga a um estado só entra no Brasil.
import cfg from '../config/temas/ambiente.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';
import { P, T, dataLonga, nf, soma } from './ambiente-util';
import { areas, bruta, porPessoa, quanto, type Gases, type GasesCidade } from './ambiente-emissoes-forma';
import type { Bloco, Cartao, Forma, Pagina } from './seguranca';

const C = cfg.emissoes, ST = C.setores;
const ler = (pais: any) => carregarDados<any>('ambiente', pais.arquivos.ambiente.emissoes);
const lerCidades = (pais: any) => carregarDados<any>('ambiente', pais.arquivos.ambiente.emissoesMunicipios);
const ordemSetores = (d: any) => { const o = ST.map((s) => d.setores.indexOf(s.id.slice(1))); if (o.includes(-1) || o.length !== d.setores.length) throw new Error('Emissões: setores de ambiente.json diferentes do arquivo'); return o as number[]; };
const nomesFontes = (d: any) => d.fontes.map(([id]: [string]) => { const n = (C.fontes as Record<string, string>)[id]; if (!n) throw new Error(`Emissões: fonte sem nome: ${id}`); return n; }) as string[];
const gases = (d: any, s: string, n: string): Gases => { const l = d.lugares[s]; return { n, s: ordemSetores(d).map((k) => l.setores[k]), r: l.remocoes, f: l.fontes }; };
const cidade = (d: any, c: string): GasesCidade => { const m = d.municipios[c]; return { s: ordemSetores(d).map((k) => m.s[k]), r: m.r, f: m.f, p: m.p }; };

// Um estado para o navegador: ano a ano, e as cidades no último ano.
export function emissoesDaUf(pais: any, codigo: string) {
  const d = ler(pais), m = lerCidades(pais), u = contextoDoPais(pais, 'estado').unidades.find((x: any) => String(x.codigo) === codigo)!;
  return { uf: gases(d, u.sigla, u.nome), c: Object.fromEntries(Object.keys(m.municipios).filter((c) => c.startsWith(codigo)).map((c) => [c, cidade(m, c)])) };
}

export function paginaEmissoes(pais: any): Pagina {
  const d = ler(pais), m = lerCidades(pais), [ini, fim] = d.periodo as [number, number], ult = fim - ini, { geo, unidades } = contextoDoPais(pais, 'estado');
  const ufs = unidades.map((u: any) => ({ sigla: u.sigla as string, nome: u.nome as string })), pop = Object.fromEntries(Object.entries<any>(d.lugares).map(([s, l]) => [s, l.pop])) as Record<string, number>, nomes = nomesFontes(d);
  const fonte = P(cfg.fonte.emissoes, { v: d.versao, ini, fim, data: dataLonga(d.baixadoEm) }), fontePop = `${fonte} ${P(cfg.fonte.populacao, { fim })}`;
  const selos = [T.anual, T.estimativa], pct = (v: number) => (v < 1 ? C.menos : nf(0).format(v));
  const lugar = (s: string, nome: string) => {
    const g = gases(d, s, nome), t = bruta(g, ult), r = g.r[ult], f = g.f.map((x) => x[ult]), k = f.indexOf(Math.max(...f));
    return { s, nome, g, t, r, liq: t + r, pp: t / pop[s]!, fonte: nomes[k], ps: ST.map((x, i) => ({ id: x.id, nome: x.nome, v: (g.s[i][ult] / t) * 100 })) };
  };
  const br = lugar('BR', pais.nome), es = ufs.map((u) => lugar(u.sigla, u.nome)), porT = [...es].sort((a, b) => b.t - a.t), porP = [...es].sort((a, b) => b.pp - a.pp);

  // 1) O que mais emite: mapa e mistura.
  const E = C.emite, uf = Object.fromEntries(es.map((e) => { const [a, b] = [...e.ps].sort((x, y) => y.v - x.v), par = a.v - b.v <= C.empate; return [e.s, { a: a.id, b: par ? b.id : null, rot: [a, ...(par ? [b] : [])].map((x) => `${x.nome} ${pct(x.v)}%`).join(', ') }]; }));
  const mapa: Forma = { id: 'mapa', rot: E.mapa, icone: 'mapa', tipo: 'vencedor', p: { geo, ajustes: pais.mapa, legenda: ST, uf, nota: P(E.empate, { n: C.empate }), textos: E } };
  const mist = (e: typeof br) => ({ id: e.s, nome: e.nome, n: quanto(e.t).replace(' t', ''), s: e.ps.map((x) => ({ g: x.id, w: x.v, rot: `${x.nome}: ${pct(x.v)}%` })) });
  const { id: _, ...brm } = mist(br);
  const mistura: Forma = { id: 'mistura', rot: E.forma, icone: 'barras', tipo: 'mistura', p: { br: brm, linhas: [...es].sort((a, b) => b.ps[0].v - a.ps[0].v).map(mist), legenda: ST, textos: E } };
  const cartao = (e: typeof br) => ({
    selo: T.estimativa, numero: quanto(e.t), rotulo: P(E.rotulo, { fim, fonte: e.fonte.toLowerCase() }), titCoracao: E.coracao,
    linhas: [...e.ps].sort((a, b) => b.v - a.v).map((x) => ({ nome: x.nome, cor: `var(--d-${x.id})`, v: pct(x.v), w: x.v })),
    fatos: [{ r: E.remocoes, v: quanto(-e.r) }, { r: E.liquida, v: quanto(e.liq) }, { r: E.pessoa, v: porPessoa(e.t, pop[e.s]) },
      ...(e.s === 'BR' ? [] : [{ r: E.pessoaBR, v: porPessoa(br.t, pop.BR) }, { r: E.posicao, v: P(E.de, { p: porT.indexOf(e) + 1, n: es.length }) }])], fonte: fontePop,
  });
  const cartoes: Cartao[] = es.map((e) => ({ foco: e.s, sobre: E.sobre, lugar: e.nome, ...cartao(e) })) as Cartao[];

  // 2) Bruta para um lado, remoções para o outro, saldo no traço.
  const B = C.saldo, esq = Math.max(...es.map((e) => -e.r)), dir = Math.max(...es.map((e) => e.t)), larg = esq + dir, w = (v: number) => +((v / larg) * 100).toFixed(3);
  const tiram = es.filter((e) => e.liq < 0).sort((a, b) => a.liq - b.liq).map((e) => e.nome), lista = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} e ${xs.at(-1)}` : xs[0]);
  const saldo: Forma = { id: 'saldo', tipo: 'saldo', p: { zero: w(esq), limite: 12, legenda: ST, textos: { ...T, ...B }, linhas: porT.map((e) => ({ id: e.s, nome: e.nome, rem: w(-e.r), seg: e.g.s.map((x, k) => ({ g: ST[k].id, w: w(x[ult]) })), liq: w(esq + e.liq), n: quanto(e.liq).replace(' t', ''), aria: P(B.aria, { lugar: e.nome, t: quanto(e.t), r: quanto(-e.r), l: quanto(e.liq) }) })) } };

  // 3) Ano a ano, com o player.
  const Q = C.tempo;
  const tempo: Forma = { id: 'tempo', tipo: 'gases', p: { br: br.g, ini, fim, ufs, setores: ST, fontes: d.fontes.map(([, s]: string[], k: number) => ({ nome: nomes[k], g: `e${s}` })), pasta: `/dados/${pais.slug}/ambiente`, textos: { ...T, ...Q } } };

  // 4) Total e por pessoa.
  const O = C.posicoes, pos: Forma = { id: 'posicoes', tipo: 'posicoes', p: { n: es.length, textos: O, linhas: porT.map((e, i) => ({ id: e.s, nome: e.nome, g: [...e.ps].sort((a, b) => b.v - a.v)[0].id, i, j: porP.indexOf(e), t: quanto(e.t).replace(' t', ''), p: porPessoa(e.t, pop[e.s]) })), direita: porP.map((e) => ({ id: e.s, nome: e.nome, p: porPessoa(e.t, pop[e.s]) })) } };

  // 5) Cidade.
  const D = C.cidade, nomesM = carregarDados<any>('geo', pais.arquivos.ambiente.nomesMunicipios).nomes as Record<string, string>;
  const refs = [pais.arquivos.ambiente.cidadeReferencia, pais.arquivos.ambiente.cidadePequena] as string[], fBR = br.g.f.map((x) => x[ult]), kBR = fBR.indexOf(Math.max(...fBR));
  const cid: Forma = { id: 'cidade', tipo: 'cidade-gases', p: { pasta: `/dados/${pais.slug}/ambiente`, textos: { ...T, ...D }, ctx: { setores: ST.map(({ id, nome }) => ({ id, nome })), fontes: nomes, T: { ...D, semDado: T.semDado, menos: C.menos } }, refs: [...refs.map((c) => ({ nome: nomesM[c], c: cidade(m, c) })), { nome: pais.nome, c: { s: br.g.s.map((x) => x[ult]), r: br.r, f: [kBR, fBR[kBR]], p: pop.BR } }] } };

  const blocos: Bloco[] = [
    { id: 'emite', titulo: E.titulo, desc: P(E.desc, { fim }), selos, formas: [mapa, mistura], lado: { base: { sobre: E.sobreBR, lugar: pais.nome, ...cartao(br) } as any, cartoes }, nota: `${P(E.nota, { v: quanto(soma(d.lugares.NA.setores.map((x: number[]) => x[ult]))) })} ${fontePop}` },
    { id: 'saldo', titulo: B.titulo, desc: `${P(B.desc, { fim })}${tiram.length ? ` ${P(tiram.length > 1 ? B.tiram : B.tira, { n: tiram.length, ufs: lista(tiram) })}` : ''}`, formas: [saldo], largo: true, nota: `${B.nota} ${fonte}` },
    { id: 'tempo', titulo: Q.titulo, desc: P(Q.desc, { ini, fim }), formas: [tempo], largo: true, nota: `${P(Q.nota, { ini })} ${fonte}` },
    { id: 'posicoes', titulo: O.titulo, desc: P(O.desc, { fim }), formas: [pos], largo: true, nota: fontePop },
    { id: 'cidade', titulo: D.titulo, desc: P(D.desc, { fim, a: nomesM[refs[0]], b: nomesM[refs[1]] }), formas: [cid], largo: true, nota: `${D.nota} ${fontePop}` },
    { id: 'conta', titulo: C.conta.titulo, formas: [{ id: 'textos', tipo: 'textos', p: { itens: C.conta.itens } }], largo: true },
  ];
  return { aba: 'emissoes', titulo: C.titulo, descricao: P(C.descricao, { ini, fim }), blocos, aviso: C.aviso };
}
