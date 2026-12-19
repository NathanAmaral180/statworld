// Tema Transporte (design da rodada 21, design/rodada-21-transporte/). Cada aba é uma lista de blocos
// "pergunta + forma(s) + fonte", como em Segurança e Política, a partir de dados/transporte/ e dos textos de
// src/config/temas/transporte.json. Nenhum número é escrito aqui. Sem dado = null (na tela, "sem dado"), nunca zero;
// "não tem" (ex.: estado sem trilho) é diferente de "sem dado".
import cfg from '../config/temas/transporte.json';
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
const mesAno = (s: string) => { const [a, m] = s.split('-'); return `${MESES[+m - 1]} de ${a}`; };
const P = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? `{${k}}`));
const soma = (xs: (number | null | undefined)[]) => xs.reduce<number>((s, v) => s + (v ?? 0), 0);
const textosListas = { semDado: T.semDado, verTodos: T.verTodos, mostrarMenos: T.mostrarMenos };
const milhoes = (v: number) => `${nf(1).format(v / 1e6)} ${T.mi}`;

// ---------- dados ----------
function base(pais: any) {
  const { geo, unidades } = contextoDoPais(pais, 'estado');
  const ufs = unidades.map((u: any) => ({ codigo: String(u.codigo), sigla: u.sigla as string, nome: u.nome as string }));
  const nomeUf = (s: string) => (s === 'BR' ? pais.nome : ufs.find((u) => u.sigla === s)?.nome ?? s);
  const A = pais.arquivos.transporte;
  const mapa = carregarDados<any>('transporte', A.mapa);
  const prf = carregarDados<any>('transporte', A.acidentes);
  const anac = carregarDados<any>('transporte', A.aeroportos);
  const frota = carregarDados<any>('transporte', A.frota);
  const anosC = (prf.anos as number[]).filter((a) => a < Number(prf.ultimaData.slice(0, 4)) || prf.ultimaData.slice(5) === '12-31');
  const anoPrf = anosC.at(-1)!;
  const F = cfg.fonte;
  const fontes = {
    ferrovias: P(F.ferrovias, { versao: mapa.fontes.ferrovias.publicacao.replace(/^.*\(|\)$/g, '') }),
    rodovias: P(F.rodovias, { versao: dataLonga(mapa.fontes.rodovias.publicadoEm) }),
    bit: F.bit,
    anac: P(F.anac, { mes: mesAno(anac.ultimoMes), data: dataLonga(anac.baixadoEm) }),
    prf: P(F.prf, { ate: dataLonga(prf.ultimaData), data: dataLonga(prf.baixadoEm) }),
  };
  return { pais, geo, ufs, nomeUf, mapa, prf, anac, frota, anoPrf, fontes };
}
type Base = ReturnType<typeof base>;
const kmTrilho = (b: Base, uf: string, s = 'operacao') => b.mapa.ferroviasKmUF[uf]?.[s] ?? 0;
const EXISTE = ['duplicada', 'pavimentada', 'obras', 'terra'];
const kmBR = (b: Base, uf: string, grupos = EXISTE) => soma(grupos.map((g) => b.mapa.rodoviasKmUF[uf]?.[g]));
const paxUF = (b: Base, uf: string) => b.mapa.aeroportos.filter((a: any) => a.uf === uf).reduce((s: number, a: any) => s + a.pax, 0);
const mortosUF = (b: Base, uf: string, a = b.anoPrf): number | null => b.prf.porUF[uf]?.[String(a)]?.mortos ?? null;

