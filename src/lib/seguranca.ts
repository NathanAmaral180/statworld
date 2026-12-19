// Tema Segurança (design da rodada 20, design/rodada-20-seguranca/). Cada aba é uma lista de blocos
// "pergunta + forma(s) + fonte", como em Política, a partir de dados/seguranca/ e dos textos de src/config/temas/seguranca.json.
// Nenhum número é escrito aqui: tudo vem dos arquivos de dados. Sem dado = null (na tela, "sem dado"), nunca zero.
// A forma de cada bloco foi escolhida pelo dado (sem formato fixo): mapa onde a cor diz "o quê", seta de antes e agora,
// quadrinhos por estado, 100 ao lado de 100, pirâmides lado a lado, matriz meio × lugar, faixa de cidades.
import cfg from '../config/temas/seguranca.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';

const T = cfg.textos;
const C = cfg.causas as Record<string, { nome: string; curto: string; cor: string }>;
const CAUSAS3 = ['homicidio', 'transito', 'suicidio'] as const;
const CAUSAS4 = ['homicidio', 'transito', 'suicidio', 'indeterminada'] as const;

// ---------- números e textos ----------
const nf = (d = 0) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const num = (v: number | null, d = 1) => (v == null || !isFinite(v) ? T.semDado : nf(d).format(v));
const pct = (v: number | null, d = 0) => (v == null || !isFinite(v) ? T.semDado : nf(d).format(v) + '%');
const int = (v: number | null) => (v == null ? T.semDado : nf(0).format(v));
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const dataLonga = (s: string) => { const [a, m, d] = s.slice(0, 10).split('-'); return `${+d} de ${MESES[+m - 1]} de ${a}`; };
const P = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? `{${k}}`));
const r1 = (x: number | null) => (x == null || !isFinite(x) ? null : Math.round(x * 10) / 10);
const soma = (o: Record<string, number | null> | null | undefined) => (o ? Object.values(o).reduce<number>((s, v) => s + (v ?? 0), 0) : 0);
const tom = (cor: string, k: number) => `color-mix(in oklab, ${cor} ${[42, 70, 100][k]}%, var(--bg))`;

// ---------- dados ----------
function base(pais: any) {
  const { geo, unidades } = contextoDoPais(pais, 'estado');
  const ufs = unidades.map((u: any) => ({ codigo: String(u.codigo), sigla: u.sigla as string, nome: u.nome as string, regiao: u.regiao as string }));
  const nomeUf = (s: string) => (s === 'BR' ? pais.nome : ufs.find((u) => u.sigla === s)?.nome ?? s);
  const A = pais.arquivos.seguranca;
  const d = carregarDados<any>('seguranca', A.estados);
  const ano = d.anoFinal as number, anoP = d.anoPreliminar as number, anos = d.anos as number[];
  const fonte = P(cfg.fonte.sim, { data: dataLonga(d.baixadoEm) }) + ` O ano ${anoP} é preliminar.`;
  const fontePerfil = P(cfg.fonte.simPerfil, { ano, data: dataLonga(d.baixadoEm) });
  return { pais, geo, mapa: pais.mapa, ufs, nomeUf, d, ano, anoP, anos, a0: anos[0], fonte, fontePerfil };
}
type Base = ReturnType<typeof base>;
const V = (b: Base, l: string, a: number = b.ano) => b.d.valores[String(a)]?.[l] ?? null;
const taxa = (b: Base, l: string, k: string, a: number = b.ano): number | null => V(b, l, a)?.taxa?.[k] ?? null;
const perfil = (b: Base, l: string) => b.d.perfil.lugares[l] ?? null;

// ---------- tipos dos blocos (iguais aos de Política) ----------
export interface Forma { id: string; rot?: string; icone?: string; tipo: string; p: any }
export interface Cartao { foco?: string; selo: string; sobre: string; lugar: string; numero: string; unidade?: string; rotulo: string; titCoracao: string; linhas: { nome: string; cor: string; v: string; w: number }[]; fatos: { r: string; v: string }[]; fonte: string }
export interface Bloco { id: string; titulo?: string; desc?: string; nota?: string; selos?: string[]; formas: Forma[]; lado?: { base: Cartao; cartoes: Cartao[] }; comoLer?: { tit: string; txt: string }; largo?: boolean; link?: { href: string; rot: string }; dica?: string }
export interface Pagina { aba: string; titulo: string; descricao: string; blocos: Bloco[]; aviso?: string }
const textosListas = { semDado: T.semDado, verTodos: T.verTodos, mostrarMenos: T.mostrarMenos };

// ---------- formas comuns ----------
function barras(itens: { id: string; nome: string; v: number | null; rot: string }[], aria: string, o: { limite?: number; ref?: { nome: string; v: number; rot: string }; eixo?: (v: number) => string; id?: string; rot?: string } = {}): Forma {
  return { id: o.id ?? 'barras', rot: o.rot ?? 'Barras em ordem', icone: 'barras', tipo: 'barras', p: { itens, referencia: o.ref, limite: o.limite ?? 0, rotuloEixo: o.eixo, aria, textos: textosListas } };
}
function cortes6(vals: (number | null)[]) {
  const v = vals.filter((x): x is number => x != null).sort((a, z) => a - z);
  const q = (p: number) => v[Math.min(v.length - 1, Math.floor(p * v.length))];
  return [1, 2, 3, 4, 5].map((k) => q(k / 6));
}
function mapaMedida(b: Base, vals: Record<string, number | null>, fmt: (v: number) => string, aria: string): Forma {
  const cortes = cortes6(Object.values(vals));
  const leg = cortes.map((c, i) => ({ classe: 'c' + i, rot: (i === 0 ? 'até ' : `${fmt(cortes[i - 1])} a `) + fmt(c) }));
  leg.push({ classe: 'c5', rot: `mais de ${fmt(cortes[4])}` });
  if (Object.values(vals).some((x) => x == null)) leg.push({ classe: 'sem', rot: T.semDado });
  const rotulos = Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, v == null ? T.semDado : fmt(v)]));
  return { id: 'mapa', rot: 'Mapa', icone: 'mapa', tipo: 'mapa', p: { geo: b.geo, mapa: b.mapa, valores: vals, rotulos, cortes, legenda: leg, aria } };
}

// Cartão de um lugar: a taxa de homicídio e "de cada 100 mortes violentas".
function cartao(b: Base, l: string, foco?: string): Cartao {
  const A = cfg.abas.visao.cartao;
  const o = V(b, l)?.obitos ?? null;
  const tot = o ? CAUSAS4.reduce((s, k) => s + (o[k] ?? 0), 0) : 0;
  const linhas = CAUSAS4.map((k) => { const w = o && tot ? (o[k] / tot) * 100 : 0; return { nome: C[k].nome, cor: C[k].cor, v: o ? pct(w) : T.semDado, w }; });
  const ord = b.ufs.map((u) => [u.sigla, taxa(b, u.sigla, 'homicidio')] as [string, number | null]).filter(([, v]) => v != null).sort((x, y) => (y[1] as number) - (x[1] as number));
  const pos = ord.findIndex(([s]) => s === l);
  const t = taxa(b, l, 'homicidio'), t0 = taxa(b, l, 'homicidio', b.a0);
  return {
    foco, selo: A.selo, sobre: l === 'BR' ? A.sobreBR : A.sobre, lugar: b.nomeUf(l), numero: num(t), unidade: T.porMil,
    rotulo: P(A.rotulo, { ano: b.ano }), titCoracao: A.titCoracao, linhas,
    fatos: [
      { r: A.fatos[0], v: l === 'BR' ? '—' : pos >= 0 ? `${pos + 1}º de ${ord.length}` : T.semDado },
      { r: A.fatos[1], v: num(taxa(b, 'BR', 'homicidio')) },
      { r: P(A.fatos[2], { a0: b.a0 }), v: num(t0) },
    ],
    fonte: `Ministério da Saúde, SIM, ${b.ano}`,
  };
}
const lado = (b: Base) => ({ base: cartao(b, 'BR'), cartoes: b.ufs.map((u) => cartao(b, u.sigla, u.sigla)) });

