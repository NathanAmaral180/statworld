// Abas Áreas protegidas (CNUC) e Bichos ameaçados (as duas listas oficiais), da tela 8 da rodada 24.
// As áreas se sobrepõem: nunca somar hectares. Só existem no cadastro as unidades de hoje (as extintas não aparecem).
import cfg from '../config/temas/ambiente.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';
import { MESES, P, T, area, dataLonga, int, nf } from './ambiente-util';
import type { Area, CtxAreas } from './ambiente-cidade';
import type { Bloco, Cartao, Forma, Pagina } from './seguranca';

const A = cfg.protecao, E = cfg.especies;
type Uc = [nome: string, cat: number, esfera: string, ano: number, ha: number, mar: number, ufs: string[]];
const ler = (pais: any) => carregarDados<any>('ambiente', pais.arquivos.ambiente.areasProtegidas);
// O cadastro traz os nomes em MAIÚSCULAS.
const MIUDAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'na', 'no', 'nas', 'nos', 'a', 'o', 'à', 'ao', 'com', 'para', 'por']);
const SIGLAS = /^(apa|rppn|rppne|arie|rds|rebio|mona|pnm|pnmc|rvs|rmbh|brf|cvn|uhe|[ivx]{2,}|v)$/;
const palavra = (p: string) => p.replace(/\p{L}+/gu, (x) => (SIGLAS.test(x) ? x.toUpperCase() : x[0].toUpperCase() + x.slice(1))).replace(/^D(?=['´’])/, 'd');
export const nomeProprio = (s: string) => s.toLowerCase().replace(/^area /, 'área ').split(' ').map((p, i) => (i > 0 && MIUDAS.has(p) ? p : palavra(p))).join(' ');

export const contextoAreas = (pais: any): CtxAreas => ({ categorias: ler(pais).categorias, textos: A.cidade });
const daCidade = (d: any, c: string): Area[] => (d.porMunicipio[c] ?? []).map((k: number) => { const u = d.unidades[k] as Uc; return [nomeProprio(u[0]), u[1], u[2], u[3], u[4]]; });
export const areasDaUf = (pais: any, codigo: string) => { const d = ler(pais); return Object.fromEntries(Object.keys(d.porMunicipio).filter((c) => c.startsWith(codigo)).map((c) => [c, daCidade(d, c)])); };

export function paginaAreas(pais: any): Pagina {
  const d = ler(pais), U = d.unidades as Uc[], { geo, unidades } = contextoDoPais(pais, 'estado');
  const ufs = unidades.map((u: any) => ({ sigla: u.sigla as string, nome: u.nome as string }));
  const nomes = carregarDados<any>('geo', pais.arquivos.ambiente.nomesMunicipios).nomes as Record<string, string>;
  const [ra, rm] = d.referencia.split('-').map(Number), ref = `${MESES[rm - 1]} de ${ra}`, fonte = P(cfg.fonte.cnuc, { ref, data: dataLonga(d.baixadoEm) });
  const integral = (u: Uc) => d.categorias[u[1]].grupo === 'integral', conta = (xs: Uc[], f: (u: Uc) => boolean) => xs.filter(f).length;

  // 1) Nascendo, ano a ano.
  const N = A.nascer, ini = Math.min(...U.map((u) => u[3])), n = ra - ini;
  const anos = Array.from({ length: n + 1 }, (_, i) => {
    const a = ini + i, ate = U.filter((u) => u[3] <= a), novas = U.filter((u) => u[3] === a), maior = [...novas].sort((x, y) => y[4] - x[4])[0], pi = conta(ate, integral);
    return { ano: a, v: ate.length, pi, total: int(ate.length), rotulo: a === ra ? P(N.rotuloFim, { ref }) : P(N.rotulo, { ano: a }), integral: int(pi), uso: int(ate.length - pi), w: (pi / ate.length) * 100,
      fed: int(conta(ate, (u) => u[2] === 'Federal')), est: int(conta(ate, (u) => u[2] === 'Estadual')), mun: int(conta(ate, (u) => u[2] === 'Municipal')), novas: novas.length ? int(novas.length) : N.nenhuma, maior: maior ? nomeProprio(maior[0]) : '–' };
  });
  const topo = U.length * 1.04, x = (i: number) => ((i / n) * 1000).toFixed(1), y = (v: number) => (340 - (v / topo) * 340).toFixed(1);
  const cima = anos.map((a, i) => `${x(i)} ${y(a.v)}`), meio = anos.map((a, i) => `${x(i)} ${y(a.pi)}`);
  const nascer: Forma = { id: 'nascer', tipo: 'nascer', p: {
    anos: anos.map(({ v, pi, ...a }) => a), uso: `M${cima.join('L')}L${[...meio].reverse().join('L')}Z`, integral: `M${meio.join('L')}L1000 340L0 340Z`,
    marcas: anos.map((a, i) => ({ a: a.ano, x: (i / n) * 100 })).filter((m, i) => i === 0 || i === n || (m.a % 20 === 0 && i > 8 && i < n - 8)), lugar: pais.nome, aria: P(N.aria, { ini, fim: ra }), nota: P(N.nota, { ano: ra, ref }), textos: { ...T, ...N, gi: A.integral, gu: A.uso },
  } };

  // 2) Os tipos.
  const TP = A.tipos, cont = d.categorias.map((c: any, k: number) => ({ nome: c.nome, grupo: c.grupo, n: conta(U, (u) => u[1] === k), txt: (TP.itens as any)[c.nome] ?? '' })).sort((a: any, b: any) => b.n - a.n), mx = cont[0].n;
  const tipos: Forma = { id: 'tipos', tipo: 'tipos', p: { aria: TP.aria, colunas: [['integral', A.integral, TP.integralTxt], ['uso', A.uso, TP.usoTxt]].map(([g, nome, txt]) => ({ g, nome, txt, n: int(conta(U, (u) => integral(u) === (g === 'integral'))), itens: cont.filter((c: any) => c.grupo === g).map((c: any) => ({ ...c, n: int(c.n), w: (c.n / mx) * 100 })) })) } };

  // 3) Os tamanhos: de 10 em 10 vezes.
  const Z = A.tamanhos, faixa = (ha: number) => (ha <= 10 ? 0 : Math.min(6, Math.ceil(Math.log10(ha)) - 1)), col = Z.classes.map((rot, k) => { const xs = U.filter((u) => faixa(u[4]) === k), pi = conta(xs, integral); return { rot, n: xs.length, t: int(xs.length), pi, r: `${rot} ha: ${int(pi)} (${A.integral.toLowerCase()}), ${int(xs.length - pi)} (${A.uso.toLowerCase()})` }; });
  const mc = Math.max(...col.map((c) => c.n)), ord = U.map((u) => u[4]).sort((a, b) => a - b), med = (ord[Math.floor((ord.length - 1) / 2)] + ord[Math.ceil((ord.length - 1) / 2)]) / 2;
  const cref = pais.arquivos.ambiente.cidadeReferencia as string, vezes = Math.floor(10000 / area(pais, 'municipios')[cref]!);
  const tamanhos: Forma = { id: 'tamanhos', tipo: 'tamanhos', p: { aria: Z.aria, eixo: Z.eixo, col: col.map((c) => ({ ...c, hp: (c.pi / mc) * 100, hu: ((c.n - c.pi) / mc) * 100 })), textos: { gi: A.integral, gu: A.uso } } };

  // 4) Onde ficam.
  const O = A.onde, de = (s: string) => U.filter((u) => u[6].includes(s));
  const vals = Object.fromEntries(ufs.map((u) => [u.sigla, de(u.sigla).length]));
  const cartao = (xs: Uc[]) => {
    const m = [...xs].sort((a, b) => b[4] - a[4]).slice(0, 5);
    return { selo: T.anual, numero: int(xs.length), rotulo: O.rotulo, titCoracao: O.coracao, linhas: m.map((u) => ({ nome: nomeProprio(u[0]), cor: integral(u) ? 'var(--p-int)' : 'var(--p-uso)', v: u[4] < 1 ? O.menos : int(u[4]), w: (u[4] / m[0][4]) * 100 })), fonte };
  };
  const divide = (xs: Uc[]) => [{ r: A.integral, v: int(conta(xs, integral)) }, { r: A.uso, v: int(conta(xs, (u) => !integral(u))) }];
  const cartoes: Cartao[] = ufs.map((u) => ({ foco: u.sigla, sobre: O.sobre, lugar: u.nome, ...cartao(de(u.sigla)), fatos: [...divide(de(u.sigla)), { r: O.posicao, v: P(O.de, { p: 1 + ufs.filter((o) => vals[o.sigla] > vals[u.sigla]).length, n: ufs.length }) }] }));
  const base: Cartao = { sobre: O.sobreBR, lugar: pais.nome, ...cartao(U), fatos: divide(U) };
  const rot = Object.fromEntries(ufs.map((u) => [u.sigla, int(vals[u.sigla])]));
  const vs = Object.values(vals).sort((a, b) => a - b), cortes = [1, 2, 3, 4, 5].map((k) => vs[Math.floor((k / 6) * vs.length)]), L = cfg.fogo.aneis;
  const legenda = [...cortes.map((c, i) => ({ classe: 'c' + i, rot: i === 0 ? P(L.ate, { v: int(c) }) : P(L.entre, { a: int(cortes[i - 1] + 1), b: int(c) }) })), { classe: 'c5', rot: P(L.mais, { v: int(cortes.at(-1)) }) }];

  // 5) Na sua cidade.
  const refs = [cref, pais.arquivos.ambiente.cidadePequena as string], C = A.cidade;
  const cidade: Forma = { id: 'cidade', tipo: 'cidade-areas', p: { ctx: contextoAreas(pais), refs: refs.map((c) => ({ nome: nomes[c], areas: daCidade(d, c) })), pasta: `/dados/${pais.slug}/ambiente`, textos: { ...T, ...C, gi: A.integral, gu: A.uso } } };

  const blocos: Bloco[] = [
    { id: 'nascer', titulo: N.titulo, desc: P(N.desc, { ini }), formas: [nascer], largo: true, nota: fonte },
    { id: 'tipos', titulo: TP.titulo, desc: TP.desc, formas: [tipos], largo: true, nota: `${fonte} ${TP.nota}` },
    { id: 'tamanhos', titulo: Z.titulo, desc: P(Z.desc, { med: nf(0).format(med), n: int(col[6].n), x: vezes, cidade: nomes[cref] }), formas: [tamanhos], largo: true, nota: `${fonte} ${Z.nota}` },
    { id: 'onde', titulo: O.titulo, desc: P(O.desc, { ref }), selos: [T.anual], lado: { base, cartoes }, nota: `${fonte} ${O.nota}`, formas: [
      { id: 'barras', rot: T.barras, icone: 'barras', tipo: 'barras', p: { itens: ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: vals[u.sigla], rot: rot[u.sigla] })), limite: 10, aria: O.aria, textos: { semDado: T.semDado, verTodos: T.verTodos, mostrarMenos: T.mostrarMenos } } },
      { id: 'mapa', rot: T.mapa, icone: 'mapa', tipo: 'mapa', p: { geo, mapa: pais.mapa, valores: vals, rotulos: rot, cortes, legenda, aria: O.aria } },
    ] },
    { id: 'cidade', titulo: C.titulo, desc: C.desc, formas: [cidade], largo: true, nota: fonte },
  ];
  return { aba: 'areas-protegidas', titulo: A.titulo, descricao: A.descricao, blocos, aviso: A.aviso };
}