// Frota por estado: soma dos municípios (código do IBGE começa pelo código do estado).
function frotaUF(b: Base) {
  const out: Record<string, Record<string, number>> = {};
  const sigla = Object.fromEntries(b.ufs.map((u) => [u.codigo, u.sigla]));
  for (const [cod, v] of Object.entries<any>(b.frota.atual)) {
    const s = sigla[cod.slice(0, 2)]; if (!s) continue;
    const o = (out[s] ??= {}); for (const [k, x] of Object.entries<number>(v)) o[k] = (o[k] ?? 0) + x;
  }
  const br: Record<string, number> = {}; for (const o of Object.values(out)) for (const [k, x] of Object.entries(o)) br[k] = (br[k] ?? 0) + x;
  out.BR = br;
  return out;
}
function populacao(b: Base, ano: number) {
  const series = carregarDados<any>('demografia', b.pais.arquivos.demografia.series);
  const anos = Object.keys(series.projecao.valores.BR ?? {}).map(Number).filter((a) => a <= ano);
  const a = anos.includes(ano) ? ano : Math.max(...anos);
  return { ano: a, pop: (l: string): number | null => series.projecao.valores[l]?.[String(a)]?.pop ?? null };
}

// Nome do aeroporto para a tela: a cidade que ele serve e o nome curto ("São Paulo (Congonhas)"), da lista da ANAC.
const nomeAero = (a: any) => { const c = a.cidade ?? a.nome; return a.apelido && a.apelido !== c ? `${c} (${a.apelido})` : c; };

// ---------- mapa de linhas e pontos ----------
const SIT_T = ['desativada', 'estudo', 'planejada', 'obra', 'operacao'] as const; // de baixo para cima
const CL_T: Record<string, string> = { operacao: 'tr-op', obra: 'tr-obra', planejada: 'tr-plan', estudo: 'tr-est', desativada: 'tr-des' };
const AM_T: Record<string, string> = { operacao: 'am-op', obra: 'am-obra', planejada: 'am-plan', estudo: 'am-est', desativada: 'am-des' };
const SIT_E = ['planejada', 'estadual', 'terra', 'pavimentada', 'obras', 'duplicada'] as const;
const CL_E: Record<string, string> = { duplicada: 'es-dup', pavimentada: 'es-pav', obras: 'es-obr', terra: 'es-ter', estadual: 'es-est', planejada: 'es-plan' };
const AM_E: Record<string, string> = { duplicada: 'am-dup', pavimentada: 'am-pav', obras: 'am-obr', terra: 'am-ter', estadual: 'am-estadual', planejada: 'am-planr' };

// "so": desenhar só essas camadas (página mais leve quando o mapa é de um assunto só).
function rede(b: Base, o: { foco: boolean; ligadas: string[]; so?: string[]; estradas?: readonly string[]; aria: string }): Forma {
  const C = cfg.camadas, M = b.mapa, ST = cfg.situacaoTrilho as Record<string, string>, SE = cfg.situacaoEstrada as Record<string, string>;
  const est = o.estradas ?? EXISTE;
  const maxPax = M.aeroportos[0]?.pax ?? 1;
  const camadas = [
    { id: 'estradas', rot: C.estradas, linhas: SIT_E.filter((s) => est.includes(s)).map((s) => ({ d: M.rodovias[s], classe: CL_E[s], sit: s })), legenda: [...SIT_E].reverse().filter((s) => est.includes(s)).map((s) => ({ classe: AM_E[s], rot: SE[s] })) },
    { id: 'rios', rot: C.rios, linhas: [{ d: M.hidrovias.navegavel, classe: 'ri-nav', sit: 'navegavel' }], legenda: [{ classe: 'am-rio', rot: cfg.legendaPontos.rio }] },
    { id: 'trilhos', rot: C.trilhos, linhas: SIT_T.map((s) => ({ d: M.ferrovias[s], classe: CL_T[s], sit: s })), legenda: [...SIT_T].reverse().map((s) => ({ classe: AM_T[s], rot: ST[s] })) },
    { id: 'portos', rot: C.portos, pontos: M.portos.map((p: any) => ({ x: p.x, y: p.y, r: 3.2, rot: `${p.nome} (${p.uf})` })), legenda: [{ classe: 'am-porto', rot: cfg.legendaPontos.porto }] },
    { id: 'aeroportos', rot: C.aeroportos, pontos: [...M.aeroportos].reverse().map((a: any) => ({ x: a.x, y: a.y, r: 1.6 + Math.sqrt(a.pax / maxPax) * 7.5, rot: `${nomeAero(a)} (${a.uf}, ${a.icao}): ${milhoes(a.pax)} de passageiros em ${M.anoAeroportos}` })), legenda: [{ classe: 'am-aero', rot: P(cfg.legendaPontos.aeroporto, { ano: M.anoAeroportos }) }] },
  ].filter((c) => !o.so || o.so.includes(c.id)).map((c) => ({ ...c, ligada: o.ligadas.includes(c.id) }));
  // Aproximar (teste de 15 dez 2026): 1º clique num estado traz o mapa até ele e baixa o traçado detalhado;
  // 2º clique no mesmo estado abre a página dele no tema (quando existir; hoje nenhum estado tem página de Transporte).
  const Z = cfg.zoom;
  const zoom = { detalhe: `/dados/${b.pais.slug}/transporte/detalhe/{uf}.json`, abrir: {} as Record<string, string>, classes: { trilhos: CL_T, estradas: CL_E, rios: { navegavel: 'ri-nav' } }, textos: Z };
  return { id: 'rede', tipo: 'rede', p: { zoom, largura: b.geo.largura, altura: b.geo.altura, margem: b.pais.mapa.margem, chamadas: b.pais.mapa.chamadas, estados: b.geo.unidades, camadas, foco: o.foco, aria: o.aria, rotCamadas: C.titulo } };
}