// ---------- formas próprias ----------
const ORDEM_REG = ['Norte', 'Nordeste', 'Sudeste', 'Sul', 'Centro-Oeste'];
function quadrinhos(b: Base, aria: string): Forma {
  const anos = b.anos;
  const ufs = [...b.ufs].sort((x, y) => ORDEM_REG.indexOf(x.regiao) - ORDEM_REG.indexOf(y.regiao) || x.nome.localeCompare(y.nome));
  const itens = ufs.map((u) => ({ id: u.sigla, nome: u.nome, sigla: u.sigla, regiao: u.regiao, serie: anos.map((a) => taxa(b, u.sigla, 'homicidio', a)) }));
  const br = anos.map((a) => taxa(b, 'BR', 'homicidio', a));
  const max = Math.max(...itens.flatMap((i) => i.serie.filter((v): v is number => v != null)), ...br.filter((v): v is number => v != null));
  return { id: 'quadrinhos', tipo: 'quadrinhos', p: { itens, br, anos: anos.map(String), max, aria, fmt: itens.map((i) => i.serie.map((v) => num(v))), prelim: true } };
}

// Causa que mais mata (homicídio, trânsito ou suicídio) e o nível da taxa, com os mesmos cortes para as três causas.
function causaLider(b: Base) {
  const todas = b.ufs.flatMap((u) => CAUSAS3.map((k) => taxa(b, u.sigla, k))).filter((v): v is number => v != null).sort((a, z) => a - z);
  const c1 = r1(todas[Math.floor(todas.length / 3)])!, c2 = r1(todas[Math.floor((2 * todas.length) / 3)])!;
  const nivel = (v: number) => (v <= c1 ? 0 : v <= c2 ? 1 : 2);
  const lider = (l: string) => { let m: { k: string; v: number } | null = null; for (const k of CAUSAS3) { const v = taxa(b, l, k); if (v != null && (!m || v > m.v)) m = { k, v }; } return m; };
  return { c1, c2, nivel, lider };
}
function mapaCausa(b: Base, aria: string): Forma {
  const { nivel, lider } = causaLider(b);
  const cores: Record<string, string | null> = {}, rotulos: Record<string, string> = {}, valores: Record<string, number | null> = {};
  for (const u of b.ufs) { const m = lider(u.sigla); cores[u.sigla] = m ? tom(C[m.k].cor, nivel(m.v)) : null; valores[u.sigla] = m ? 1 : null; rotulos[u.sigla] = m ? `${C[m.k].nome}: ${num(m.v)} ${T.porMil} (${cfg.niveis[nivel(m.v)]})` : T.semDado; }
  const legendaFaixas = CAUSAS3.map((k) => ({ nome: C[k].nome, cores: [0, 1, 2].map((n) => tom(C[k].cor, n)) }));
  return { id: 'mapa', rot: cfg.abas.causa.mapa.rotMapa, icone: 'mapa', tipo: 'mapa', p: { geo: b.geo, mapa: b.mapa, valores, rotulos, cortes: [], legenda: [], cores, legendaFaixas, aria } };
}
function listaCausa(b: Base, aria: string): Forma {
  const { nivel, lider } = causaLider(b);
  const itens = b.ufs.map((u) => { const m = lider(u.sigla); return { id: u.sigla, nome: u.nome, cat: m ? C[m.k].nome : T.semDado, cor: m ? tom(C[m.k].cor, nivel(m.v)) : 'var(--hatch)', v: m?.v ?? null, rot: m ? `${num(m.v)}` : '', dica: m ? `${C[m.k].nome}: ${num(m.v)} ${T.porMil}` : T.semDado }; });
  const legenda = CAUSAS3.map((k) => ({ nome: C[k].nome, cor: C[k].cor, n: itens.filter((i) => i.cat === C[k].nome).length }));
  return { id: 'lista', rot: cfg.abas.causa.mapa.rotLista, icone: 'barras', tipo: 'destaque', p: { itens, legenda, aria, textos: textosListas } };
}

// ---------- abas ----------
function visao(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.visao, b = base(pais);
  const vals = Object.fromEntries(b.ufs.map((u) => [u.sigla, taxa(b, u.sigla, 'homicidio')]));
  const br = taxa(b, 'BR', 'homicidio');
  const itens = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: vals[u.sigla], rot: num(vals[u.sigla]) }));
  const ref = br != null ? { nome: A.taxa.ref, v: br, rot: num(br) } : undefined;
  const pf = perfil(b, 'BR');
  return {
    titulo: A.titulo, descricao: P(A.descricao, { a0: b.a0 }),
    blocos: [
      { id: 'taxa', titulo: A.taxa.titulo, desc: P(A.taxa.desc, { ano: b.ano }), nota: b.fonte, selos: [T.anual], formas: [barras(itens, A.taxa.aria, { ref }), mapaMedida(b, vals, (v) => num(v), A.taxa.aria)], lado: lado(b), link: { href: `${pais.caminho}/sp/seguranca`, rot: A.taxa.linkSP } },
      { id: 'causa', titulo: A.causa.titulo, desc: A.causa.desc, nota: b.fonte, formas: [mapaCausa(b, A.causa.titulo)], link: { href: `${pais.caminho}/seguranca/o-que-mais-mata`, rot: A.causa.link } },
      { id: 'quadrinhos', titulo: P(A.quadrinhos.titulo, { a0: b.a0 }), desc: P(A.quadrinhos.desc, { a0: b.a0, a1: b.anoP }), nota: b.fonte, formas: [quadrinhos(b, A.quadrinhos.aria)], largo: true },
      { id: 'cem', titulo: A.cem.titulo, desc: P(A.cem.desc, { ano: b.ano }), nota: b.fontePerfil, formas: [cem(b, 'jovens', pf)], link: { href: `${pais.caminho}/seguranca/quem-morre`, rot: A.cem.link }, largo: true },
    ],
  };
}

function causa(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.causa, b = base(pais);
  const { c1, c2 } = causaLider(b);
  const grupos = CAUSAS4.map((k) => ({ id: k, nome: C[k].nome, cor: C[k].cor }));
  const partes = (l: string) => { const o = V(b, l)?.obitos; return o ? CAUSAS4.map((k) => o[k] ?? 0) : null; };
  const dica = (nome: string, p: number[]) => { const t = p.reduce((s, x) => s + x, 0) || 1; return `${nome}: ` + CAUSAS4.map((k, i) => `${C[k].nome} ${pct((p[i] / t) * 100)}`).join(' · '); };
  const ordem = (p: number[] | null) => (p ? p[0] / (p.reduce((s, x) => s + x, 0) || 1) : -1);
  const itens = b.ufs.map((u) => { const p = partes(u.sigla); return { id: u.sigla, nome: u.nome, partes: p, rot: p ? pct((p[0] / (p.reduce((s, x) => s + x, 0) || 1)) * 100) : '', dica: p ? dica(u.nome, p) : T.semDado, o: ordem(p) }; }).sort((x, y) => y.o - x.o);
  const pBR = partes('BR');
  const taxas = CAUSAS3.map((k) => {
    const it = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: taxa(b, u.sigla, k), rot: num(taxa(b, u.sigla, k)) }));
    const r = taxa(b, 'BR', k);
    return barras(it, `${A.taxas.aria}: ${C[k].nome}`, { id: k, rot: C[k].nome, ref: r != null ? { nome: pais.nome, v: r, rot: num(r) } : undefined });
  });
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'mapa', titulo: A.mapa.titulo, desc: P(A.mapa.desc, { c1: num(c1), c2: num(c2) }), nota: `${b.fonte} Os cortes são os terços das 81 taxas (27 estados × 3 causas) de ${b.ano}.`, selos: [T.anual], formas: [mapaCausa(b, A.mapa.aria), listaCausa(b, A.mapa.aria)], lado: lado(b) },
      { id: 'peso', titulo: A.peso.titulo, desc: A.peso.desc, nota: b.fonte, formas: [{ id: 'partes', tipo: 'partes', p: { grupos, itens, referencia: pBR ? { nome: A.peso.ref, partes: pBR, rot: pct((pBR[0] / (pBR.reduce((s, x) => s + x, 0) || 1)) * 100), dica: dica(pais.nome, pBR) } : undefined, aria: A.peso.aria, textos: textosListas } }] },
      { id: 'taxas', titulo: A.taxas.titulo, desc: P(A.taxas.desc, { ano: b.ano }), nota: b.fonte, formas: taxas },
    ],
    aviso: T.cvv,
  };
}

