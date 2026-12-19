// Tema Meio ambiente (design da rodada 24, design/rodada-24-meio-ambiente/). Cada aba é uma lista de blocos
// "pergunta + forma(s) + fonte", como em Transporte, a partir de dados/ambiente/ e dos textos de src/config/temas/ambiente.json.
// Nenhum número é escrito aqui. Sem dado = null ("sem dado" na tela), nunca zero; mês que ainda não chegou também é null.
import cfg from '../config/temas/ambiente.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';
import type { Bloco, Cartao, Forma, Pagina } from './seguranca';

const T = cfg.textos;
const nf = (d = 0) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const int = (v: number | null | undefined) => (v == null || !isFinite(v) ? T.semDado : nf(0).format(v));
const num = (v: number | null | undefined, d = 1) => (v == null || !isFinite(v) ? T.semDado : nf(d).format(v));
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const dataLonga = (s: string) => { const [a, m, d] = s.slice(0, 10).split('-'); return `${+d} de ${MESES[+m - 1]} de ${a}`; };
const diaMes = (s: string) => { const [, m, d] = s.split('-'); return `${+d} de ${MESES[+m - 1]}`; };
const P = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? `{${k}}`));
const soma = (xs: (number | null | undefined)[]) => xs.reduce<number>((s, v) => s + (v ?? 0), 0);
const classe = (v: number, cortes: number[]) => { const i = cortes.findIndex((c) => v <= c); return (i === -1 ? cortes.length : i) + 1; };
const area = (pais: any, nivel: 'estados' | 'municipios') =>
  carregarDados<any>('demografia', nivel === 'estados' ? pais.arquivos.demografia.estado : pais.arquivos.ambiente.areaMunicipios).indicadores.area.valores as Record<string, number | null>;