// ---------- fitas das BRs ----------
function fitas(b: Base, o: { lista?: string[]; limite?: number; foco: boolean; aria: string }) {
  const anos = b.prf.anosTrechos as number[];
  const porBR: Record<string, Record<string, Record<number, number>>> = {};
  for (const t of b.prf.trechos) { const br = String(Number(t.br)); ((porBR[br] ??= {})[t.uf] ??= {})[t.km] = t.mortos; }
  const total = (br: string) => soma(anos.map((a) => b.prf.porBR[br]?.[String(a)]?.mortos));
  const ids = (o.lista ?? Object.keys(porBR)).filter((br) => b.mapa.brs[br]).sort((x, y) => total(y) - total(x));
  const maxMorto = Math.max(1, ...b.prf.trechos.map((t: any) => t.mortos));
  const maxKm = Math.max(...ids.map((br) => b.mapa.brs[br].km));
  const linhas = ids.map((br) => {
    const info = b.mapa.brs[br];
    const ufs = info.ufs.map((u: any) => {
      const m = porBR[br]?.[u.uf] ?? {};
      const n = Math.max(1, Math.ceil(u.km / 10), ...Object.keys(m).map((k) => Number(k) / 10 + 1));
      return { uf: u.uf, n, tons: Array.from({ length: n }, (_, i) => { const v = m[i * 10] ?? 0; return v <= 0 ? 0 : Math.min(5, Math.ceil(Math.sqrt(v / maxMorto) * 5)); }) };
    });
    const kmFita = soma(ufs.map((u: any) => u.n)) * 10;
    return { id: `BR-${br}`, br, nome: `BR-${br.padStart(3, '0')}`, total: `${int(total(br))} mortos`, largura: Math.max(8, (kmFita / Math.max(maxKm, kmFita)) * 100), ufs };
  });
  return { ids, total, porBR, forma: { id: 'fitas', tipo: 'fitas', p: { linhas, limite: o.limite, foco: o.foco, aria: o.aria, escala: cfg.abas.estradas.fitas.escala, verTodos: T.verTodos, mostrarMenos: T.mostrarMenos } } as Forma };
}