function homicidios(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.homicidios, b = base(pais);
  const a0 = b.a0, a1 = b.ano;
  const it = b.ufs.map((u) => { const a = taxa(b, u.sigla, 'homicidio', a0), z = taxa(b, u.sigla, 'homicidio', a1); return { id: u.sigla, nome: u.nome, a, b: z, rotA: num(a), rotB: num(z) }; });
  const ra = taxa(b, 'BR', 'homicidio', a0), rb = taxa(b, 'BR', 'homicidio', a1);
  const antes: Forma = { id: 'antes', rot: A.antes.rotAntes, icone: 'barras', tipo: 'antes', p: { itens: it, referencia: ra != null && rb != null ? { nome: pais.nome, a: ra, b: rb, rotA: num(ra), rotB: num(rb) } : undefined, legA: String(a0), legB: String(a1), aria: P(A.antes.aria, { a0, a1 }), textos: { ...textosListas, de: T.de, para: T.para } } };
  const anosA = b.anos;
  const anda: Forma = { id: 'anda', rot: A.antes.rotAnda, icone: 'barras', tipo: 'anda', p: { itens: b.ufs.map((u) => { const s = anosA.map((a) => taxa(b, u.sigla, 'homicidio', a)); return { id: u.sigla, nome: u.nome, serie: s, rots: s.map((v) => num(v)) }; }), anos: anosA.map((a) => (a === b.anoP ? `${a} (${T.preliminar})` : String(a))), top: 27, aria: P(A.antes.aria, { a0, a1: b.anoP }), textos: { tocar: T.tocar, pausar: T.pausar, ano: T.ano, ondeEstava: T.ondeEstava, posicoes: T.posicoes, de: T.de, semDado: T.semDado } } };
  const vals = Object.fromEntries(b.ufs.map((u) => [u.sigla, taxa(b, u.sigla, 'homicidio')]));
  const mapa = mapaMedida(b, vals, (v) => num(v), P(A.antes.aria, { a0, a1 }));
  const mud = b.ufs.map((u) => { const x = taxa(b, u.sigla, 'homicidio', a0), y = taxa(b, u.sigla, 'homicidio', a1); const v = x && y != null ? ((y - x) / x) * 100 : null; return { id: u.sigla, nome: u.nome, v, rot: v == null ? T.semDado : `${v > 0 ? '+' : v < 0 ? '−' : ''}${nf(0).format(Math.abs(v))}%` }; });
  const vBR = ra && rb != null ? ((rb - ra) / ra) * 100 : null;
  // Intenção não sabida (de cada 100 mortes violentas) × homicídios por 100 mil.
  const indet = (l: string) => { const o = V(b, l)?.obitos; const t = o ? CAUSAS4.reduce((s, k) => s + (o[k] ?? 0), 0) : 0; return o && t ? (o.indeterminada / t) * 100 : null; };
  const pontos = b.ufs.map((u) => { const x = indet(u.sigla), y = taxa(b, u.sigla, 'homicidio'); return { id: u.sigla, nome: u.sigla, x: r1(x), y, rotX: pct(x), rotY: num(y) }; });
  return {
    titulo: A.titulo, descricao: P(A.descricao, { a0, a1: b.anoP }),
    blocos: [
      { id: 'antes', titulo: P(A.antes.titulo, { n: a1 - a0 }), desc: P(A.antes.desc, { a0, a1 }), nota: b.fonte, selos: [T.anual], formas: [antes, anda, mapa], lado: lado(b) },
      { id: 'mudanca', titulo: A.mudanca.titulo, desc: P(A.mudanca.desc, { a0, a1 }), nota: b.fonte, formas: [{ id: 'mudanca', tipo: 'mudanca', p: { itens: mud, ref: vBR != null ? { nome: pais.nome, v: vBR, rot: `${vBR > 0 ? '+' : '−'}${nf(0).format(Math.abs(vBR))}%` } : null, aria: A.mudanca.aria, caiu: A.mudanca.caiu, subiu: A.mudanca.subiu } }] },
      { id: 'quadrinhos', titulo: A.quadrinhos.titulo, desc: P(A.quadrinhos.desc, { a0, a1: b.anoP }), nota: b.fonte, formas: [quadrinhos(b, A.quadrinhos.aria)], largo: true },
      { id: 'pontos', titulo: A.pontos.titulo, desc: A.pontos.desc, nota: b.fonte, formas: [{ id: 'pontos', tipo: 'pontos', p: { itens: pontos, referencia: { nome: pais.nome, x: r1(indet('BR')), y: taxa(b, 'BR', 'homicidio') }, eixoX: A.pontos.eixoX, eixoY: A.pontos.eixoY, marcaX: (v: number) => `${nf(0).format(v)}%`, marcaY: (v: number) => nf(0).format(v), aria: A.pontos.aria, textos: { semDado: T.semDado, de: T.de } } }] },
    ],
  };
}

// 100 ao lado de 100: quantos de 100 mortos e de 100 moradores são do grupo.
function cem(b: Base, grupo: 'jovens' | 'negros' | 'mulheres', pf: any): Forma {
  const A = cfg.abas.quem.cem;
  const pir = carregarDados<any>('demografia', b.pais.arquivos.demografia.estado).piramides.valores.BR;
  const censo = carregarDados<any>('demografia', b.pais.arquivos.demografia.censo).lugares.BR.raca;
  const totM = soma(pf?.sexo);
  const popT = pir.homens.reduce((s: number, x: number) => s + x, 0) + pir.mulheres.reduce((s: number, x: number) => s + x, 0);
  let m: number | null = null, p: number | null = null;
  if (grupo === 'jovens') { m = totM ? (((pf.faixaHomens?.['15 a 19 anos'] ?? 0) + (pf.faixaHomens?.['20 a 29 anos'] ?? 0)) / totM) * 100 : null; p = ((pir.homens[3] + pir.homens[4] + pir.homens[5]) / popT) * 100; }
  if (grupo === 'negros') { const cT = soma(pf?.cor); m = cT ? (((pf.cor.Preta ?? 0) + (pf.cor.Parda ?? 0)) / cT) * 100 : null; p = ((censo.preta + censo.parda) / censo.total) * 100; }
  if (grupo === 'mulheres') { m = totM ? ((pf.sexo.Fem ?? 0) / totM) * 100 : null; p = (pir.mulheres.reduce((s: number, x: number) => s + x, 0) / popT) * 100; }
  const nm = m == null ? null : Math.round(m), np = p == null ? null : Math.round(p);
  return { id: grupo, rot: A.grupos[grupo], tipo: 'cem', p: { grupo: A.grupos[grupo], esq: { rot: A.esq, n: nm, frase: nm == null ? T.semDado : P(A.frase, { n: nm }) }, dir: { rot: A.dir, n: np, frase: np == null ? T.semDado : P(A.frase, { n: np }) }, cor: C.homicidio.cor } };
}

// Faixas de idade do SIM e os grupos de 5 anos da pirâmide (Censo 2022) que caem em cada uma.
const FAIXAS = [['0–4', ['Menor 1 ano', '1 a 4 anos'], [0]], ['5–9', ['5 a 9 anos'], [1]], ['10–14', ['10 a 14 anos'], [2]], ['15–19', ['15 a 19 anos'], [3]], ['20–29', ['20 a 29 anos'], [4, 5]], ['30–39', ['30 a 39 anos'], [6, 7]], ['40–49', ['40 a 49 anos'], [8, 9]], ['50–59', ['50 a 59 anos'], [10, 11]], ['60–69', ['60 a 69 anos'], [12, 13]], ['70–79', ['70 a 79 anos'], [14, 15]], ['80+', ['80 anos e mais'], [16, 17, 18, 19, 20]]] as [string, string[], number[]][];