// ---------- Fogo ----------
function paginaFogo(pais: any): Pagina {
  const F = cfg.fogo, { geo, unidades } = contextoDoPais(pais, 'estado');
  const ufs = unidades.map((u: any) => ({ codigo: String(u.codigo), sigla: u.sigla as string, nome: u.nome as string }));
  const q = carregarDados<any>('ambiente', pais.arquivos.ambiente.queimadas);
  const nomes = carregarDados<any>('geo', pais.arquivos.ambiente.nomesMunicipios).nomes as Record<string, string>;
  const km2 = area(pais, 'estados');
  const anos = q.anos as number[], ini = anos[0], fim = anos.at(-1)!, atual = q.anoAtual as number;
  const n = q.mesesAtual as number;
  // Último mês ainda incompleto? (a última data não é o último dia do mês)
  const [ay, am, ad] = (q.ultimaData as string).split('-').map(Number);
  const incompleto = ad < new Date(Date.UTC(ay, am, 0)).getUTCDate();
  const fechados = incompleto ? n - 1 : n; // meses completos do ano atual
  const ate = diaMes(q.ultimaData);
  const doAno = (o: any, a: number): (number | null)[] => Array.from({ length: 12 }, (_, m) => (a === atual && m >= n ? null : o[a]?.[m] ?? 0));
  const br: Record<number, (number | null)[]> = {};
  for (const a of [...anos, atual]) br[a] = Array.from({ length: 12 }, (_, m) => (a === atual && m >= n ? null : soma(ufs.map((u) => q.porUF[u.sigla]?.[a]?.[m]))));
  const fonte = P(cfg.fonte.focos, { ate: dataLonga(q.ultimaData), data: dataLonga(q.baixadoEm) });

  // 1) Anéis: um por ano.
  const A = F.aneis, cA = cfg.cortes.aneis;
  const mediaAno = soma(anos.map((a) => soma(br[a]))) / anos.length;
  const R0 = 76, R1 = 300, N = anos.length + 1, dr = (R1 - R0) / N;
  const arco = (r1: number, r2: number, a1: number, a2: number) => {
    const p = (r: number, a: number) => `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
    return `M${p(r2, a1)}A${r2.toFixed(1)} ${r2.toFixed(1)} 0 0 1 ${p(r2, a2)}L${p(r1, a2)}A${r1.toFixed(1)} ${r1.toFixed(1)} 0 0 0 ${p(r1, a1)}Z`;
  };
  const aneisAnos = [...anos, atual].map((a, i) => {
    const vals = br[a], completos = vals.map((v, m) => ({ v, m })).filter((x) => x.v != null && (a !== atual || x.m < fechados)) as { v: number; m: number }[];
    const forte = completos.reduce((x, y) => (y.v > x.v ? y : x)), calmo = completos.reduce((x, y) => (y.v < x.v ? y : x));
    const max = Math.max(...vals.map((v) => v ?? 0));
    return {
      ano: a, r1: R0 + i * dr + 0.5, r2: R0 + (i + 1) * dr - 0.5, total: int(soma(vals)),
      rotulo: a === atual ? P(A.rotuloParcial, { ano: a, ate }) : P(A.rotulo, { ano: a }),
      centro: a === atual ? P(A.centroParcial, { ate }) : A.centro,
      forte: `${MESES[forte.m]}, ${int(forte.v)}`, calmo: `${MESES[calmo.m]}, ${int(calmo.v)}`,
      meses: vals.map((v, m) => ({ h: v == null ? null : Math.round((v / max) * 1000) / 10, ext: m === forte.m || m === calmo.m, rot: `${MESES[m]}: ${v == null ? T.semDado : int(v)}` })),
      fatias: vals.map((v, m) => ({
        d: arco(R0 + i * dr + 0.5, R0 + (i + 1) * dr - 0.5, (m / 12) * 2 * Math.PI + 0.012, ((m + 1) / 12) * 2 * Math.PI - 0.012),
        cor: v == null ? null : classe(v, cA), apur: v == null || (a === atual && m >= fechados),
        rot: `${MESES[m]} de ${a}: ${v == null ? T.semDado : int(v)}${a === atual && m === fechados && v != null ? ` (${A.apuracao})` : ''}`,
      })),
    };
  });
  const faixas = (c: number[], d: number) => [P(A.ate, { v: num(c[0], d) }), ...c.slice(1).map((v, i) => P(A.entre, { a: num(c[i], d), b: num(v, d) })), P(A.mais, { v: num(c.at(-1), d) })];
  const aneis: Forma = { id: 'aneis', tipo: 'aneis', p: {
    anos: aneisAnos, inicial: anos.length - 1, r: [R0, R1], meses: MESES_CURTOS, legenda: faixas(cA, 0), textos: { ...T, ...A, lugar: pais.nome, media: P(A.media, { ini, fim }) },
    media: int(mediaAno), aria: P(A.aria, { ini, fim: atual }), temApuracao: incompleto,
  } };

  // 2) Calendário estado × mês, por 1.000 km².
  const C = F.calendario, cC = cfg.cortes.calendario;
  const porKm = (uf: string, v: number | null) => (v == null || !km2[uf] ? null : (v / km2[uf]!) * 1000);
  const media = (uf: string) => Array.from({ length: 12 }, (_, m) => soma(anos.map((a) => q.porUF[uf]?.[a]?.[m])) / anos.length);
  const pico = (vals: (number | null)[]) => vals.reduce((x: number, v, m) => ((v ?? -1) > (vals[x] ?? -1) ? m : x), 0);
  // Ordem: o mês de pico da média; no empate, o centro dos três meses em volta do pico.
  const centro = (v: number[]) => { const p = pico(v), a = v[(p + 11) % 12], b = v[(p + 1) % 12]; return p + (b - a) / (a + v[p] + b || 1); };
  const ordem = [...ufs].sort((a, b) => pico(media(a.sigla)) - pico(media(b.sigla)) || centro(media(a.sigla)) - centro(media(b.sigla)));
  const modos = [
    { id: 'media', rot: P(C.media, { ini, fim }), de: media, nota: '' },
    { id: 'fim', rot: String(fim), de: (uf: string) => doAno(q.porUF[uf] ?? {}, fim), nota: '' },
    { id: 'atual', rot: String(atual), de: (uf: string) => doAno(q.porUF[uf] ?? {}, atual), nota: incompleto ? P(C.parcial, { mes: MESES[n - 1], ano: atual, ate }) : '' },
  ].map((m) => ({ id: m.id, rot: m.rot, nota: m.nota, apur: m.id === 'atual' && incompleto ? n - 1 : null, uf: Object.fromEntries(ufs.map((u) => {
    const bruto = m.de(u.sigla), v = bruto.map((x) => porKm(u.sigla, x));
    return [u.sigla, { c: v.map((x) => (x == null ? 0 : classe(x, cC))), r: v.map((x, i) => (x == null ? T.semDado : bruto[i] === 0 ? T.nenhum : x < 0.05 ? `menos de ${num(0.1)}` : num(x))), p: soma(bruto) > 0 ? pico(v) : null }];
  })) }));
  const somaMes = Array.from({ length: 12 }, (_, m) => soma(ufs.map((u) => media(u.sigla)[m])));
  const calendario: Forma = { id: 'calendario', tipo: 'calendario', p: {
    modos, ufs: ordem, geo, mes: pico(somaMes), meses: MESES, curtos: MESES_CURTOS, legenda: faixas(cC, 1), textos: { ...T, ...C }, ajustes: pais.mapa,
  } };

  // 3) A soma desde janeiro.
  const AC = F.acumulado;
  const ac = (v: (number | null)[]) => { let s = 0; return v.filter((x) => x != null).map((x) => (s += x as number)); };
  const antigos = anos.map((a) => ac(br[a])), cada = (f: (xs: number[]) => number) => Array.from({ length: 12 }, (_, m) => f(antigos.map((x) => x[m])));
  const mediaAc = cada((xs) => soma(xs) / xs.length), atualAc = ac(br[atual]);
  const acumulado: Forma = { id: 'acumulado', tipo: 'acumulado', p: {
    meses: MESES_CURTOS, ano: atual, atual: atualAc, min: cada((x) => Math.min(...x)), max: cada((x) => Math.max(...x)), media: mediaAc, parcial: incompleto,
    aria: P(AC.aria, { ano: atual, ini, fim }), rotFaixa: P(AC.faixa, { ini, fim }), rotMedia: P(AC.media, { ini, fim }), rotApuracao: AC.apuracao,
    fora: fechados > 0 ? P(AC.fora, { mes: MESES[fechados - 1], v: int(atualAc[fechados - 1]), ano: atual, m: int(mediaAc[fechados - 1]), ini, fim }) : undefined,
  } };

  // 4) Focos para o tamanho do estado, com o cartão de cada um.
  const D = F.densidade, tot = (uf: string) => soma(q.porUF[uf]?.[fim] ?? []), dens = (uf: string) => porKm(uf, tot(uf));
  const brTot = soma(br[fim]), brDens = porKm('BR', brTot)!;
  const rank = [...ufs].sort((a, b) => (dens(b.sigla) ?? -1) - (dens(a.sigla) ?? -1)).map((u) => u.sigla);
  const linhas = (xs: { nome: string; v: number }[]) => xs.map((x) => ({ nome: x.nome, cor: 'var(--f4)', v: int(x.v), w: (x.v / (xs[0]?.v || 1)) * 100 }));
  const fonteCard = `${fonte} ${cfg.fonte.area}`;
  const cartoes: Cartao[] = ufs.map((u) => {
    const cid = Object.entries<any>(q.porMunicipio).filter(([c, v]) => c.startsWith(u.codigo) && v[fim]).map(([c, v]) => ({ nome: nomes[c] ?? c, v: v[fim] as number })).sort((a, b) => b.v - a.v || a.nome.localeCompare(b.nome)).slice(0, 5);
    return { foco: u.sigla, selo: T.anual, sobre: D.sobre, lugar: u.nome, numero: int(tot(u.sigla)), rotulo: P(D.rotulo, { ano: fim }), titCoracao: P(D.coracao, { ano: fim }), linhas: linhas(cid),
      fatos: [{ r: D.porKm, v: num(dens(u.sigla)) }, { r: D.mes, v: MESES[pico(media(u.sigla))] }, { r: D.posicao, v: P(D.de, { p: rank.indexOf(u.sigla) + 1, n: ufs.length }) }], fonte: fonteCard };
  });
  const biomas = Object.entries<any>(q.porBioma).map(([nome, v]) => ({ nome, v: soma(v[fim] ?? []) })).filter((b) => b.v > 0).sort((a, b) => b.v - a.v);
  const baseBR: Cartao = { selo: T.anual, sobre: D.sobreBR, lugar: pais.nome, numero: int(brTot), rotulo: P(D.rotulo, { ano: fim }), titCoracao: P(D.coracaoBR, { ano: fim }), linhas: linhas(biomas),
    fatos: [{ r: D.porKm, v: num(brDens) }, { r: D.mes, v: MESES[pico(somaMes)] }, { r: P(A.media, { ini, fim }), v: int(mediaAno) }], fonte: fonteCard };
  const vals = Object.fromEntries(ufs.map((u) => [u.sigla, dens(u.sigla)])), rot = Object.fromEntries(ufs.map((u) => [u.sigla, num(dens(u.sigla))]));
  const ord = Object.values(vals).filter((v): v is number => v != null).sort((a, b) => a - b), cortes = [1, 2, 3, 4, 5].map((k) => ord[Math.floor((k / 6) * ord.length)]);
  const legenda = [...cortes.map((c, i) => ({ classe: 'c' + i, rot: i === 0 ? P(A.ate, { v: num(c) }) : P(A.entre, { a: num(cortes[i - 1]), b: num(c) }) })), { classe: 'c5', rot: P(A.mais, { v: num(cortes.at(-1)) }) }];
  const aria = P(D.aria, { ano: fim });

  const blocos: Bloco[] = [
    { id: 'aneis', titulo: A.titulo, desc: P(A.desc, { ini, fim: atual }), formas: [aneis], largo: true, nota: fonte },
    { id: 'calendario', titulo: C.titulo, desc: C.desc, formas: [calendario], largo: true, nota: `${fonte} ${cfg.fonte.area}` },
    { id: 'acumulado', titulo: P(AC.titulo, { ano: atual }), desc: P(AC.desc, { ini, fim }), formas: [acumulado], largo: true, nota: fonte },
    { id: 'densidade', titulo: D.titulo, desc: P(D.desc, { ano: fim }), selos: [T.anual], nota: `${fonte} ${cfg.fonte.area}`, lado: { base: baseBR, cartoes }, formas: [
      { id: 'barras', rot: T.barras, icone: 'barras', tipo: 'barras', p: { itens: ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: vals[u.sigla], rot: rot[u.sigla] })), referencia: { nome: pais.nome, v: brDens, rot: num(brDens) }, limite: 10, aria, textos: { semDado: T.semDado, verTodos: T.verTodos, mostrarMenos: T.mostrarMenos } } },
      { id: 'mapa', rot: T.mapa, icone: 'mapa', tipo: 'mapa', p: { geo, mapa: pais.mapa, valores: vals, rotulos: rot, cortes, legenda, aria } },
    ] },
  ];
  return { aba: 'fogo', titulo: F.titulo, descricao: F.descricao, blocos, aviso: F.aviso };
}

// ---------- Desmatamento ----------
function paginaDesmatamento(pais: any): Pagina {
  const D = cfg.desmatamento, { unidades } = contextoDoPais(pais, 'estado');
  const nomeUf = Object.fromEntries(unidades.map((u: any) => [u.sigla, u.nome])) as Record<string, string>;
  const d = carregarDados<any>('ambiente', pais.arquivos.ambiente.desmatamento), al = d.amazoniaLegal;
  const anos = al.anos as number[], ini = anos[0], fim = anos.at(-1)!, siglas = Object.keys(al.porUF), total = al.total as number[];
  const est = new Set<number>(al.estimativa), A = D.anos;
  const fonte = P(cfg.fonte.prodes, { ano: fim, data: dataLonga(d.baixadoEm) });
  const max = Math.max(...total), iMax = total.indexOf(max);
  // O menor ano entre os já fechados (a estimativa ainda pode mudar).
  const iMin = total.reduce((m, v, i) => (!est.has(anos[i]) && (m < 0 || v < total[m]) ? i : m), -1);
  const km = (v: number | null) => (v == null ? T.semDado : v < 1 && v > 0 ? 'menos de 1' : int(v));
  const lista = anos.map((a, i) => {
    const uf = siglas.map((s) => ({ nome: nomeUf[s], v: al.porUF[s][i] as number | null })).sort((x, y) => (y.v ?? -1) - (x.v ?? -1)), topo = uf[0].v || 1;
    return { ano: a, v: total[i], h: (total[i] / max) * 100, total: int(total[i]), est: est.has(a), rotulo: P(A.rotulo, { ano: a }), antes: i ? `${int(total[i - 1])} ${T.km2}` : A.primeiro,
      ufs: uf.map((u) => ({ nome: u.nome, v: km(u.v), w: Math.round(((u.v ?? 0) / topo) * 1000) / 10 })) };
  });
  // Dois anos seguidos com valores iguais em todos os estados: avisar (é assim no arquivo do INPE).
  const iguais = anos.findIndex((_, i) => i > 0 && siglas.every((s) => al.porUF[s][i] === al.porUF[s][i - 1]));
  const meses = [...Array(24).keys()].map((m) => ({ m: MESES_CURTOS[m % 12][0].toUpperCase(), on: m >= 7 && m < 19 }));
  const porAno: Forma = { id: 'prodes', tipo: 'prodes', p: {
    anos: lista, marcas: anos.map((a, i) => ({ a, x: ((i + 0.5) / anos.length) * 100 })).filter((x, i) => i === 0 || i === anos.length - 1 || (x.a % 10 === 0 && i > 3 && i < anos.length - 4)),
    meses, textos: { ...T, ...A, sobre: P(A.sobre, { n: siglas.length }), calTexto: P(A.calTexto, { ano: fim, antes: fim - 1 }) }, anosCal: [fim - 1, fim],
    maior: `${anos[iMax]}: ${int(max)} ${T.km2}`, menor: `${anos[iMin]}: ${int(total[iMin])} ${T.km2}`, aria: P(A.aria, { ini, fim }),
    notas: [est.has(fim) ? P(A.notaEstimativa, { ano: fim }) : '', iguais > 0 ? P(A.repetido, { a: anos[iguais - 1], b: anos[iguais] }) : '', A.maranhao].filter(Boolean),
  } };
  const E = D.estados;
  const anda: Forma = { id: 'anda', tipo: 'anda', p: {
    itens: siglas.map((s) => ({ id: s, nome: nomeUf[s], serie: al.porUF[s], rots: al.porUF[s].map(km) })), anos: anos.map(String), top: siglas.length, aria: E.aria,
    textos: { tocar: T.tocar, pausar: T.pausar, ano: T.ano, ondeEstava: E.ondeEstava, posicoes: E.posicoes, de: E.de, semDado: T.semDado },
  } };
  const S = D.tamanho, cidades = carregarDados<any>('geo', pais.arquivos.ambiente.nomesMunicipios).nomes, ref = pais.arquivos.ambiente.cidadeReferencia as string;
  const km2 = area(pais, 'municipios'), uf = unidades.find((u: any) => String(u.codigo) === ref.slice(0, 2)) as any;
  const contorno = carregarDados<any>('geo', `${pais.slug}-${uf.sigla.toLowerCase()}-municipios`).unidades.find((u: any) => u.codigo === ref)?.caminho ?? null;
  const tamanho: Forma = { id: 'tamanho', tipo: 'tamanho', p: { v: total.at(-1), cidade: { c: ref, n: cidades[ref], uf: uf.sigla, a: km2[ref] }, contorno, arquivo: `/dados/${pais.slug}/ambiente/cidades.json`, textos: S } };

  const B = D.biomas;
  const biomas: Forma = { id: 'biomas', tipo: 'biomas', p: { textos: B, biomas: Object.values<any>(d.biomas).map((b) => {
    const bl = b.blocos.map((x: any) => ({ ...x, anos: x.ate - x.de + 1, porAno: x.km2 / (x.ate - x.de + 1), quando: x.de === x.ate ? String(x.ate) : P(B.bloco, { de: x.de, ate: x.ate }) }));
    const mx = bl.reduce((a: any, z: any) => (z.porAno > a.porAno ? z : a)), u = bl.at(-1);
    return { nome: b.nome, ini: bl[0].de, fim: u.ate, aria: P(B.aria, { bioma: b.nome, ini: bl[0].de, fim: u.ate }), ultimo: P(B.ultimo, { v: int(u.porAno) }), em: P(B.em, { ano: u.quando }), maior: P(B.maior, { v: int(mx.porAno), quando: mx.quando }),
      barras: bl.map((x: any) => ({ f: x.anos, h: (x.porAno / mx.porAno) * 100, rot: `${x.quando}: ${P(B.porAno, { v: int(x.porAno) })}` })) };
  }) } };

  const blocos: Bloco[] = [
    { id: 'anos', titulo: A.titulo, desc: A.desc, formas: [porAno], largo: true, nota: fonte },
    { id: 'estados', titulo: E.titulo, desc: P(E.desc, { n: siglas.length, ini }), selos: [T.anual], formas: [anda], largo: true, nota: fonte },
    { id: 'tamanho', titulo: P(S.titulo, { v: int(total.at(-1)) }), desc: P(S.desc, { ano: fim }), selos: est.has(fim) ? [T.estimativa] : undefined, formas: [tamanho], largo: true, nota: `${fonte} ${cfg.fonte.area}` },
    { id: 'biomas', titulo: B.titulo, desc: B.desc, selos: [T.anual], formas: [biomas], largo: true, nota: P(cfg.fonte.biomas, { data: dataLonga(d.baixadoEm) }) },
    { id: 'fontes', titulo: D.fontes.titulo, desc: D.fontes.desc, formas: [{ id: 'textos', tipo: 'textos', p: { itens: D.fontes.itens } }], largo: true, nota: D.fontes.nota },
  ];
  return { aba: 'desmatamento', titulo: D.titulo, descricao: D.descricao, blocos };
}

// Lista de cidades com a área, baixada só quando a pessoa procura uma (src/pages/dados/brasil/ambiente/cidades.json.ts).
export function cidadesComArea(pais: any) {
  const { unidades } = contextoDoPais(pais, 'estado'), uf = Object.fromEntries(unidades.map((u: any) => [String(u.codigo), u.sigla]));
  const km2 = area(pais, 'municipios'), nomes = carregarDados<any>('geo', pais.arquivos.ambiente.nomesMunicipios).nomes as Record<string, string>;
  return Object.entries(nomes).filter(([c]) => km2[c]).map(([c, n]) => [c, n, uf[c.slice(0, 2)], km2[c]]);
}

const MONTADORES: Record<string, (pais: any) => Pagina> = { fogo: paginaFogo, desmatamento: paginaDesmatamento };
export function paginaAmbiente(pais: any, aba: string): Pagina {
  const m = MONTADORES[aba];
  if (!m) throw new Error(`Aba de Meio ambiente sem montador: ${aba}`);
  return m(pais);
}