// ---------- Visão geral ----------
function visao(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.visao, b = base(pais), M = b.mapa;
  const anoA = M.anoAeroportos as number;
  const fr = frotaUF(b), pop = populacao(b, Number(b.frota.mes.slice(0, 4)));
  const porMil = (l: string, k: string) => { const p = pop.pop(l); return p && fr[l]?.[k] != null ? (fr[l][k] / p) * 1000 : null; };
  // Cartão de cada estado.
  const ordTrilho = b.ufs.map((u) => [u.sigla, kmTrilho(b, u.sigla)] as [string, number]).sort((x, y) => y[1] - x[1]);
  const maxL = [Math.max(...b.ufs.map((u) => kmTrilho(b, u.sigla))), Math.max(...b.ufs.map((u) => kmBR(b, u.sigla, ['duplicada', 'pavimentada']))), Math.max(...b.ufs.map((u) => paxUF(b, u.sigla)))];
  const C = A.cartao;
  const cartao = (l: string, foco?: string): Cartao => {
    const br = l === 'BR';
    const tr = br ? soma(b.ufs.map((u) => kmTrilho(b, u.sigla))) : kmTrilho(b, l);
    const rod = br ? soma(b.ufs.map((u) => kmBR(b, u.sigla, ['duplicada', 'pavimentada']))) : kmBR(b, l, ['duplicada', 'pavimentada']);
    const pax = br ? soma(M.aeroportos.map((a: any) => a.pax)) : paxUF(b, l);
    const vals = [tr, rod, pax];
    const rots = [`${int(tr)} ${T.km}`, `${int(rod)} ${T.km}`, pax ? milhoes(pax) : T.naoTem];
    const cores = ['var(--m-trilho)', 'var(--m-estrada)', 'var(--m-ar)'];
    const pos = ordTrilho.findIndex(([s]) => s === l);
    const mortos = br ? soma(b.ufs.map((u) => mortosUF(b, u.sigla))) : mortosUF(b, l);
    const veic = (() => { const p = pop.pop(l); return p && fr[l]?.total != null ? (fr[l].total / p) * 1000 : null; })();
    return {
      foco, selo: C.selo, sobre: br ? C.sobreBR : C.sobre, lugar: b.nomeUf(l), numero: tr ? int(tr) : T.naoTem, unidade: tr ? T.km : undefined,
      rotulo: C.rotulo, titCoracao: br ? C.titCoracaoBR : C.titCoracao,
      linhas: C.linhas.map((n, i) => ({ nome: P(n, { ano: anoA }), cor: cores[i], v: rots[i], w: br ? 100 : (vals[i] / maxL[i]) * 100 })),
      fatos: [
        { r: P(C.fatos[0], { ano: b.anoPrf }), v: int(mortos) },
        { r: C.fatos[1], v: int(veic) },
        { r: C.fatos[2], v: br ? '—' : tr ? `${pos + 1}º ${T.de} ${b.ufs.length}` : T.naoTem },
      ],
      fonte: C.fonte,
    };
  };
  // Trilho em 100 quadradinhos (maior resto para fechar 100).
  const SIT = ['operacao', 'obra', 'planejada', 'estudo', 'desativada'];
  const kmS = SIT.map((s) => soma(b.ufs.map((u) => kmTrilho(b, u.sigla, s))));
  const totS = soma(kmS);
  const base100 = kmS.map((k) => (k / totS) * 100); const n100 = base100.map(Math.floor);
  [...base100.keys()].sort((x, y) => (base100[y] - n100[y]) - (base100[x] - n100[x])).slice(0, 100 - soma(n100)).forEach((i) => n100[i]++);
  const corS: Record<string, string> = { operacao: 'var(--m-trilho)', obra: 'color-mix(in oklab, var(--m-trilho) 55%, var(--bg))', planejada: 'var(--sub)', estudo: 'color-mix(in oklab, var(--sub) 45%, var(--bg))', desativada: 'var(--hatch)' };
  const quad = SIT.map((s, i) => ({ rot: (cfg.situacaoTrilho as any)[s], n: n100[i], cor: corS[s], pct: `${nf(0).format(base100[i])}%`, txt: `${int(kmS[i])} ${T.km}` }));
  // Aeroportos.
  const anac = b.anac.aeroportos;
  const paxAno = (icao: string, a: number) => { const v = anac[icao]?.anos?.[String(a)]?.pax; return v ? soma(v) : null; };
  const top = M.aeroportos.slice(0, 12).map((a: any) => {
    const antes = paxAno(a.icao, anoA - 1); const mud = antes ? ((a.pax - antes) / antes) * 100 : null;
    const seta = mud == null ? '' : ` ${mud >= 0 ? '▲' : '▼'} ${nf(0).format(Math.abs(mud))}%`;
    return { id: a.icao, nome: `${nomeAero(a)} · ${a.uf}`, v: Math.round(a.pax / 1e5) / 10, rot: `${nf(1).format(a.pax / 1e6)}${seta}` };
  });
  // Fitas: as 10 BRs com mais mortos.
  const F = fitas(b, { limite: 10, foco: false, aria: A.fitas.desc });
  F.forma.p.linhas = F.forma.p.linhas.slice(0, 10); F.forma.p.limite = undefined;
  const anosT = b.prf.anosTrechos as number[];
  // Frota: carros × motos por mil.
  const pontos = b.ufs.map((u) => { const x = porMil(u.sigla, 'carros'), y = porMil(u.sigla, 'motos'); return { id: u.sigla, nome: u.nome, x: x == null ? null : Math.round(x), y: y == null ? null : Math.round(y), rotX: int(x), rotY: int(y) }; });
  const fonteFrota = P(cfg.fonte.senatran, { mes: mesAno(b.frota.mes), ano: pop.ano });
  const blocos: Bloco[] = [
    { id: 'rede', titulo: A.rede.titulo, desc: A.rede.desc, nota: `${A.rede.nota} ${b.fontes.ferrovias} ${b.fontes.rodovias} ${b.fontes.bit} ${b.fontes.anac}`, selos: [T.traçado], formas: [rede(b, { foco: true, ligadas: ['trilhos', 'estradas', 'aeroportos', 'portos'], aria: A.rede.aria })], lado: { base: cartao('BR'), cartoes: b.ufs.map((u) => cartao(u.sigla, u.sigla)) } },
    { id: 'trilho', titulo: A.trilho.titulo, desc: A.trilho.desc, nota: `${A.trilho.nota} ${b.fontes.ferrovias}`, formas: [{ id: 'quad', tipo: 'quadrados', p: { itens: quad, aria: A.trilho.aria } }], largo: true },
    { id: 'aeroportos', titulo: A.aeroportos.titulo, desc: P(A.aeroportos.desc, { ano: anoA, antes: anoA - 1 }), nota: `${A.aeroportos.nota} ${b.fontes.anac}`, selos: [T.mensal], formas: [{ id: 'barras', tipo: 'barras', p: { itens: top, limite: 0, aria: A.aeroportos.aria, textos: textosListas } }], largo: true },
    { id: 'fitas', titulo: A.fitas.titulo, desc: P(A.fitas.desc, { a0: anosT[0], a1: anosT.at(-1)! }), nota: `${cfg.abas.estradas.fitas.nota} ${b.fontes.prf} ${b.fontes.rodovias}`, selos: [T.anual], formas: [F.forma], largo: true, link: { href: `${pais.caminho}/transporte/estradas-e-acidentes`, rot: A.fitas.link } },
    { id: 'frota', titulo: A.frota.titulo, desc: P(A.frota.desc, { mes: mesAno(b.frota.mes) }), nota: `${A.frota.nota} ${fonteFrota}`, selos: [T.mensal], formas: [{ id: 'pontos', tipo: 'pontos', p: { itens: pontos, referencia: { nome: pais.nome, x: Math.round(porMil('BR', 'carros')!), y: Math.round(porMil('BR', 'motos')!) }, eixoX: A.frota.eixoX, eixoY: A.frota.eixoY, marcaX: (v: number) => nf(0).format(v), marcaY: (v: number) => nf(0).format(v), aria: A.frota.aria, textos: { semDado: T.semDado, de: T.de } } }] },
  ];
  return { titulo: A.titulo, descricao: A.descricao, blocos, aviso: A.aviso };
}