function quem(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.quem, b = base(pais);
  const pf = perfil(b, 'BR');
  const pir = carregarDados<any>('demografia', pais.arquivos.demografia.estado).piramides.valores.BR;
  const vH = FAIXAS.map(([, s]) => s.reduce((t, k) => t + (pf.faixaHomens?.[k] ?? 0), 0)), vM = FAIXAS.map(([, s]) => s.reduce((t, k) => t + (pf.faixaMulheres?.[k] ?? 0), 0));
  const pH = FAIXAS.map(([, , g]) => g.reduce((t, i) => t + (pir.homens[i] ?? 0), 0)), pM = FAIXAS.map(([, , g]) => g.reduce((t, i) => t + (pir.mulheres[i] ?? 0), 0));
  const tv = [...vH, ...vM].reduce((s, x) => s + x, 0), tp = [...pH, ...pM].reduce((s, x) => s + x, 0);
  const sh = (a: number[], t: number) => a.map((x) => (x / t) * 100);
  const idade = cfg.abas.quem.idade;
  const ic = b.d.perfil.idadeCausaBR as Record<string, Record<string, number>>;
  const series = CAUSAS3.map((k) => ({ nome: C[k].nome, cor: C[k].cor, vals: FAIXAS.map(([, s, g]) => { const n = s.reduce((t, f) => t + (ic[f]?.[k] ?? 0), 0); const pp = g.reduce((t, i) => t + pir.homens[i] + pir.mulheres[i], 0); return pp ? r1((n / pp) * 1e5) : null; }) }));
  const corG = A.cor.grupos;
  const corCores = ['var(--rampa-6)', 'var(--rampa-4)', 'var(--rampa-2)', 'var(--sg-tra)', 'var(--sg-sui)', 'var(--sg-ind)'];
  const corItens = [{ s: 'BR', nome: pais.nome }, ...b.ufs.map((u) => ({ s: u.sigla, nome: u.nome }))].map(({ s, nome }) => { const c = perfil(b, s)?.cor; const p = c ? corG.map((g) => c[g] ?? 0) : null; const t = p ? p.reduce((x, y) => x + y, 0) || 1 : 1; return { id: 'c' + s, nome, partes: p, rot: p ? pct(((p[0] + p[1]) / t) * 100) : '', dica: p ? `${nome}: ` + corG.map((g, i) => `${g} ${pct((p[i] / t) * 100)}`).join(' · ') : T.semDado, o: p ? (p[0] + p[1]) / t : -1 }; });
  const [refC, ...ufC] = corItens;
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'cem', titulo: A.cem.titulo, desc: P(A.cem.desc, { ano: b.ano }), nota: b.fontePerfil, selos: [T.anual], formas: [cem(b, 'jovens', pf), cem(b, 'negros', pf), cem(b, 'mulheres', pf)], largo: true },
      { id: 'piramide', titulo: A.piramide.titulo, desc: P(A.piramide.desc, { ano: b.ano }), nota: b.fontePerfil, formas: [{ id: 'piramide', tipo: 'piramide', p: { faixas: FAIXAS.map(([f]) => f), esq: { rot: A.piramide.vitimas, h: sh(vH, tv), m: sh(vM, tv) }, dir: { rot: A.piramide.populacao, h: sh(pH, tp), m: sh(pM, tp) }, homens: A.piramide.homens, mulheres: A.piramide.mulheres, cor: C.homicidio.cor, aria: A.piramide.aria } }], largo: true },
      { id: 'idade', titulo: idade.titulo, desc: P(idade.desc, { ano: b.ano }), nota: b.fontePerfil, formas: [{ id: 'linhas', tipo: 'linhas', p: { faixas: FAIXAS.map(([f]) => f), series, aria: idade.aria, unidade: T.porMil } }], largo: true },
      { id: 'cor', titulo: A.cor.titulo, desc: P(A.cor.desc, { ano: b.ano }), nota: b.fontePerfil, formas: [{ id: 'partes', tipo: 'partes', p: { grupos: corG.map((g, i) => ({ id: 'g' + i, nome: g, cor: corCores[i] })), itens: ufC.sort((x, y) => y.o - x.o), referencia: { nome: refC.nome, partes: refC.partes, rot: refC.rot, dica: refC.dica }, aria: A.cor.aria, textos: textosListas } }] },
    ],
  };
}

function como(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.como, b = base(pais);
  const M = A.meios as Record<string, string>, L = A.locais as Record<string, string>;
  const meios = Object.keys(M), locais = Object.keys(L);
  const mat = b.d.perfil.matrizBR as Record<string, Record<string, Record<string, number>>>;
  const matriz = (k: string): Forma => {
    const m = mat[k]; const tot = meios.reduce((s, x) => s + soma(m[x]), 0) || 1;
    return { id: k, rot: (A.matriz.rot as any)[k], tipo: 'matriz', p: { meios: meios.map((x) => M[x]), locais: locais.map((x) => L[x]), cel: meios.map((x) => locais.map((y) => ((m[x]?.[y] ?? 0) / tot) * 100)), linhaTot: meios.map((x) => (soma(m[x]) / tot) * 100), colTot: locais.map((y) => (meios.reduce((s, x) => s + (m[x]?.[y] ?? 0), 0) / tot) * 100), aria: `${A.matriz.aria}: ${(A.matriz.rot as any)[k]}`, cor: C.homicidio.cor, total: 'Total' } };
  };
  const arma = (l: string) => { const m = perfil(b, l)?.meio; const t = soma(m); return m && t ? (m.armaDeFogo / t) * 100 : null; };
  const aBR = arma('BR');
  const casa = (o: any) => { const t = soma(o); return o && t ? ((o['Domicílio'] ?? 0) / t) * 100 : null; };
  const linhasCasa = [{ s: 'BR', nome: pais.nome }, ...b.ufs.map((u) => ({ s: u.sigla, nome: u.nome }))].map(({ s, nome }) => { const pf = perfil(b, s); const f = casa(pf?.localMulheres), h = casa(pf?.localHomens); return { id: 'k' + s, nome, esq: pct(f), dir: pct(h), partes: f == null ? null : [{ w: f, cor: C.homicidio.cor, t: A.casa.cab[1] }], o: f ?? -1 }; });
  const [refCasa, ...ufCasa] = linhasCasa;
  const ind = (l: string) => { const o = V(b, l)?.obitos; const t = o ? CAUSAS4.reduce((s, k) => s + (o[k] ?? 0), 0) : 0; return o && t ? (o.indeterminada / t) * 100 : null; };
  const iBR = ind('BR');
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'matriz', titulo: A.matriz.titulo, desc: P(A.matriz.desc, { ano: b.ano }), nota: `${A.matriz.nota} ${b.fontePerfil}`, selos: [T.anual], formas: ['todos', 'homens', 'mulheres'].map(matriz), largo: true },
      { id: 'arma', titulo: A.arma.titulo, desc: P(A.arma.desc, { ano: b.ano }), nota: b.fontePerfil, formas: [barras(b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: r1(arma(u.sigla)), rot: pct(arma(u.sigla)) })), A.arma.aria, { ref: aBR != null ? { nome: A.arma.ref, v: aBR, rot: pct(aBR) } : undefined }), mapaMedida(b, Object.fromEntries(b.ufs.map((u) => [u.sigla, r1(arma(u.sigla))])), (v) => pct(v), A.arma.aria)], lado: lado(b) },
      { id: 'casa', titulo: A.casa.titulo, desc: P(A.casa.desc, { ano: b.ano }), nota: b.fontePerfil, formas: [{ id: 'casa', tipo: 'dividida', p: { linhas: [refCasa, ...ufCasa.sort((x, y) => y.o - x.o)], escala: 'max', cab: A.casa.cab, aria: A.casa.aria } }] },
      { id: 'indet', titulo: A.indet.titulo, desc: P(A.indet.desc, { ano: b.ano }), nota: b.fonte, formas: [barras(b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: r1(ind(u.sigla)), rot: pct(ind(u.sigla)) })), A.indet.aria, { ref: iBR != null ? { nome: A.indet.ref, v: iBR, rot: pct(iBR) } : undefined })] },
    ],
  };
}