export function paginaEspecies(pais: any): Pagina {
  const d = carregarDados<any>('ambiente', pais.arquivos.ambiente.especies), n = int(d.especies.length), K = E.pontos;
  const fonte = P(cfg.fonte.especies, { listas: d.listas.map((l: any) => l.nome).join(' e '), data: dataLonga(d.baixadoEm) });
  const ordem = E.riscos.map((r) => r.id), grupos = d.grupos.map((g: string) => (E.grupos as any)[g] ?? g), ri = (x: any[]) => ordem.indexOf(x[2]);
  if (d.especies.some((x: any[]) => ri(x) < 0)) throw new Error('Bichos: risco sem texto em ambiente.json.');
  // Na tela, o risco mais grave vem primeiro.
  const especies = d.especies.map((x: any[]) => [x[0], x[1], ri(x)]).sort((a: any[], b: any[]) => a[1] - b[1] || b[2] - a[2] || String(a[0]).localeCompare(String(b[0])));
  const pontos: Forma = { id: 'pontos', tipo: 'bichos', p: { especies, grupos, riscos: E.riscos.map(({ id, cor, nome }) => ({ id, cor, nome, n: int(d.especies.filter((x: any[]) => x[2] === id).length) })), textos: { ...K, semDado: T.semDado } } };
  const X = E.extintas;
  const blocos: Bloco[] = [
    { id: 'pontos', titulo: K.titulo, desc: P(K.desc, { n }), formas: [pontos], largo: true, nota: fonte },
    { id: 'riscos', titulo: E.significa.titulo, formas: [{ id: 'textos', tipo: 'textos', p: { itens: E.riscos } }], largo: true, nota: E.significa.nota },
    { id: 'extintas', titulo: X.titulo, desc: P(X.desc, { n: int(d.extintas.length) }), formas: [{ id: 'textos', tipo: 'extintas', p: { itens: d.extintas.map((x: any[]) => ({ nome: x[0], txt: `${grupos[x[1]]} · ${(X as any)[x[2]]}` })) } }], largo: true, nota: fonte },
  ];
  return { aba: 'especies', titulo: E.titulo, descricao: P(E.descricao, { n }), blocos, aviso: E.aviso };
}