// ---------- Estradas e acidentes ----------
function estradas(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.estradas, b = base(pais), M = b.mapa, a = b.anoPrf;
  const anosT = b.prf.anosTrechos as number[];
  const F = fitas(b, { limite: 15, foco: true, aria: A.fitas.aria });
  const C = A.cartao;
  const r = (br: string, k: string) => soma(anosT.map((x) => b.prf.porBR[br]?.[String(x)]?.[k]));
  const cartaoBR = (br: string): Cartao => {
    const tr = Object.entries(F.porBR[br] ?? {}).flatMap(([uf, kms]) => Object.entries(kms).map(([km, m]) => ({ uf, km: Number(km), m: m as number }))).sort((x, y) => y.m - x.m).slice(0, 5);
    const maxM = tr[0]?.m ?? 1;
    const ext = M.brs[br]?.km ?? null, mortos = r(br, 'mortos');
    return {
      foco: `BR-${br}`, selo: P(C.selo, { a0: anosT[0], a1: anosT.at(-1)! }), sobre: C.sobre, lugar: `BR-${br.padStart(3, '0')}`, numero: int(mortos), rotulo: C.rotulo, titCoracao: C.titCoracao,
      linhas: tr.map((t) => ({ nome: P(C.pedaco, { uf: t.uf, de: t.km, ate: t.km + 10 }), cor: 'var(--m-estrada)', v: int(t.m), w: (t.m / maxM) * 100 })),
      fatos: [{ r: C.fatos[0], v: ext ? `${int(ext)} ${T.km}` : T.semDado }, { r: C.fatos[1], v: ext ? num((mortos / ext) * 100) : T.semDado }, { r: C.fatos[2], v: int(r(br, 'comMortos')) }],
      fonte: C.fonte,
    };
  };
  const baseBR: Cartao = { ...cartaoBR(F.ids[0]), foco: undefined };
  // Estados: mortos por 100 km de BR existente.
  const E = A.estados;
  const taxa = (u: string) => { const m = mortosUF(b, u), k = kmBR(b, u); return m == null || !k ? null : Math.round((m / k) * 1000) / 10; };
  const kmBRtot = soma(b.ufs.map((u) => kmBR(b, u.sigla))), mortosBR = soma(b.ufs.map((u) => mortosUF(b, u.sigla)));
  const itensTaxa = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: taxa(u.sigla), rot: num(taxa(u.sigla)) }));
  const itensTotal = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: mortosUF(b, u.sigla), rot: int(mortosUF(b, u.sigla)) }));
  // Situação das BRs: mapa só com as estradas + barras divididas por estado.
  const SE = cfg.situacaoEstrada as Record<string, string>;
  const corE: Record<string, string> = { duplicada: 'var(--m-estrada)', pavimentada: 'color-mix(in oklab, var(--m-estrada) 62%, var(--bg))', obras: 'color-mix(in oklab, var(--m-estrada) 40%, var(--bg))', terra: 'color-mix(in oklab, var(--m-estrada) 22%, var(--bg))', estadual: 'color-mix(in oklab, var(--sub) 40%, var(--bg))' };
  const GR = ['duplicada', 'pavimentada', 'obras', 'terra', 'estadual'];
  const maxKmUF = Math.max(...b.ufs.map((u) => kmBR(b, u.sigla, GR)));
  const div = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, k: kmBR(b, u.sigla, GR) })).sort((x, y) => y.k - x.k).map((l) => ({
    id: l.id, nome: l.nome, esq: `${int(kmBR(b, l.id))} ${T.km}`,
    partes: GR.map((g) => ({ w: ((M.rodoviasKmUF[l.id]?.[g] ?? 0) / maxKmUF) * 100, cor: corE[g], t: `${SE[g]}: ${int(M.rodoviasKmUF[l.id]?.[g] ?? 0)} ${T.km}` })),
  }));
  // Dia × hora.
  const H = A.calor, dias = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  // Os dias no arquivo da PRF vêm com acento ("sáb"); aqui a chave é sem acento.
  const hd = Object.fromEntries(Object.entries<any>(b.prf.horaDia).map(([k, v]) => [k.normalize('NFD').replace(/\p{M}/gu, ''), v]));
  const linhasCalor = dias.map((d) => { const horas = Array.from({ length: 24 }, (_, h) => hd[d]?.[String(h)]?.mortos ?? null); return { rot: (H.dias as any)[d], curto: (H.dias as any)[d].slice(0, 3), horas, total: `${int(soma(horas))} mortos` }; });
  const maxCalor = Math.max(...linhasCalor.flatMap((l) => l.horas.map((v) => v ?? 0)));
  // Causas e tipos: de cada 100 acidentes com morto.
  const de100 = (o: Record<string, any>) => { const tot = soma(Object.values(o).map((v: any) => v[String(a)]?.comMortos)); return Object.entries(o).map(([nome, v]: [string, any]) => ({ id: nome, nome, v: tot ? Math.round(((v[String(a)]?.comMortos ?? 0) / tot) * 1000) / 10 : null })).filter((i) => i.v).sort((x, y) => (y.v ?? 0) - (x.v ?? 0)).slice(0, 10).map((i) => ({ ...i, rot: num(i.v) })); };
  // O ano se desenhando: mortos somados desde janeiro.
  const Y = Number(b.prf.ultimaData.slice(0, 4)), Mu = Number(b.prf.ultimaData.slice(5, 7));
  const ant = (b.prf.anos as number[]).filter((x) => x < Y);
  const cum = (x: number, n: number) => { const ms = b.prf.mes[String(x)] ?? []; const out: number[] = []; let s = 0; for (let m = 0; m < n; m++) { s += ms[m]?.mortos ?? 0; out.push(s); } return out; };
  const lin = ant.map((x) => cum(x, 12));
  const AN = A.ano;
  const acum: Forma = { id: 'acumulado', tipo: 'acumulado', p: {
    meses: MESES_CURTOS, ano: Y, atual: cum(Y, Mu), min: MESES_CURTOS.map((_, m) => Math.min(...lin.map((l) => l[m]))), max: MESES_CURTOS.map((_, m) => Math.max(...lin.map((l) => l[m]))), media: MESES_CURTOS.map((_, m) => soma(lin.map((l) => l[m])) / lin.length),
    aria: AN.aria, rotFaixa: P(AN.faixa, { a0: ant[0], a1: ant.at(-1)! }), rotMedia: P(AN.media, { a0: ant[0], a1: ant.at(-1)! }), rotApuracao: AN.apuracao, fora: '', parcial: Mu < 12,
  } };
  // PRF × Saúde.
  const seg = carregarDados<any>('seguranca', pais.arquivos.seguranca.estados);
  const anoSim = [a, seg.anoPreliminar, seg.anoFinal].find((x) => seg.valores[String(x)]?.BR?.obitos?.transito != null);
  const sim = anoSim != null ? seg.valores[String(anoSim)].BR.obitos.transito : null;
  const S = A.saude;
  const blocos: Bloco[] = [
    { id: 'fitas', titulo: A.fitas.titulo, desc: P(A.fitas.desc, { a0: anosT[0], a1: anosT.at(-1)! }), nota: `${A.fitas.nota} ${b.fontes.prf} ${b.fontes.rodovias}`, selos: [T.anual], formas: [F.forma], lado: { base: baseBR, cartoes: F.ids.map(cartaoBR) }, dica: T.vazioBR },
    { id: 'estados', titulo: E.titulo, desc: P(E.desc, { ano: a }), nota: `${E.nota} ${b.fontes.prf} ${b.fontes.rodovias}`, selos: [T.anual], formas: [
      { id: 'taxa', rot: E.rotTaxa, icone: 'barras', tipo: 'barras', p: { itens: itensTaxa, referencia: { nome: pais.nome, v: Math.round((mortosBR / kmBRtot) * 1000) / 10, rot: num((mortosBR / kmBRtot) * 100) }, limite: 0, aria: E.aria, textos: textosListas } },
      { id: 'total', rot: E.rotTotal, icone: 'barras', tipo: 'barras', p: { itens: itensTotal, limite: 0, aria: E.aria, textos: textosListas } },
    ], largo: true },
    { id: 'situacao', titulo: A.situacao.titulo, desc: A.situacao.desc, nota: `${A.situacao.nota} ${b.fontes.rodovias}`, selos: [T.traçado], formas: [
      { id: 'mapa', rot: 'Mapa', icone: 'mapa', tipo: 'rede', p: rede(b, { foco: false, ligadas: ['estradas'], so: ['estradas'], estradas: ['duplicada', 'pavimentada', 'obras', 'terra', 'estadual', 'planejada'], aria: A.situacao.aria }).p },
      { id: 'barras', rot: A.situacao.rotBarras, icone: 'barras', tipo: 'dividida', p: { linhas: div, legenda: GR.map((g) => ({ cor: corE[g], rot: SE[g] })), escala: 'max', aria: A.situacao.ariaBarras } },
    ], largo: true },
    { id: 'calor', titulo: H.titulo, desc: P(H.desc, { ano: a }), nota: b.fontes.prf, selos: [T.anual], formas: [{ id: 'calor', tipo: 'calor', p: { dias: linhasCalor, max: maxCalor, aria: H.aria, escala: A.fitas.escala } }], largo: true },
    { id: 'causas', titulo: A.causas.titulo, desc: P(A.causas.desc, { ano: a }), nota: `${A.causas.nota} ${b.fontes.prf}`, selos: [T.anual], formas: [{ id: 'barras', tipo: 'barras', p: { itens: de100(b.prf.causas), limite: 0, aria: A.causas.aria, textos: textosListas } }], largo: true },
    { id: 'tipos', titulo: A.tipos.titulo, desc: P(A.tipos.desc, { ano: a }), nota: b.fontes.prf, selos: [T.anual], formas: [{ id: 'barras', tipo: 'barras', p: { itens: de100(b.prf.tipos), limite: 0, aria: A.tipos.aria, textos: textosListas } }], largo: true },
    { id: 'ano', titulo: P(AN.titulo, { ano: Y }), desc: P(AN.desc, { a0: ant[0], a1: ant.at(-1)!, ano: Y, mes: MESES[Mu - 1] }), nota: `${AN.nota} ${b.fontes.prf}`, selos: [T.mensal], formas: [acum], largo: true },
    { id: 'saude', titulo: S.titulo, desc: S.desc, nota: `${b.fontes.prf} ${P(cfg.fonte.sim, { ano: anoSim ?? T.semDado })}`, formas: [{ id: 'comparar', tipo: 'comparar', p: { lados: [
      { rot: S.prf.rot, numero: int(mortosBR), unidade: P(S.prf.unidade, { ano: a }), itens: S.prf.itens },
      { rot: S.sim.rot, numero: int(sim), unidade: P(S.sim.unidade, { ano: anoSim ?? '' }), itens: S.sim.itens, link: { href: `${pais.caminho}/seguranca/o-que-mais-mata`, rot: S.sim.link } },
    ] } }], largo: true },
  ];
  return { titulo: A.titulo, descricao: A.descricao, blocos, aviso: A.aviso };
}

const MONTADORES: Record<string, (pais: any) => Omit<Pagina, 'aba'>> = { visao, estradas };
export function paginaTransporte(pais: any, aba: string): Pagina {
  const m = MONTADORES[aba];
  if (!m) throw new Error(`Aba de Transporte sem montador: ${aba}`);
  return { aba, ...m(pais) };
}