function mulher(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.mulher, b = base(pais);
  const linha = (s: string, nome: string) => {
    const pf = perfil(b, s); const t = pf?.taxaMulheres ?? null; const lm = pf?.localMulheres; const tot = soma(lm);
    const c = lm && tot && t != null ? (t * (lm['Domicílio'] ?? 0)) / tot : null;
    return { id: 'm' + s, nome, esq: num(t), partes: t == null ? null : [{ w: c ?? 0, cor: C.homicidio.cor, t: A.taxa.casa }, { w: t - (c ?? 0), cor: tom(C.homicidio.cor, 0), t: A.taxa.fora }], o: t ?? -1 };
  };
  const [ref, ...ufs] = [linha('BR', pais.nome), ...b.ufs.map((u) => linha(u.sigla, u.nome))];
  const lmh = [{ s: 'BR', nome: pais.nome }, ...b.ufs.map((u) => ({ s: u.sigla, nome: u.nome }))].map(({ s, nome }) => { const pf = perfil(b, s); const f = pf?.taxaMulheres ?? null, h = pf?.taxaHomens ?? null; return { id: 'h' + s, nome, esq: num(f), dir: num(h), partes: f == null || h == null ? null : [{ w: f, cor: C.homicidio.cor, t: A.homens.cab[1] }], o: h ?? -1 }; });
  const [refH, ...ufH] = lmh;
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'taxa', titulo: A.taxa.titulo, desc: P(A.taxa.desc, { ano: b.ano }), nota: `${A.taxa.nota} ${b.fontePerfil}`, selos: [T.anual], formas: [{ id: 'taxa', tipo: 'dividida', p: { linhas: [ref, ...ufs.sort((x, y) => y.o - x.o)], escala: 'max', legenda: [{ cor: C.homicidio.cor, rot: A.taxa.casa }, { cor: tom(C.homicidio.cor, 0), rot: A.taxa.fora }], aria: A.taxa.aria } }] },
      ...[blocoFeminicidio(pais)].filter((x): x is Bloco => !!x),
      { id: 'homens', titulo: A.homens.titulo, desc: P(A.homens.desc, { ano: b.ano }), nota: b.fontePerfil, formas: [{ id: 'homens', tipo: 'dividida', p: { linhas: [refH, ...ufH.sort((x, y) => y.o - x.o)], escala: 'max', cab: A.homens.cab, aria: A.homens.aria } }] },
    ],
    aviso: A.breve,
  };
}

// ---------- Crimes registrados (Sinesp, polícias dos estados; SSP-SP por município) ----------
// Registro não é o mesmo que crime: os textos dizem isso, e a base da polícia nunca é somada à da Saúde (SIM).
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function baseOc(pais: any) {
  const b = base(pais);
  const o = carregarDados<any>('seguranca', pais.arquivos.seguranca.ocorrencias);
  const series = carregarDados<any>('demografia', pais.arquivos.demografia.series);
  const pir = carregarDados<any>('demografia', pais.arquivos.demografia.estado).piramides.valores;
  const popUF = (l: string, a: number): number | null => series.projecao.valores[l]?.[String(a)]?.pop ?? null;
  // Parte de mulheres na população (Censo 2022), para taxas "por 100 mil mulheres".
  const parteMulheres = (l: string) => { const p = pir[l]; if (!p) return null; const m = p.mulheres.reduce((s: number, x: number) => s + x, 0); return m / (m + p.homens.reduce((s: number, x: number) => s + x, 0)); };
  const ult = o.ultimoMes as { ano: number; mes: number };
  const anoC = ult.mes === 12 ? ult.ano : ult.ano - 1; // último ano completo
  // Meses de um crime (combinações somadas; um mês sem dado em qualquer parte = sem dado).
  const meses = (id: string, l: string, a: number): (number | null)[] | null => {
    const ids = (cfg.abas.ocorrencias.combinados as Record<string, string[]>)[id] ?? [id];
    const arrs = ids.map((k) => o.valores[k]?.[l]?.[a] as (number | null)[] | undefined);
    if (arrs.some((x) => !x)) return null;
    return Array.from({ length: 12 }, (_, m) => (arrs.some((x) => x![m] == null) ? null : arrs.reduce((s, x) => s + (x![m] as number), 0)));
  };
  const noAno = (id: string, l: string, a: number) => { const x = meses(id, l, a); return x && x.every((v) => v != null) ? x.reduce<number>((s, v) => s + (v as number), 0) : null; };
  // Brasil = soma dos estados que informaram o ano todo; a taxa usa só a população deles.
  const brasil = (id: string, a: number, mulheres = false) => {
    let n = 0, p = 0; const fora: string[] = [];
    for (const u of b.ufs) { const v = noAno(id, u.sigla, a); const pp = popUF(u.sigla, a); if (v == null || pp == null) { fora.push(u.sigla); continue; } n += v; p += mulheres ? pp * (parteMulheres(u.sigla) ?? 0) : pp; }
    return { n, taxa: p ? (n / p) * 1e5 : null, fora };
  };
  const taxaUF = (id: string, l: string, a: number, mulheres = false) => { const v = noAno(id, l, a); const pp = popUF(l, a); const pm = mulheres ? parteMulheres(l) : 1; return v == null || pp == null || pm == null ? null : (v / (pp * pm)) * 1e5; };
  const nomeCrime = (id: string) => (cfg.abas.ocorrencias.crimes as Record<string, string>)[id] ?? o.eventos[id]?.nome ?? id;
  const fonte = P(cfg.fonte.sinesp, { data: dataLonga(o.fonte.atualizadoEm ?? o.baixadoEm) });
  return { b, o, popUF, ult, anoC, meses, noAno, brasil, taxaUF, nomeCrime, fonte };
}
const siglasNomes = (b: Base, lista: string[]) => lista.map((s) => b.nomeUf(s)).join(' e ').replace(/ e (?=.* e )/g, ', ');

// Soma desde janeiro, ano atual por cima da faixa dos 5 anos anteriores (só estados que informaram todos esses meses).
function acumulado(B: ReturnType<typeof baseOc>, id: string, aria: string): Forma | null {
  const A = cfg.abas.ocorrencias.ano;
  const Y = B.ult.ano, M = B.ult.mes, ant = [1, 2, 3, 4, 5].map((k) => Y - k).filter((a) => B.o.anos.includes(a));
  if (ant.length < 3) return null;
  const ufs = B.b.ufs.map((u) => u.sigla).filter((u) => ant.every((a) => B.meses(id, u, a)?.every((v) => v != null)) && B.meses(id, u, Y)?.slice(0, M).every((v) => v != null));
  const cum = (a: number, n: number) => { const r: number[] = []; let s = 0; for (let m = 0; m < n; m++) { s += ufs.reduce((t, u) => t + (B.meses(id, u, a)![m] as number), 0); r.push(s); } return r; };
  const linhas = ant.map((a) => cum(a, 12));
  const min = MESES_CURTOS.map((_, m) => Math.min(...linhas.map((l) => l[m]))), max = MESES_CURTOS.map((_, m) => Math.max(...linhas.map((l) => l[m])));
  const media = MESES_CURTOS.map((_, m) => linhas.reduce((s, l) => s + l[m], 0) / linhas.length);
  const fora = B.b.ufs.map((u) => u.sigla).filter((u) => !ufs.includes(u));
  return { id, rot: B.nomeCrime(id), tipo: 'acumulado', p: {
    meses: MESES_CURTOS, ano: Y, atual: cum(Y, M), min, max, media, aria: `${aria}: ${B.nomeCrime(id)}`,
    rotFaixa: P(A.faixa, { a0: ant.at(-1)!, a1: ant[0] }), rotMedia: P(A.media, { a0: ant.at(-1)!, a1: ant[0] }), rotApuracao: A.apuracao,
    fora: fora.length ? P(A.fora, { lista: siglasNomes(B.b, fora) }) : '', parcial: M < 12,
  } };
}

function ocorrencias(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.ocorrencias, B = baseOc(pais), b = B.b, a = B.anoC;
  const forasDe = (id: string) => B.brasil(id, a).fora;
  const barrasCrime = (id: string, mulheres = false) => {
    const itens = b.ufs.map((u) => { const v = r1(B.taxaUF(id, u.sigla, a, mulheres)); return { id: u.sigla, nome: u.nome, v, rot: num(v) }; });
    const br = B.brasil(id, a, mulheres);
    return barras(itens, `${A.taxa.aria}: ${B.nomeCrime(id)}`, { id, rot: B.nomeCrime(id), ref: br.taxa != null ? { nome: br.fora.length ? P(A.taxa.refSem, { pais: pais.nome, lista: br.fora.join(' e ') }) : pais.nome, v: br.taxa, rot: num(br.taxa) } : undefined });
  };
  const fora = forasDe(A.taxa.lista[0]);
  const notaFora = fora.length ? ' ' + P(A.taxa.faltam, { lista: siglasNomes(b, fora), ano: a }) : '';
  const formasAno = (A.ano.lista as string[]).map((id) => acumulado(B, id, A.ano.aria)).filter((f): f is Forma => !!f);
  // Saúde × polícia: mortes violentas intencionais da polícia (homicídio doloso + latrocínio + lesão seguida de morte + morte por intervenção) × homicídios do SIM, no mesmo ano.
  const aS = b.ano;
  const mvi = (l: string) => { const ids = A.saude.soma as string[]; const vs = ids.map((k) => B.noAno(k, l, aS)); const pp = B.popUF(l, aS); return vs.some((v) => v == null) || pp == null ? null : (vs.reduce<number>((s, v) => s + (v as number), 0) / pp) * 1e5; };
  const pontos = b.ufs.map((u) => { const x = taxa(b, u.sigla, 'homicidio'), y = r1(mvi(u.sigla)); return { id: u.sigla, nome: u.sigla, x, y, rotX: num(x), rotY: num(y) }; });
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'taxa', titulo: A.taxa.titulo, desc: P(A.taxa.desc, { ano: a }), nota: `${A.taxa.nota}${notaFora} ${B.fonte}`, selos: [T.anual], formas: (A.taxa.lista as string[]).map((id) => barrasCrime(id)), largo: true },
      ...(formasAno.length ? [{ id: 'ano', titulo: P(A.ano.titulo, { ano: B.ult.ano }), desc: P(A.ano.desc, { mes: MESES[B.ult.mes - 1], ano: B.ult.ano }), nota: `${A.ano.nota} ${B.fonte}`, selos: [T.mensal], formas: formasAno, largo: true }] : []),
      { id: 'saude', titulo: A.saude.titulo, desc: P(A.saude.desc, { ano: aS }), nota: `${A.saude.nota} ${B.fonte} ${b.fonte}`, formas: [{ id: 'pontos', tipo: 'pontos', p: { itens: pontos, referencia: (() => { const ids = A.saude.soma as string[]; let n = 0, pp = 0; for (const u of b.ufs) { const vs = ids.map((k) => B.noAno(k, u.sigla, aS)); const p0 = B.popUF(u.sigla, aS); if (vs.some((v) => v == null) || p0 == null) return undefined; n += vs.reduce<number>((t, v) => t + (v as number), 0); pp += p0; } return { nome: pais.nome, x: taxa(b, 'BR', 'homicidio'), y: r1((n / pp) * 1e5) }; })(), eixoX: A.saude.eixoX, eixoY: A.saude.eixoY, marcaX: (v: number) => nf(0).format(v), marcaY: (v: number) => nf(0).format(v), aria: A.saude.aria, textos: { semDado: T.semDado, de: T.de } } }] },
    ],
    aviso: A.aviso,
  };
}

// Feminicídio por estado (Sinesp), para a aba Contra a mulher.
function blocoFeminicidio(pais: any): Bloco | null {
  const A = cfg.abas.mulher.feminicidio, B = baseOc(pais), b = B.b, a = B.anoC;
  const itens = b.ufs.map((u) => { const v = B.taxaUF('feminicidio', u.sigla, a, true); return { id: u.sigla, nome: u.nome, v: v == null ? null : Math.round(v * 100) / 100, rot: num(v, 2) }; });
  if (itens.every((i) => i.v == null)) return null;
  const br = B.brasil('feminicidio', a, true);
  const fora = br.fora.length ? ' ' + P(cfg.abas.ocorrencias.taxa.faltam, { lista: siglasNomes(b, br.fora), ano: a }) : '';
  return { id: 'feminicidio', titulo: A.titulo, desc: P(A.desc, { ano: a }), nota: `${A.nota}${fora} ${B.fonte}`, selos: [T.anual],
    formas: [barras(itens, A.aria, { ref: br.taxa != null ? { nome: br.fora.length ? P(cfg.abas.ocorrencias.taxa.refSem, { pais: pais.nome, lista: br.fora.join(' e ') }) : pais.nome, v: br.taxa, rot: num(br.taxa, 2) } : undefined })] };
}

// São Paulo: crimes registrados por município (SSP-SP).
function spCrimes(pais: any, uf: string): Omit<Pagina, 'aba'> {
  const A = cfg.abas.spCrimes, b = base(pais), MIN = cfg.minimos;
  const o = carregarDados<any>('seguranca', pais.arquivos.seguranca.ocorrenciasMunicipios[uf]);
  const geo = carregarDados<any>('geo', pais.arquivos.geo.municipios?.[uf] ?? `brasil-${uf.toLowerCase()}-municipios`);
  const popI = carregarDados<any>('demografia', pais.estados.comPagina[uf].arquivos.demografia).indicadores;
  const a = o.publicado[o.ultimoAno] === 12 ? o.ultimoAno : o.ultimoAno - 1;
  const popDe = (c: string): number | null => { for (const k of ['estimativa-anterior', 'estimativa']) if (popI[k]?.periodo === a && popI[k].valores[c] != null) return popI[k].valores[c]; return popI.populacao?.valores[c] ?? null; };
  const noAno = (arr: (number | null)[] | null | undefined) => (arr && arr.every((v) => v != null) ? arr.reduce<number>((s, v) => s + (v as number), 0) : null);
  const fonte = P(cfg.fonte.ssp, { ano: a, data: dataLonga(o.baixadoEm) });
  const cid = geo.unidades.map((u: any) => ({ id: u.codigo as string, nome: u.nome as string, pop: popDe(u.codigo) }));
  const poucos = (c: any) => c.pop == null || c.pop < MIN.poucosCasos;
  const taxaC = (c: any, k: string) => { const n = noAno(o.valores[c.id]?.[a]?.[k]); return n == null || !c.pop ? null : r1((n / c.pop) * 1e5); };
  const popE = cid.reduce((s: number, c: any) => s + (c.pop ?? 0), 0);
  const taxaE = (k: string) => { const n = noAno(o.estado[a]?.[k]); return n == null ? null : r1((n / popE) * 1e5); };
  const nome = (k: string) => (A.crimes as Record<string, string>)[k] ?? o.delitos[k]?.nome ?? k;
  const faixas = (A.lista as string[]).map((k) => {
    const ref = taxaE(k);
    return { id: k, rot: nome(k), tipo: 'faixa', p: { itens: cid.map((c: any) => { const v = taxaC(c, k); return { id: c.id, nome: c.nome, v, rot: poucos(c) ? T.poucos : num(v), poucos: poucos(c) }; }), referencia: ref != null ? { nome: A.faixa.ref, v: ref, rot: num(ref) } : undefined, eixo: A.faixa.eixo, log: true, aria: `${A.faixa.aria}: ${nome(k)}`, textos: { buscar: A.faixa.buscar, cidades: A.faixa.cidades, posicao: A.faixa.posicao, poucos: T.poucos, semDado: T.semDado, nenhuma: A.faixa.nenhuma } } } as Forma;
  });
  const kDez = A.dez.crime as string;
  const grandes = cid.filter((c: any) => c.pop != null && c.pop >= MIN.ranking).map((c: any) => ({ id: c.id, nome: c.nome, v: taxaC(c, kDez), rot: num(taxaC(c, kDez)) })).filter((x: any) => x.v != null).sort((x: any, y: any) => y.v - x.v);
  const refE = taxaE(kDez); const ref = refE != null ? { nome: A.faixa.ref, v: refE, rot: num(refE) } : undefined;
  // Saúde × polícia: o mesmo ano nas duas bases, em números (não taxas), para o estado e as maiores cidades.
  const sm = carregarDados<any>('seguranca', pais.arquivos.seguranca.municipios[uf]);
  const aS = b.ano;
  const simC = (c: string) => sm.valores?.[String(aS)]?.[c]?.homicidio ?? (sm.valores?.[String(aS)] ? 0 : null);
  const sspC = (c: string) => noAno(o.valores[c]?.[aS]?.homicidio);
  const maiores = [...cid].filter((c: any) => c.pop != null).sort((x: any, y: any) => y.pop - x.pop).slice(0, A.saude.quantas);
  const simE = b.d.valores[String(aS)]?.[uf]?.obitos?.homicidio ?? null, sspE = noAno(o.estado[aS]?.homicidio);
  const linhasPar = [{ id: 'e', nome: b.nomeUf(uf), a: simE, b: sspE, ref: true }, ...maiores.map((c: any) => ({ id: c.id, nome: c.nome, a: simC(c.id), b: sspC(c.id) }))].map((l: any) => ({ ...l, rotA: int(l.a), rotB: int(l.b) }));
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'faixa', titulo: A.faixa.titulo, desc: P(A.faixa.desc, { ano: a, min: int(MIN.poucosCasos) }), nota: `${A.faixa.nota} ${fonte}`, selos: [T.anual], formas: faixas, largo: true, link: { href: `${pais.caminho}/${uf.toLowerCase()}/seguranca`, rot: A.voltar } },
      { id: 'dez', titulo: P(A.dez.titulo, { crime: nome(kDez).toLowerCase() }), desc: P(A.dez.desc, { min: int(MIN.ranking), ano: a }), nota: fonte, formas: [barras(grandes.slice(0, 10), `${A.dez.aria}: ${A.dez.maior}`, { id: 'maior', rot: A.dez.maior, ref }), barras(grandes.slice(-10).reverse(), `${A.dez.aria}: ${A.dez.menor}`, { id: 'menor', rot: A.dez.menor, ref })] },
      { id: 'saude', titulo: A.saude.titulo, desc: P(A.saude.desc, { ano: aS }), nota: `${A.saude.nota} ${P(cfg.fonte.ssp, { ano: aS, data: dataLonga(o.baixadoEm) })} ${P(cfg.fonte.simMun, { a1: aS, a2: aS, data: dataLonga(sm.baixadoEm) })}`, formas: [{ id: 'par', tipo: 'par', p: { linhas: linhasPar, rotA: A.saude.rotA, rotB: A.saude.rotB, subA: A.saude.subA, subB: A.saude.subB, aria: A.saude.aria } }], largo: true },
    ],
    aviso: A.aviso,
  };
}

// ---------- Prisões (Senappen, SISDEPEN; só estabelecimentos com celas físicas) ----------
function prisoes(pais: any): Omit<Pagina, 'aba'> {
  const A = cfg.abas.prisoes, b = base(pais);
  const d = carregarDados<any>('seguranca', pais.arquivos.seguranca.prisoes);
  const series = carregarDados<any>('demografia', pais.arquivos.demografia.series);
  const s = d.semestres.at(-1) as string; const [ano, sem] = s.split('-').map(Number);
  const rotSem = (x: string) => { const [a, k] = x.split('-'); return P(A.semestre, { sem: k, ano: a }); };
  const fonte = P(cfg.fonte.sisdepen, { sem: rotSem(s), data: dataLonga(d.baixadoEm) });
  const v = (u: string) => d.valores[u]?.[s] ?? null;
  const ufs = b.ufs.map((u) => u.sigla);
  // Brasil = soma dos estados com dado; se algum faltar, o total diz quais ficaram fora.
  const somaBR = (k: string, x = s) => { let t = 0; const fora: string[] = []; for (const u of ufs) { const y = d.valores[u]?.[x]?.[k]; if (y == null) fora.push(u); else t += y; } return { t, fora }; };
  const pop = (u: string) => series.projecao.valores[u]?.[String(ano)]?.pop ?? null;
  const popBR = ufs.reduce((t, u) => t + (pop(u) ?? 0), 0);
  const presosBR = somaBR('presos'), vagasBR = somaBR('vagas');
  const lot = (u: string) => { const x = v(u); return x && x.vagas ? (x.presos / x.vagas) * 100 : null; };
  const lotBR = vagasBR.t ? (presosBR.t / vagasBR.t) * 100 : null;
  const linhasLot = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: lot(u.sigla), rot: lot(u.sigla) == null ? T.semDado : int(Math.round(lot(u.sigla)!)) })).sort((x, y) => (y.v ?? -1) - (x.v ?? -1));
  const parte = (k: string) => (u: string) => { const x = v(u); return x && x.presos && x[k] != null ? (x[k] / x.presos) * 100 : null; };
  const barrasParte = (k: string, id: string, rot: string, aria: string) => {
    const f = parte(k); const t = somaBR(k).t;
    return barras(b.ufs.map((u) => { const y = r1(f(u.sigla)); return { id: u.sigla, nome: u.nome, v: y, rot: pct(y) }; }), aria, { id, rot, eixo: (x: number) => `${nf(0).format(x)}%`, ref: presosBR.t ? { nome: pais.nome, v: (t / presosBR.t) * 100, rot: pct((t / presosBR.t) * 100) } : undefined });
  };
  const taxa = (u: string) => { const x = v(u); const p = pop(u); return x && p ? (x.presos / p) * 1e5 : null; };
  // Linha do tempo do Brasil: presos em celas, vagas e prisão domiciliar.
  const sems = d.semestres as string[];
  const dom = (x: string) => ufs.reduce((t, u) => { const y = d.domiciliar[u]?.[x]; return y ? t + y.comTornozeleira + y.semTornozeleira : t; }, 0);
  const tempo = [
    { nome: A.tempo.presos, cor: 'var(--ink)', vals: sems.map((x) => somaBR('presos', x).t || null) },
    { nome: A.tempo.vagas, cor: 'var(--rampa-4)', vals: sems.map((x) => somaBR('vagas', x).t || null) },
    { nome: A.tempo.domiciliar, cor: 'var(--sg-ind)', vals: sems.map((x) => dom(x) || null) },
  ];
  const notaFora = presosBR.fora.length ? ' ' + P(A.fora, { lista: siglasNomes(b, presosBR.fora) }) : '';
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'vagas', titulo: A.vagas.titulo, desc: A.vagas.desc, nota: `${A.vagas.nota}${notaFora} ${fonte}`, selos: [T.semestral], largo: true,
        formas: [{ id: 'lotacao', tipo: 'lotacao', p: { lugar: pais.nome, n: lotBR == null ? null : Math.round(lotBR), linhas: linhasLot, textos: { caixa: A.vagas.caixa, sobra: A.vagas.sobra, falta: A.vagas.falta, cab: A.vagas.cab, semDado: T.semDado }, aria: A.vagas.aria } }] },
      { id: 'taxa', titulo: A.taxa.titulo, desc: P(A.taxa.desc, { sem: rotSem(s) }), nota: `${A.taxa.nota} ${fonte}`, selos: [T.semestral],
        formas: [barras(b.ufs.map((u) => { const y = r1(taxa(u.sigla)); return { id: u.sigla, nome: u.nome, v: y, rot: num(y, 0) }; }), A.taxa.aria, { ref: popBR ? { nome: pais.nome, v: (presosBR.t / popBR) * 1e5, rot: num((presosBR.t / popBR) * 1e5, 0) } : undefined })] },
      { id: 'provisorios', titulo: A.provisorios.titulo, desc: A.provisorios.desc, nota: `${A.provisorios.nota} ${fonte}`, selos: [T.semestral],
        formas: [barrasParte('provisorios', 'provisorios', A.provisorios.titulo, A.provisorios.aria)] },
      { id: 'tempo', titulo: P(A.tempo.titulo, { a0: sems[0].slice(0, 4) }), desc: A.tempo.desc, nota: `${A.tempo.nota} ${fonte}`, selos: [T.semestral], largo: true,
        formas: [{ id: 'linhas', tipo: 'linhas', p: { faixas: sems.map(rotSem), rotX: sems.map((x, i) => (x.endsWith('-1') || i === 0 ? x.slice(0, 4) : '')), series: tempo, unidade: A.tempo.unidade, aria: A.tempo.aria } }] },
      { id: 'atividades', titulo: A.atividades.titulo, desc: A.atividades.desc, nota: `${A.atividades.nota} ${fonte}`, selos: [T.semestral],
        formas: [barrasParte('trabalham', 'trabalham', A.atividades.trabalham, `${A.atividades.aria}: ${A.atividades.trabalham}`), barrasParte('estudam', 'estudam', A.atividades.estudam, `${A.atividades.aria}: ${A.atividades.estudam}`)] },
    ],
    aviso: A.aviso,
  };
}

// ---------- São Paulo por município ----------
function sp(pais: any, uf: string): Omit<Pagina, 'aba'> {
  const A = cfg.abas.sp, b = base(pais);
  const m = carregarDados<any>('seguranca', pais.arquivos.seguranca.municipios[uf]);
  const geo = carregarDados<any>('geo', pais.arquivos.geo.municipios?.[uf] ?? `brasil-${uf.toLowerCase()}-municipios`);
  const [a1, a2] = [m.anosTres[0], m.anosTres.at(-1)];
  const fonte = P(cfg.fonte.simMun, { a1, a2, data: dataLonga(m.baixadoEm) });
  const MIN = cfg.minimos;
  const cid = geo.unidades.map((u: any) => ({ id: u.codigo as string, nome: u.nome as string, x: m.tres[u.codigo] }));
  const poucos = (c: any) => !c.x || c.x.pop < MIN.poucosCasos;
  const tE = (k: string) => { const s = m.anosTres.reduce((t: number, a: number) => t + (b.d.valores[String(a)][uf].obitos[k] ?? 0), 0); const pp = m.anosTres.reduce((t: number, a: number) => t + (b.d.valores[String(a)][uf].pop ?? 0), 0) / 3; return r1((s / 3 / pp) * 1e5); };
  const refH = tE('homicidio');
  const faixa = { id: 'faixa', rot: 'Cidade por cidade', icone: 'barras', tipo: 'faixa', p: { itens: cid.map((c: any) => ({ id: c.id, nome: c.nome, v: c.x?.taxa.homicidio ?? null, rot: poucos(c) ? T.poucos : num(c.x?.taxa.homicidio ?? null), poucos: poucos(c) })), referencia: refH != null ? { nome: A.faixa.ref, v: refH, rot: num(refH) } : undefined, eixo: A.faixa.eixo, aria: A.faixa.aria, textos: { buscar: A.faixa.buscar, cidades: A.faixa.cidades, posicao: A.faixa.posicao, poucos: T.poucos, semDado: T.semDado, nenhuma: A.faixa.nenhuma } } };
  const valsMapa = Object.fromEntries(cid.map((c: any) => [c.id, poucos(c) ? null : c.x?.taxa.homicidio ?? null]));
  const geoMapa = { largura: geo.largura, altura: geo.altura, unidades: geo.unidades.map((u: any) => ({ sigla: u.codigo, nome: u.nome, caminho: u.caminho, centro: u.centro ?? [0, 0] })) };
  const cortes = cortes6(Object.values(valsMapa));
  const leg = cortes.map((c, i) => ({ classe: 'c' + i, rot: (i === 0 ? 'até ' : `${num(cortes[i - 1])} a `) + num(c) }));
  leg.push({ classe: 'c5', rot: `mais de ${num(cortes[4])}` }, { classe: 'sem', rot: T.poucos });
  const mapa: Forma = { id: 'mapa', rot: 'Mapa', icone: 'mapa', tipo: 'mapa', p: { geo: geoMapa, mapa: { margem: { cima: 4, direita: 4, baixo: 4, esquerda: 4 }, chamadas: {} }, valores: valsMapa, rotulos: Object.fromEntries(Object.entries(valsMapa).map(([k, v]) => [k, v == null ? T.poucos : `${num(v as number)} ${T.porMil}`])), cortes, legenda: leg, aria: A.faixa.aria } };
  const grandes = cid.filter((c: any) => c.x && c.x.pop >= MIN.ranking && c.x.taxa.homicidio != null).map((c: any) => ({ id: c.id, nome: c.nome, v: c.x.taxa.homicidio, rot: num(c.x.taxa.homicidio) }));
  const ord = [...grandes].sort((x, y) => y.v - x.v);
  const ref = refH != null ? { nome: A.faixa.ref, v: refH, rot: num(refH) } : undefined;
  const maior = barras(ord.slice(0, 10), `${A.dez.aria}: ${A.dez.maior}`, { id: 'maior', rot: A.dez.maior, ref });
  const menor = barras(ord.slice(-10).reverse(), `${A.dez.aria}: ${A.dez.menor}`, { id: 'menor', rot: A.dez.menor, ref });
  const pts = cid.filter((c: any) => !poucos(c)).map((c: any) => ({ id: c.id, nome: c.nome, x: c.x.taxa.transito, y: c.x.taxa.homicidio, rotX: num(c.x.taxa.transito), rotY: num(c.x.taxa.homicidio) }));
  const lider = (c: any) => { let mx: string | null = null; for (const k of CAUSAS3) if (c.x.taxa[k] != null && (mx == null || c.x.taxa[k] > c.x.taxa[mx])) mx = k; return mx; };
  const conta = Object.fromEntries(CAUSAS3.map((k) => [k, 0])) as Record<string, number>;
  for (const c of cid) if (!poucos(c)) { const l = lider(c); if (l) conta[l]++; }
  const nComp = Object.values(conta).reduce((s, x) => s + x, 0);
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'faixa', titulo: A.faixa.titulo, desc: P(A.faixa.desc, { a1, a2, min: int(MIN.poucosCasos) }), nota: fonte, selos: [T.anual], formas: [faixa, mapa], largo: true, link: { href: `${pais.caminho}/${uf.toLowerCase()}/seguranca/crimes-registrados`, rot: A.linkCrimes } },
      { id: 'dez', titulo: A.dez.titulo, desc: P(A.dez.desc, { min: int(MIN.ranking) }), nota: fonte, formas: [maior, menor] },
      { id: 'causa', titulo: A.causa.titulo, desc: P(A.causa.desc, { a1, a2 }), nota: fonte, formas: [{ id: 'causa', tipo: 'dividida', p: { linhas: CAUSAS3.map((k) => ({ id: 'q' + k, nome: C[k].nome, esq: `${int(conta[k])} de ${int(nComp)}`, partes: [{ w: (conta[k] / (nComp || 1)) * 100, cor: C[k].cor, t: C[k].nome }] })), escala: 'max', aria: A.causa.aria } }] },
      { id: 'nuvem', titulo: A.nuvem.titulo, desc: P(A.nuvem.desc, { a1, a2 }), nota: fonte, formas: [{ id: 'pontos', tipo: 'pontos', p: { itens: pts, referencia: { nome: A.faixa.ref, x: tE('transito'), y: refH }, eixoX: A.nuvem.eixoX, eixoY: A.nuvem.eixoY, marcaX: (v: number) => nf(0).format(v), marcaY: (v: number) => nf(0).format(v), aria: A.nuvem.aria, textos: { semDado: T.semDado, de: T.de } } }] },
    ],
    aviso: T.cvv,
  };
}

const MONTADORES: Record<string, (pais: any, uf?: string) => Omit<Pagina, 'aba'>> = {
  visao, causa, homicidios, quem, como, mulher, ocorrencias, prisoes, 'sp-visao': (p, uf) => sp(p, uf ?? 'SP'), 'sp-crimes': (p, uf) => spCrimes(p, uf ?? 'SP'),
};
export function paginaSeguranca(pais: any, aba: string, uf?: string): Pagina {
  const m = MONTADORES[aba];
  if (!m) throw new Error(`Aba de Segurança sem montador: ${aba}`);
  return { aba, ...m(pais, uf) };
}
