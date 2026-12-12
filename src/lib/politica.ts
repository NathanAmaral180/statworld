// Tema Política (design da rodada 8, reescrito no molde da rodada 14). Monta cada aba como uma lista de blocos
// "pergunta + forma(s) + fonte", a partir de dados/politica/ e dos textos de src/config/temas/politica.json.
// Nenhum número é escrito aqui: tudo vem dos arquivos de dados. Sem dado = null (na tela, "sem dado"), nunca zero.
import cfg from '../config/temas/politica.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';

const T = cfg.textos;
const P = cfg.partidos;
const LISTA = P.lista as Record<string, { nome: string; h?: number; apelidos?: string[] }>;
const FUSOES = P.fusoes as Record<string, string>;

// ---------- números e textos ----------
const nf = (d = 0) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const pct = (v: number | null, d = 1) => (v == null || !isFinite(v) ? T.semDado : nf(d).format(v) + '%');
export const int = (v: number | null) => (v == null ? T.semDado : nf(0).format(v));
export function reais(v: number | null, d = 1) {
  if (v == null) return T.semDado;
  const a = Math.abs(v);
  if (a >= 1e9) return `R$ ${nf(d).format(v / 1e9)} bi`;
  if (a >= 1e6) return `R$ ${nf(d).format(v / 1e6)} mi`;
  if (a >= 1e4) return `R$ ${nf(0).format(v / 1e3)} mil`;
  return `R$ ${nf(2).format(v)}`;
}
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export function dataLonga(s: string) {
  // aceita 2026-12-11 e 11/12/2026
  let a: string, m: string, d: string;
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) [a, m, d] = s.slice(0, 10).split('-');
  else [d, m, a] = s.split('/');
  return `${+d} de ${MESES[+m - 1]} de ${a}`;
}
const mesAno = (ano: number | string, mes: number) => `${MESES[mes - 1]} de ${ano}`;
const preencher = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? `{${k}}`));
const sinal = (v: number) => (v > 0 ? `+${int(v)}` : v < 0 ? `−${int(-v)}` : '0');
const MIN = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
export const nomeProprio = (s: string) =>
  s.toLowerCase().split(/\s+/).map((w, i) => (i > 0 && MIN.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');

// ---------- partidos e cores ----------
const APELIDO: Record<string, string> = {};
for (const [k, v] of Object.entries(LISTA)) for (const a of v.apelidos ?? []) APELIDO[a] = k;
export const canon = (s: string) => APELIDO[s] ?? s;
export const nomePartido = (s: string) => LISTA[canon(s)]?.nome ?? s;
const slug = (s: string) => canon(s).normalize('NFD').replace(/[^\w]/g, '').toLowerCase();
const temCor = (s: string) => LISTA[canon(s)]?.h != null;
// Cor de um partido no degrau k (0 a 5; 4 = cor cheia de pontos, barras e placar). Sem cor própria = cinza.
export const corPartido = (s: string, k = 4) => (temCor(s) ? `var(--pp-${slug(s)}-${k})` : 'var(--pp-cinza)');

// Variáveis CSS das cores dos partidos, nos dois temas (a mesma claridade e saturação para todos).
export function cssPartidos() {
  const linhas = (t: 'claro' | 'escuro') => {
    const e = P.escala[t];
    const out = [`--pp-cinza:${P.escala.cinza[t]};`];
    for (const [k, v] of Object.entries(LISTA)) if (v.h != null) for (let i = 0; i < 6; i++) out.push(`--pp-${slug(k)}-${i}:oklch(${e.L[i]} ${e.C[i]} ${v.h});`);
    return out.join('');
  };
  return `:root{${linhas('claro')}}:root[data-theme="dark"]{${linhas('escuro')}}`;
}

// ---------- dados ----------
const dado = (n: string) => carregarDados<any>('politica', n);
function base(pais: any) {
  const { geo, unidades } = contextoDoPais(pais, 'estado');
  const ufs = unidades.map((u: any) => ({ codigo: String(u.codigo), sigla: u.sigla as string, nome: u.nome as string, regiao: u.regiao as string }));
  const nomeUf = (s: string) => ufs.find((u) => u.sigla === s)?.nome ?? s;
  return { geo, mapa: pais.mapa, ufs, nomeUf };
}

// ---------- tipos dos blocos ----------
export interface Forma { id: string; rot?: string; curto?: string; icone?: string; tipo: string; p: any }
export interface Cartao {
  foco?: string; selo: string; sobre: string; lugar: string; numero: string; unidade?: string; rotulo: string;
  titCoracao: string; linhas: { nome: string; cor: string; v: string; w: number }[]; fatos: { r: string; v: string }[]; fonte: string;
}
export interface Bloco {
  id: string; titulo?: string; desc?: string; nota?: string; selos?: string[];
  formas: Forma[]; lado?: { base: Cartao; cartoes: Cartao[] }; comoLer?: { tit: string; txt: string }; largo?: boolean;
}
export interface Pagina { aba: string; titulo: string; descricao: string; blocos: Bloco[]; css: string }

const textosListas = { semDado: T.semDado, verTodos: T.verTodos, mostrarMenos: T.mostrarMenos };

// Barras em ordem (FormaBarras) a partir de pares [id, nome, valor, rótulo].
function barras(itens: { id: string; nome: string; v: number | null; rot: string }[], aria: string, o: { limite?: number; ref?: { nome: string; v: number; rot: string }; eixo?: (v: number) => string } = {}): Forma {
  return { id: 'barras', rot: 'Barras', icone: 'barras', tipo: 'barras', p: { itens, referencia: o.ref, limite: o.limite ?? 0, rotuloEixo: o.eixo, aria, textos: textosListas } };
}
// Mapa com cor própria por estado (partido, vantagem) ou pelos cortes do site (medida numérica).
function mapaCores(b: ReturnType<typeof base>, cores: Record<string, string | null>, rotulos: Record<string, string>, legenda: { cor: string; rot: string }[], aria: string): Forma {
  const valores = Object.fromEntries(b.ufs.map((u) => [u.sigla, cores[u.sigla] == null ? null : 1]));
  return { id: 'mapa', rot: 'Mapa', icone: 'mapa', tipo: 'mapa', p: { geo: b.geo, mapa: b.mapa, valores, rotulos, cortes: [], legenda: [], cores, legendaCores: legenda, aria } };
}
function mapaMedida(b: ReturnType<typeof base>, vals: Record<string, number | null>, rotulos: Record<string, string>, fmt: (v: number) => string, aria: string): Forma {
  const v = Object.values(vals).filter((x): x is number => x != null).sort((a, z) => a - z);
  const q = (p: number) => v[Math.min(v.length - 1, Math.floor(p * v.length))];
  const cortes = [1, 2, 3, 4, 5].map((k) => q(k / 6));
  const leg = cortes.map((c, i) => ({ classe: 'c' + i, rot: (i === 0 ? 'até ' : `${fmt(cortes[i - 1])} a `) + fmt(c) }));
  leg.push({ classe: 'c5', rot: `mais de ${fmt(cortes[4])}` });
  if (Object.values(vals).some((x) => x == null)) leg.push({ classe: 'sem', rot: T.semDado });
  return { id: 'mapa', rot: 'Mapa', icone: 'mapa', tipo: 'mapa', p: { geo: b.geo, mapa: b.mapa, valores: vals, rotulos, cortes, legenda: leg, aria } };
}
// Partidos em ordem do número, com os menores juntos em "Outros" (cinza) quando passam do máximo por tela.
function agruparPartidos(cont: Record<string, number>, max = P.maxNaTela) {
  const l = Object.entries(cont).map(([k, n]) => [canon(k), n] as [string, number]).sort((a, z) => z[1] - a[1]);
  const junto: Record<string, number> = {};
  for (const [k, n] of l) junto[k] = (junto[k] ?? 0) + n;
  const ord = Object.entries(junto).sort((a, z) => z[1] - a[1]);
  const top = ord.slice(0, max).map(([k, n]) => ({ id: k, nome: nomePartido(k), n, cor: corPartido(k) }));
  const resto = ord.slice(max);
  if (resto.length) top.push({ id: 'outros', nome: `${T.outros} (${resto.map(([k]) => nomePartido(k)).join(', ')})`, n: resto.reduce((s, [, n]) => s + n, 0), cor: 'var(--pp-cinza)' });
  return top;
}
// Divide 100 lugares pelo maior resto.
function cem(grupos: { id: string; n: number }[]) {
  const tot = grupos.reduce((s, g) => s + g.n, 0);
  const q = grupos.map((g) => ({ id: g.id, ex: (g.n / tot) * 100 }));
  const r = q.map((x) => ({ id: x.id, n: Math.floor(x.ex), resto: x.ex - Math.floor(x.ex) }));
  let falta = 100 - r.reduce((s, x) => s + x.n, 0);
  [...r].sort((a, z) => z.resto - a.resto).forEach((x) => { if (falta > 0) { x.n++; falta--; } });
  return Object.fromEntries(r.map((x) => [x.id, x.n]));
}
const somaVals = (o: Record<string, number>) => Object.values(o).reduce((s, v) => s + v, 0);

// ================= ABAS =================
type Montador = (pais: any) => Omit<Pagina, 'aba' | 'css'>;

const eleicoes = () => dado('brasil-eleicoes-2026');
const fonte2026 = (e: any) => preencher(T.fonteTse2026, { data: dataLonga(e.fonte.arquivosGeradosEm) });

// ---------- Presidente ----------
function presidente(pais: any) {
  const A = cfg.abas.presidente;
  const b = base(pais);
  const e = eleicoes();
  const C = e.candidatos;
  const t2 = e.presidente['2'], t1 = e.presidente['1'];
  const datas = e.fonte.datasDosTurnos;
  const br = t2.BR;
  const ord = Object.entries(br.votos as Record<string, number>).sort((a, z) => z[1] - a[1]);
  const [sqA, sqB] = [ord[0][0], ord[1][0]];
  const cand = (sq: string) => ({ sq, nome: nomeProprio(C[sq].nome), partido: C[sq].partido, cor: corPartido(C[sq].partido) });
  const cA = cand(sqA), cB = cand(sqB);
  const pctDe = (l: any, sq: string) => (l?.votos?.[sq] != null ? (l.votos[sq] / l.validos) * 100 : null);
  const pA = pctDe(br, sqA)!, pB = pctDe(br, sqB)!;
  const turnoRot = `${T.segundoTurno} · ${dataLonga(datas['2'])}`;
  const fonte = fonte2026(e);
  const resumo = (l: any) => [
    { r: A.resumo[0], v: pct((l.comparecimento / l.aptos) * 100) },
    { r: A.resumo[1], v: pct((l.abstencoes / l.aptos) * 100) },
    { r: A.resumo[2], v: pct((l.brancos / l.comparecimento) * 100) },
    { r: A.resumo[3], v: pct((l.nulos / l.comparecimento) * 100) },
  ];
  const placar = {
    kick: preencher(A.kick, { turno: T.segundoTurno }), selo: T.oficial,
    frase: preencher(A.frase, { vencedor: cA.nome, pct: pct(pA), segundo: cB.nome, pct2: pct(pB) }),
    cands: [cA, cB].map((c, i) => ({ ...c, partidoNome: nomePartido(c.partido), pct: pct(i ? pB : pA), votos: `${int(br.votos[c.sq])} ${T.votos}`, eleito: C[c.sq].situacao === 'ELEITO' ? T.eleito : null })),
    barra: [{ w: pA, cor: cA.cor }, { w: pB, cor: cB.cor }], metade: A.metade,
    resumo: resumo(br), fonte: `${fonte} ${A.nota}`,
  };
  // 1º turno no Brasil
  const o1 = Object.entries(t1.BR.votos as Record<string, number>).sort((a, z) => z[1] - a[1]);
  const primeiro = barras(o1.map(([sq, v]) => ({ id: 'c' + sq, nome: `${nomeProprio(C[sq].nome)} (${nomePartido(C[sq].partido)})`, v: (v / t1.BR.validos) * 100, rot: pct((v / t1.BR.validos) * 100) })), A.primeiro.aria, { limite: 5 });

  // Estados: barras divididas e mapa de duas cores
  const linhaUf = (uf: string) => {
    const l = t2[uf];
    if (!l) return null;
    const a = pctDe(l, sqA), z = pctDe(l, sqB);
    return a == null || z == null ? null : { a, z, l };
  };
  const linhas = b.ufs.map((u) => ({ u, d: linhaUf(u.sigla) }));
  const ordUf = [...linhas].sort((x, y) => (x.d == null ? 1 : y.d == null ? -1 : y.d.a - x.d.a));
  const dividida = {
    id: 'barras', rot: A.estados.formas.barras, icone: 'barras', tipo: 'dividida',
    p: {
      cab: [cA.nome, '← ' + A.metade + ' →', cB.nome], metade: true,
      linhas: ordUf.map(({ u, d }) => ({ id: u.sigla, nome: u.nome, esq: d ? pct(d.a) : T.semDado, dir: d ? pct(d.z) : '', partes: d ? [{ w: d.a, cor: cA.cor }, { w: d.z, cor: cB.cor }] : null })),
      aria: A.estados.titulo,
    },
  };
  const E = P.quaseEmpate;
  const degrau = (m: number) => (m <= 10 ? 2 : m <= 20 ? 3 : m <= 35 ? 4 : 5);
  const cores: Record<string, string | null> = {}, rot: Record<string, string> = {};
  for (const { u, d } of linhas) {
    if (!d) { cores[u.sigla] = null; rot[u.sigla] = T.semDado; continue; }
    const m = d.a - d.z;
    cores[u.sigla] = Math.abs(m) <= E ? 'var(--pp-cinza)' : corPartido((m > 0 ? cA : cB).partido, degrau(Math.abs(m)));
    rot[u.sigla] = `${cA.nome} ${pct(d.a)}, ${cB.nome} ${pct(d.z)}`;
  }
  const legenda = [
    ...[2, 3, 4, 5].map((k, i) => ({ cor: corPartido(cA.partido, k), rot: i === 0 ? preencher(A.estados.legendaVantagem, { nome: cA.nome }) : '' })),
    { cor: 'var(--pp-cinza)', rot: A.estados.legendaEmpate },
    ...[2, 3, 4, 5].map((k, i) => ({ cor: corPartido(cB.partido, k), rot: i === 0 ? preencher(A.estados.legendaVantagem, { nome: cB.nome }) : '' })),
  ];
  const mapa = mapaCores(b, cores, rot, legenda, A.estados.titulo);
  mapa.p.legendaFaixas = [
    { nome: preencher(A.estados.legendaVantagem, { nome: cA.nome }), cores: [5, 4, 3, 2].map((k) => corPartido(cA.partido, k)) },
    { nome: A.estados.legendaEmpate, cores: ['var(--pp-cinza)'] },
    { nome: preencher(A.estados.legendaVantagem, { nome: cB.nome }), cores: [2, 3, 4, 5].map((k) => corPartido(cB.partido, k)) },
  ];
  const fatos = (l: any) => [
    { r: A.estados.fatos[0], v: pct((l.comparecimento / l.aptos) * 100) },
    { r: A.estados.fatos[1], v: pct((l.abstencoes / l.aptos) * 100) },
    { r: A.estados.fatos[2], v: pct(((l.brancos + l.nulos) / l.comparecimento) * 100) },
  ];
  const rotuloCartao = preencher(A.estados.rotuloCartao, { turno: T.segundoTurno });
  const cartaoDe = (lugar: string, sobre: string, l: any, a: number, z: number, foco?: string): Cartao => {
    const ganhaA = a >= z;
    const w = ganhaA ? cA : cB;
    return {
      foco, selo: T.oficial, sobre, lugar, numero: pct(ganhaA ? a : z), rotulo: `${w.nome} · ${rotuloCartao}`, titCoracao: A.estados.titulo,
      linhas: [{ nome: cA.nome, cor: cA.cor, v: pct(a), w: a }, { nome: cB.nome, cor: cB.cor, v: pct(z), w: z }],
      fatos: fatos(l), fonte,
    };
  };
  const cartoes = linhas.filter((x) => x.d).map(({ u, d }) => cartaoDe(u.nome, `${u.regiao} · estado`, d!.l, d!.a, d!.z, u.sigla));

  // Regiões: barras do tamanho dos votos válidos
  const regs: Record<string, { v: number; a: number; z: number }> = {};
  for (const u of b.ufs) {
    const l = t2[u.sigla];
    if (!l) continue;
    const r = (regs[u.regiao] ??= { v: 0, a: 0, z: 0 });
    r.v += l.validos; r.a += l.votos[sqA] ?? 0; r.z += l.votos[sqB] ?? 0;
  }
  const maxV = Math.max(...Object.values(regs).map((r) => r.v));
  const regioes = {
    id: 'regioes', tipo: 'dividida',
    p: {
      tamanho: true,
      linhas: Object.entries(regs).sort((x, y) => y[1].v - x[1].v).map(([n, r]) => ({
        id: 'r-' + n, nome: n, extra: preencher(A.regioes.validos, { n: int(r.v) }), largura: (r.v / maxV) * 100,
        esq: `${cA.nome} ${pct((r.a / r.v) * 100)}`, dir: `${cB.nome} ${pct((r.z / r.v) * 100)}`,
        partes: [{ w: (r.a / r.v) * 100, cor: cA.cor }, { w: (r.z / r.v) * 100, cor: cB.cor }],
      })),
      aria: A.regioes.titulo,
    },
  };
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'placar', formas: [{ id: 'placar', tipo: 'placar', p: placar }], comoLer: { tit: A.primeiro.titulo, txt: preencher(A.primeiro.desc, { data: dataLonga(datas['1']) }) }, lateral: primeiro } as any,
      { id: 'estados', titulo: A.estados.titulo, desc: A.estados.desc, nota: fonte, formas: [dividida, mapa], lado: { base: cartaoDe('Brasil', `País · ${b.ufs.length} estados`, br, pA, pB), cartoes } },
      { id: 'regioes', titulo: A.regioes.titulo, desc: A.regioes.desc, nota: fonte, formas: [regioes] },
    ],
  };
}

// ---------- Governador ----------
function vencedorUf(e: any, cargo: 'governador', uf: string) {
  const t = e[cargo]['2']?.[uf] ? '2' : '1';
  const l = e[cargo][t][uf];
  if (!l) return null;
  const ord = Object.entries(l.votos as Record<string, number>).sort((a, z) => z[1] - a[1]);
  const sq = ord.find(([s]) => e.candidatos[s]?.situacao === 'ELEITO')?.[0];
  if (!sq) return null;
  return { sq, c: e.candidatos[sq], turno: +t, pct: (l.votos[sq] / l.validos) * 100 };
}
function governador(pais: any) {
  const A = cfg.abas.governador;
  const b = base(pais);
  const e = eleicoes();
  const fonte = fonte2026(e);
  const v = b.ufs.map((u) => ({ u, w: vencedorUf(e, 'governador', u.sigla) }));
  const cont: Record<string, number> = {};
  for (const x of v) if (x.w) cont[canon(x.w.c.partido)] = (cont[canon(x.w.c.partido)] ?? 0) + 1;
  const partidos = Object.entries(cont).map(([k, n]) => ({ id: 'p-' + slug(k), nome: nomePartido(k), v: n, rot: int(n) }));
  const cores = Object.fromEntries(v.map(({ u, w }) => [u.sigla, w ? corPartido(w.c.partido) : null]));
  const rot = Object.fromEntries(v.map(({ u, w }) => [u.sigla, w ? `${nomeProprio(w.c.nome)} (${nomePartido(w.c.partido)})` : T.semDado]));
  const legenda = Object.entries(cont).sort((a, z) => z[1] - a[1]).map(([k, n]) => ({ cor: corPartido(k), rot: `${nomePartido(k)} (${n})` }));
  const tabela = {
    id: 'lista', rot: 'Lista', icone: 'barras', tipo: 'tabela',
    p: {
      cols: A.lista.cols, num: [3],
      linhas: v.filter((x) => x.w).sort((x, y) => y.w!.pct - x.w!.pct).map(({ u, w }) => ({ id: u.sigla, cel: [u.nome, nomeProprio(w!.c.nome), { ponto: corPartido(w!.c.partido), txt: nomePartido(w!.c.partido) }, pct(w!.pct), `${w!.turno}º`] })),
    },
  };
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'partidos', titulo: A.partidos.titulo, desc: A.partidos.desc, nota: fonte, formas: [barras(partidos, A.partidos.aria)] },
      { id: 'estados', titulo: A.mapa.titulo, desc: A.mapa.desc, nota: fonte, formas: [tabela, mapaCores(b, cores, rot, legenda, A.mapa.titulo)], largo: true },
    ],
  };
}

// ---------- Senado ----------
function senado(pais: any) {
  const A = cfg.abas.senado;
  const b = base(pais);
  const e = eleicoes();
  const fonte = fonte2026(e);
  const eleitos = Object.entries(e.candidatos as Record<string, any>).filter(([, c]) => c.cargo === 'senador' && c.situacao === 'ELEITO');
  const cont: Record<string, number> = {};
  for (const [, c] of eleitos) cont[canon(c.partido)] = (cont[canon(c.partido)] ?? 0) + 1;
  const grupos = agruparPartidos(cont);
  const top = grupos[0];
  const linhas = eleitos.map(([sq, c]) => {
    const l = e.senador['1'][c.uf];
    const p = l?.votos?.[sq] != null ? (l.votos[sq] / l.validos) * 100 : null;
    return { id: c.uf, ord: b.nomeUf(c.uf), cel: [b.nomeUf(c.uf), nomeProprio(c.nome), { ponto: corPartido(c.partido), txt: nomePartido(c.partido) }, pct(p)] };
  }).sort((x, y) => x.ord.localeCompare(y.ord, 'pt-BR'));
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      {
        id: 'hemiciclo', titulo: A.hemiciclo.titulo, desc: preencher(A.frase, { n: eleitos.length, partido: top.nome, m: top.n }) + ' ' + A.hemiciclo.desc, nota: fonte,
        formas: [{ id: 'hemiciclo', tipo: 'hemiciclo', p: { partidos: grupos, totalRot: int(eleitos.length), totalSub: A.hemiciclo.total, rotulo: A.hemiciclo.titulo } }],
      },
      { id: 'lista', titulo: A.lista.titulo, desc: A.lista.desc, nota: fonte, formas: [{ id: 'lista', tipo: 'tabela', p: { cols: A.lista.cols, num: [3], linhas } }], largo: true },
    ],
  };
}

// ---------- Câmara eleita ----------
function camara(pais: any) {
  const A = cfg.abas.camara;
  const b = base(pais);
  const e = eleicoes();
  const cam = dado('brasil-camara-2026');
  const fonte = fonte2026(e);
  const D = e.deputados.deputadoFederal;
  const eleitos = (D.eleitos as string[]).map((sq) => e.candidatos[sq]).filter(Boolean);
  const total = cam.bancadas.posse.deputados as number;
  const pend = total - eleitos.length;
  const cont: Record<string, number> = {};
  for (const c of eleitos) cont[canon(c.partido)] = (cont[canon(c.partido)] ?? 0) + 1;
  const grupos = agruparPartidos(cont, 99);
  const hem = [...grupos];
  if (pend > 0) hem.push({ id: 'pendente', nome: preencher(A.hemiciclo.pendentes, { uf: D.pendentes.map(b.nomeUf).join(', ') }), n: pend, cor: '', pendente: true } as any);
  const top = grupos[0];
  let frase = preencher(A.frase, { partido: top.nome, n: top.n, total });
  if (pend > 0) frase += ' ' + preencher(A.pendente, { definidas: eleitos.length, total, pend, estados: D.pendentes.map(b.nomeUf).join(', ') });
  // posse 2023 com fusões juntas
  const posse: Record<string, number> = {};
  for (const [k, n] of Object.entries(cam.bancadas.posse.porPartido as Record<string, number>)) {
    const kk = canon(FUSOES[k] ?? k);
    posse[kk] = (posse[kk] ?? 0) + n;
  }
  const todos = [...new Set([...Object.keys(cont), ...Object.keys(posse)])].sort((x, y) => (cont[y] ?? 0) - (cont[x] ?? 0) || (posse[y] ?? 0) - (posse[x] ?? 0));
  const fus = Object.entries(FUSOES).map(([a, z]) => `${nomePartido(a)} → ${nomePartido(z)}`).join(', ');
  const bancadas = {
    cols: A.bancadas.cols, num: [1, 2, 3],
    linhas: todos.map((k) => ({ id: 'p-' + slug(k), cel: [{ ponto: corPartido(k), txt: nomePartido(k) }, int(cont[k] ?? 0), int(posse[k] ?? 0), sinal((cont[k] ?? 0) - (posse[k] ?? 0))] })),
  };
  // votos × cadeiras (sem os estados pendentes)
  const vp = D.votosPartido.BR as Record<string, number[]>;
  const totV = Object.values(vp).reduce((s, x) => s + x[0] + x[1], 0);
  const vot: Record<string, number> = {};
  for (const [k, x] of Object.entries(vp)) vot[canon(k)] = (vot[canon(k)] ?? 0) + x[0] + x[1];
  const vc = Object.keys(vot).filter((k) => vot[k] / totV >= 0.005 || cont[k]).sort((x, y) => vot[y] - vot[x]).map((k) => {
    const pv = (vot[k] / totV) * 100, pc = ((cont[k] ?? 0) / eleitos.length) * 100;
    const d = pc - pv;
    return { id: 'p-' + slug(k), cel: [{ ponto: corPartido(k), txt: nomePartido(k) }, pct(pv), pct(pc), (Math.abs(d) < 0.05 ? '' : d > 0 ? '+' : '−') + nf(1).format(Math.abs(d)) + ' pt'] };
  });
  // por estado: um ponto por deputado
  const porUf: Record<string, string[]> = {};
  for (const c of eleitos) (porUf[c.uf] ??= []).push(canon(c.partido));
  const ufsPend = new Set(D.pendentes as string[]);
  const pontos = b.ufs.map((u) => {
    const l = porUf[u.sigla] ?? [];
    const c: Record<string, number> = {};
    for (const p of l) c[p] = (c[p] ?? 0) + 1;
    const ord = Object.entries(c).sort((x, y) => y[1] - x[1]);
    return {
      id: u.sigla, nome: u.nome, n: ufsPend.has(u.sigla) ? null : l.length,
      pontos: ord.flatMap(([p, n]) => Array.from({ length: n }, () => ({ cor: corPartido(p), t: nomePartido(p) }))),
      rot: ufsPend.has(u.sigla) ? T.pendenteTse : int(l.length),
      dica: ord.map(([p, n]) => `${nomePartido(p)} ${n}`).join(', '),
    };
  }).sort((x, y) => (y.n ?? -1) - (x.n ?? -1));
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      {
        id: 'hemiciclo', titulo: A.hemiciclo.titulo, desc: frase + ' ' + A.hemiciclo.desc, nota: fonte, selos: pend > 0 ? [T.oficial, T.pendenteTse] : [T.oficial],
        formas: [{ id: 'hemiciclo', tipo: 'hemiciclo', p: { partidos: hem, totalRot: int(total), totalSub: A.hemiciclo.total, rotulo: A.hemiciclo.titulo, legendaLista: true } }],
      },
      { id: 'bancadas', titulo: A.bancadas.titulo, desc: preencher(A.bancadas.desc, { fusoes: fus }), nota: `${fonte} Posse: ${cam.fonte.nome}.`, formas: [{ id: 'tabela', tipo: 'tabela', p: bancadas }], largo: true },
      { id: 'votos', titulo: A.votos.titulo, desc: A.votos.desc, nota: `${fonte} ${A.votos.nota}`, formas: [{ id: 'tabela', tipo: 'tabela', p: { cols: A.votos.cols, num: [1, 2, 3], linhas: vc } }], largo: true },
      { id: 'estados', titulo: A.estados.titulo, desc: A.estados.desc, nota: fonte, formas: [{ id: 'pontos', tipo: 'pontosUf', p: { linhas: pontos, aria: A.estados.titulo } }], largo: true },
    ],
  };
}

// ---------- Comparecimento ----------
function comparecimento(pais: any) {
  const A = cfg.abas.comparecimento;
  const b = base(pais);
  const e = eleicoes();
  const fonte = fonte2026(e);
  const abst = (t: string) => {
    const vals = Object.fromEntries(b.ufs.map((u) => { const l = e.presidente[t][u.sigla]; return [u.sigla, l ? (l.abstencoes / l.aptos) * 100 : null]; }));
    const br = e.presidente[t].BR;
    const ref = { nome: A.estados.ref, v: (br.abstencoes / br.aptos) * 100, rot: pct((br.abstencoes / br.aptos) * 100) };
    return { vals, ref };
  };
  const a1 = abst('1'), a2 = abst('2');
  const it = (x: typeof a1) => b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: x.vals[u.sigla], rot: pct(x.vals[u.sigla]) }));
  const f1 = barras(it(a1), A.estados.aria, { ref: a1.ref, eixo: (v) => `${v}%` });
  f1.rot = '1º turno'; f1.id = 't1';
  const f2 = barras(it(a2), A.estados.aria, { ref: a2.ref, eixo: (v) => `${v}%` });
  f2.rot = A.turno2.rot; f2.id = 't2'; f2.icone = 'barras';
  const mp = mapaMedida(b, a1.vals, Object.fromEntries(Object.entries(a1.vals).map(([k, v]) => [k, pct(v)])), (v) => pct(v), A.estados.aria);
  // brancos e nulos por cargo (1º turno, Brasil), em % dos votos do cargo
  const lugarCargo: Record<string, any> = {
    presidente: e.presidente['1'].BR, governador: e.governador['1'].BR, senador: e.senador['1'].BR,
    deputadoFederal: e.deputados.deputadoFederal.comparecimento.BR,
  };
  const est = e.deputados.deputadoEstadual.comparecimento.BR, dis = e.deputados.deputadoDistrital.comparecimento.BR;
  lugarCargo.deputadoEstadual = { validos: est.validos + dis.validos, brancos: est.brancos + dis.brancos, nulos: est.nulos + dis.nulos };
  const linhas = Object.entries(A.cargosNomes).map(([k, nome]) => {
    const l = lugarCargo[k];
    const tot = l.validos + l.brancos + l.nulos;
    const br = (l.brancos / tot) * 100, nu = (l.nulos / tot) * 100;
    return { id: 'c-' + k, nome, esq: `${pct(br)} + ${pct(nu)}`, partes: [{ w: br, cor: 'var(--rampa-5)', t: A.cargos.grupos[0] }, { w: nu, cor: 'var(--rampa-3)', t: A.cargos.grupos[1] }] };
  });
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'estados', titulo: A.estados.titulo, desc: A.estados.desc, nota: fonte, formas: [f1, f2, mp] },
      { id: 'cargos', titulo: A.cargos.titulo, desc: A.cargos.desc, nota: fonte, formas: [{ id: 'cargos', tipo: 'dividida', p: { linhas, escala: 'max', legenda: [{ cor: 'var(--rampa-5)', rot: A.cargos.grupos[0] }, { cor: 'var(--rampa-3)', rot: A.cargos.grupos[1] }], aria: A.cargos.aria } }] },
    ],
  };
}

// ---------- Gastos de campanha ----------
function gastos(pais: any) {
  const A = cfg.abas.gastos;
  const g = dado('brasil-campanha-2026');
  const e = eleicoes();
  const fonte = `Fonte: TSE, prestação de contas eleitorais das candidaturas de 2026 (dados abertos), arquivo gerado em ${dataLonga(g.fonte.geradoPeloTseEm)}. ${A.aviso}`;
  const cands = Object.entries(g.candidaturas as Record<string, any>);
  const pres = cands.filter(([, c]) => c.cargo === 'presidente');
  const nomeC = (c: any) => `${nomeProprio(c.nome)} (${nomePartido(c.partido)})`;
  const fPres = barras(pres.map(([sq, c]) => ({ id: 'c' + sq, nome: nomeC(c), v: c.despesasContratadas, rot: reais(c.despesasContratadas) })), A.presidente.aria);
  const MINV = 100000;
  const porVoto = pres.filter(([, c]) => (c.votos?.['1'] ?? 0) >= MINV).map(([sq, c]) => {
    const v = c.despesasContratadas != null ? c.despesasContratadas / c.votos['1'] : null;
    return { id: 'v' + sq, nome: nomeC(c), v, rot: v == null ? T.semDado : `R$ ${nf(2).format(v)}` };
  });
  const CN = cfg.abas.comparecimento.cargosNomes as Record<string, string>;
  const nomeCargo = (k: string) => (k === 'deputadoDistrital' ? 'Deputado distrital' : k === 'deputadoEstadual' ? 'Deputado estadual' : CN[k] ?? k);
  const somaCargo = (k: string, campo: string) => Object.values(g.porPartido[k] as Record<string, any>).reduce((s: number, x: any) => s + (x[campo] ?? 0), 0);
  const cargos = Object.keys(g.porPartido).map((k) => ({ id: 'g-' + k, nome: nomeCargo(k), v: somaCargo(k, 'despesasContratadas'), rot: reais(somaCargo(k, 'despesasContratadas')) }));
  const FG = A.fontes.grupos as Record<string, string>;
  const corF = ['var(--rampa-6)', 'var(--rampa-4)', 'var(--rampa-2)'];
  const fontes = Object.keys(g.porPartido).map((k) => {
    const s: Record<string, number> = {};
    for (const x of Object.values(g.porPartido[k] as Record<string, any>)) for (const [f, v] of Object.entries((x as any).porFonte ?? {})) s[f] = (s[f] ?? 0) + (v as number);
    const tot = Object.keys(FG).reduce((a, f) => a + (s[f] ?? 0), 0);
    return { id: 'f-' + k, nome: nomeCargo(k), esq: reais(tot), partes: Object.keys(FG).map((f, i) => ({ w: ((s[f] ?? 0) / tot) * 100, cor: corF[i], t: `${FG[f]} ${pct(((s[f] ?? 0) / tot) * 100)}` })) };
  });
  const dep = Object.entries(g.porPartido.deputadoFederal as Record<string, any>).map(([k, x]) => ({ id: 'p-' + slug(k), nome: nomePartido(k), v: x.despesasContratadas, rot: reais(x.despesasContratadas) }));
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'presidente', titulo: A.presidente.titulo, desc: A.presidente.desc, nota: fonte, formas: [fPres] },
      { id: 'porvoto', titulo: A.porVoto.titulo, desc: preencher(A.porVoto.desc, { min: int(MINV) }), nota: fonte, formas: [barras(porVoto, A.porVoto.aria)] },
      { id: 'cargos', titulo: A.cargos.titulo, desc: A.cargos.desc, nota: fonte, formas: [barras(cargos, A.cargos.aria)] },
      { id: 'fontes', titulo: A.fontes.titulo, desc: A.fontes.desc, nota: fonte, formas: [{ id: 'fontes', tipo: 'dividida', p: { linhas: fontes, legenda: Object.values(FG).map((n, i) => ({ cor: corF[i], rot: n })), aria: A.fontes.aria } }] },
      { id: 'partidos', titulo: A.partidos.titulo, desc: A.partidos.desc, nota: fonte, formas: [barras(dep, A.partidos.aria, { limite: 12 })] },
    ],
  };
}

// ---------- Eleição municipal 2024 ----------
const municipais = () => dado('brasil-municipais-2024');
function prefeitos(pais: any) {
  const A = cfg.abas.prefeitos;
  const b = base(pais);
  const m = municipais();
  const fonte = preencher(T.fonteTse2024, { data: dataLonga(m.fonte.baixadoEm ?? m.fonte.consultadoEm ?? '2026-12-11') });
  const S = m.somas;
  const part = Object.entries(S.BR.prefeituras as Record<string, number>).map(([k, n]) => ({ id: 'p-' + slug(k), nome: nomePartido(k), v: n, rot: int(n) }));
  const cores: Record<string, string | null> = {}, rot: Record<string, string> = {}, usados: Record<string, number> = {};
  for (const u of b.ufs) {
    const p = S[u.sigla]?.prefeituras as Record<string, number> | undefined;
    if (!p) { cores[u.sigla] = null; rot[u.sigla] = T.semDado; continue; }
    const [k, n] = Object.entries(p).sort((x, y) => y[1] - x[1])[0];
    const tot = somaVals(p);
    cores[u.sigla] = corPartido(k); rot[u.sigla] = `${nomePartido(k)}: ${int(n)} de ${int(tot)}`;
    usados[canon(k)] = (usados[canon(k)] ?? 0) + 1;
  }
  const legenda = Object.entries(usados).sort((x, y) => y[1] - x[1]).map(([k, n]) => ({ cor: corPartido(k), rot: `${nomePartido(k)} (${n} ${n > 1 ? 'estados' : 'estado'})` }));
  const pf = (s: any) => (s ? (s.prefeitas / somaVals(s.prefeituras)) * 100 : null);
  const prefeitas = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: pf(S[u.sigla]), rot: pct(pf(S[u.sigla])) }));
  const muns = Object.values(m.municipios as Record<string, any>);
  const sem = muns.filter((x) => !x.prefeito).length;
  const cass = muns.filter((x) => x.prefeito?.cassacaoComRecurso).map((x) => x.nome);
  const nota = preencher(A.notaPendentes, { sem: int(sem), cassados: cass.join(', ') || '—' });
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'partidos', titulo: A.partidos.titulo, desc: A.partidos.desc, nota: `${fonte} ${nota}`, formas: [barras(part, A.partidos.aria, { limite: 12 })] },
      { id: 'mapa', titulo: A.mapa.titulo, desc: A.mapa.desc, nota: fonte, formas: [mapaCores(b, cores, rot, legenda, A.mapa.titulo)] },
      { id: 'prefeitas', titulo: A.prefeitas.titulo, desc: A.prefeitas.desc, nota: fonte, formas: [barras(prefeitas, A.prefeitas.aria, { ref: { nome: A.prefeitas.ref, v: pf(S.BR)!, rot: pct(pf(S.BR)) }, eixo: (v) => `${v}%` })] },
    ],
  };
}
function vereadores(pais: any) {
  const A = cfg.abas.vereadores;
  const b = base(pais);
  const m = municipais();
  const fonte = preencher(T.fonteTse2024, { data: dataLonga(m.fonte.baixadoEm ?? '2026-12-11') });
  const S = m.somas;
  const totV = somaVals(S.BR.vereadores);
  const grupos = agruparPartidos(S.BR.vereadores, 12);
  const lugares = cem(grupos);
  const quad = grupos.flatMap((g) => Array.from({ length: lugares[g.id] ?? 0 }, () => ({ cor: g.cor, t: g.nome })));
  const leg = grupos.map((g) => ({ cor: g.cor, rot: `${g.nome}: ${lugares[g.id]} (${int(g.n)})` }));
  const vf = (s: any) => (s ? (s.vereadoras / somaVals(s.vereadores)) * 100 : null);
  const vereadoras = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: vf(S[u.sigla]), rot: pct(vf(S[u.sigla])) }));
  const muns = Object.values(m.municipios as Record<string, any>);
  const pendC = muns.filter((x) => x.camara?.pendentes);
  const nota = pendC.length ? ' ' + preencher(A.notaPendentes, { pend: int(pendC.reduce((s, x) => s + x.camara.pendentes, 0)), camaras: int(pendC.length) }) : '';
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'cem', titulo: A.cem.titulo, desc: preencher(A.cem.desc, { n: int(totV) }), nota: fonte + nota, formas: [{ id: 'cem', tipo: 'cem', p: { quad, legenda: leg, aria: A.cem.aria } }] },
      { id: 'vereadoras', titulo: A.vereadoras.titulo, desc: A.vereadoras.desc, nota: fonte, formas: [barras(vereadoras, A.vereadoras.aria, { ref: { nome: A.vereadoras.ref, v: vf(S.BR)!, rot: pct(vf(S.BR)) }, eixo: (v) => `${v}%` })] },
    ],
  };
}

// ---------- Filiados ----------
function filiados(pais: any) {
  const A = cfg.abas.filiados;
  const b = base(pais);
  const f = dado('brasil-filiados');
  const L = f.lugares;
  const mes = mesAno(f.mes.slice(0, 4), +f.mes.slice(4));
  const fonte = `Fonte: TSE, perfil da filiação partidária (dados abertos), ${mes}, arquivo gerado em ${dataLonga(f.fonte.geradoPeloTseEm)}; eleitores aptos: TSE, eleição de 2026.`;
  const vals = Object.fromEntries(b.ufs.map((u) => [u.sigla, L[u.sigla]?.porMil ?? null]));
  const it = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: vals[u.sigla], rot: vals[u.sigla] == null ? T.semDado : nf(1).format(vals[u.sigla]) }));
  const fm = (v: number) => nf(0).format(v);
  const mp = mapaMedida(b, vals, Object.fromEntries(it.map((x) => [x.id, x.rot])), fm, A.estados.aria);
  const part = Object.entries(L.BR.porPartido as Record<string, number>).map(([k, n]) => ({ id: 'p-' + slug(k), nome: nomePartido(k), v: n, rot: int(n) }));
  const mulher = (l: any) => (l?.porGenero ? (l.porGenero.FEMININO / l.filiados) * 100 : null);
  const mul = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: mulher(L[u.sigla]), rot: pct(mulher(L[u.sigla])) }));
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'estados', titulo: A.estados.titulo, desc: A.estados.desc, nota: fonte, formas: [barras(it, A.estados.aria, { ref: { nome: A.estados.ref, v: L.BR.porMil, rot: nf(1).format(L.BR.porMil) } }), mp] },
      { id: 'partidos', titulo: A.partidos.titulo, desc: preencher(A.partidos.desc, { mes }), nota: fonte, formas: [barras(part, A.partidos.aria, { limite: 12 })] },
      { id: 'mulheres', titulo: A.mulheres.titulo, desc: A.mulheres.desc, nota: fonte, formas: [barras(mul, A.mulheres.aria, { ref: { nome: A.estados.ref, v: mulher(L.BR)!, rot: pct(mulher(L.BR)) }, eixo: (v) => `${v}%` })] },
    ],
  };
}

// ---------- Congresso hoje ----------
const camaraHoje = () => dado('brasil-camara-2026');
const fonteCamara = (c: any) => `Fonte: ${c.fonte.nome}, consultado em ${dataLonga(c.fonte.baixadoEm)}.`;
function congresso(pais: any) {
  const A = cfg.abas.congresso;
  const c = camaraHoje();
  const s = dado('brasil-senado-2026');
  const hoje = c.bancadas.hoje.porPartido as Record<string, number>;
  const grupos = agruparPartidos(hoje, 99);
  const posse: Record<string, number> = {};
  for (const [k, n] of Object.entries(c.bancadas.posse.porPartido as Record<string, number>)) posse[canon(k)] = (posse[canon(k)] ?? 0) + n;
  const hj: Record<string, number> = {};
  for (const [k, n] of Object.entries(hoje)) hj[canon(k)] = (hj[canon(k)] ?? 0) + n;
  const todos = [...new Set([...Object.keys(hj), ...Object.keys(posse)])].sort((x, y) => (hj[y] ?? 0) - (hj[x] ?? 0) || (posse[y] ?? 0) - (posse[x] ?? 0));
  const fus = Object.entries(FUSOES).map(([a, z]) => `${nomePartido(a)} → ${nomePartido(z)}`).join(', ');
  const sen: Record<string, number> = {};
  for (const x of s.senadores) sen[canon(x.partido)] = (sen[canon(x.partido)] ?? 0) + 1;
  const fs = `Fonte: ${s.fonte.nome}, consultado em ${dataLonga(s.fonte.baixadoEm)}.`;
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'camara', titulo: A.camara.titulo, desc: preencher(A.camara.desc, { data: dataLonga(c.bancadas.hoje.data) }), nota: fonteCamara(c), formas: [{ id: 'hemiciclo', tipo: 'hemiciclo', p: { partidos: grupos, totalRot: int(c.bancadas.hoje.deputados), totalSub: A.camara.total, rotulo: A.camara.titulo, legendaLista: true } }] },
      {
        id: 'mudou', titulo: A.mudou.titulo, desc: preencher(A.mudou.desc, { fusoes: fus }), nota: fonteCamara(c), largo: true,
        formas: [{ id: 'tabela', tipo: 'tabela', p: { cols: A.mudou.cols, num: [1, 2, 3], linhas: todos.map((k) => ({ id: 'p-' + slug(k), cel: [{ ponto: corPartido(k), txt: nomePartido(k) }, int(posse[k] ?? 0), int(hj[k] ?? 0), sinal((hj[k] ?? 0) - (posse[k] ?? 0))] })) } }],
      },
      { id: 'senado', titulo: A.senado.titulo, desc: preencher(A.senado.desc, { n: s.senadores.length }), nota: fs, formas: [{ id: 'hemiciclo', tipo: 'hemiciclo', p: { partidos: agruparPartidos(sen, 99), totalRot: int(s.senadores.length), totalSub: A.senado.total, rotulo: A.senado.titulo, legendaLista: true } }] },
    ],
  };
}

// ---------- Parlamentares ----------
function parlamentares(pais: any) {
  const A = cfg.abas.parlamentares;
  const b = base(pais);
  const c = camaraHoje();
  const ano = c.ano;
  const med = A.medidas as Record<string, string>;
  const linhas = (c.deputados as any[]).map((d) => ({
    id: String(d.id), nome: d.nome, partido: nomePartido(d.partido), cor: corPartido(d.partido), uf: d.uf, ufNome: b.nomeUf(d.uf), foto: d.foto,
    vals: { cota: d.cota, presenca: d.presenca?.pct ?? null, propostas: d.propostas ?? null },
    rots: {
      cota: reais(d.cota), propostas: d.propostas == null ? T.semDado : int(d.propostas),
      presenca: d.presenca ? `${pct(d.presenca.pct, 0)} · ${d.presenca.presente} de ${d.presenca.sessoes}` : T.semDado,
    },
    poucas: d.presenca && d.presenca.sessoes < 20,
  }));
  const nota = preencher(A.nota, { mes: mesAno(ano, c.ultimoMesCota), sessoes: c.sessoesPlenario, ano, data: dataLonga(c.fonte.baixadoEm) });
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [{
      id: 'lista', nota, largo: true,
      formas: [{ id: 'parlamentares', tipo: 'parlamentares', p: { linhas, medidas: Object.entries(med).map(([id, t]) => ({ id, rot: preencher(t, { ano }) })), cols: A.colsFixas, naoDiz: A.naoDiz, poucas: A.poucas, textos: T } }],
    }],
  };
}

// ---------- Votações ----------
function votacoes(pais: any) {
  const A = cfg.abas.votacoes;
  const v = dado('brasil-camara-votacoes-2026');
  const c = camaraHoje();
  const N = 10;
  const total = c.bancadas.hoje.deputados as number;
  const lista = [...v.votacoes].sort((x: any, y: any) => (y.data > x.data ? 1 : y.data < x.data ? -1 : 0)).slice(0, N).map((x: any) => {
    const tipos = Object.values(x.votos as Record<string, string[]>).map((z) => z[0]);
    const sim = tipos.filter((t) => t === 'S').length, nao = tipos.filter((t) => t === 'N').length;
    const abst = tipos.length - sim - nao;
    return {
      id: x.id, data: dataLonga(x.data), descricao: x.descricao, aprovada: x.aprovada,
      votos: { sim, nao, abst, aus: Math.max(0, total - tipos.length) },
      orientacoes: Object.entries(x.orientacoes ?? {}).map(([k, o]) => `${k}: ${o}`).join(' · '),
    };
  });
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [{
      id: 'lista', desc: preencher(A.desc, { n: lista.length, total: v.votacoes.length, ano: v.ano }), nota: preencher(A.nota, { data: dataLonga(v.fonte.baixadoEm) }), largo: true,
      formas: [{ id: 'votacoes', tipo: 'votacoes', p: { lista, legenda: A.legenda, orientacao: A.orientacao } }],
    }],
  };
}

// ---------- Troca de partido ----------
function troca(pais: any) {
  const A = cfg.abas.troca;
  const c = camaraHoje();
  const tr = (c.deputados as any[]).filter((d) => d.trocouPartido);
  const saldo: Record<string, number> = {}, cam: Record<string, number> = {};
  for (const d of tr) {
    const de = canon(FUSOES[d.partidoInicio] ?? d.partidoInicio), para = canon(d.partido);
    saldo[de] = (saldo[de] ?? 0) - 1; saldo[para] = (saldo[para] ?? 0) + 1;
    cam[`${de}|${para}`] = (cam[`${de}|${para}`] ?? 0) + 1;
  }
  const fus = Object.entries(FUSOES).map(([a, z]) => `${nomePartido(a)} → ${nomePartido(z)}`).join(', ');
  const nota = preencher(A.nota, { fusoes: fus, data: dataLonga(c.fonte.baixadoEm) });
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'saldo', titulo: A.saldo.titulo, desc: preencher(A.frase, { n: tr.length }) + ' ' + A.saldo.desc, nota, formas: [barras(Object.entries(saldo).filter(([, n]) => n !== 0).map(([k, n]) => ({ id: 'p-' + slug(k), nome: nomePartido(k), v: n, rot: sinal(n) })), A.saldo.aria)] },
      {
        id: 'caminhos', titulo: A.caminhos.titulo, desc: A.caminhos.desc, nota, largo: true,
        formas: [{ id: 'tabela', tipo: 'tabela', p: { cols: A.caminhos.cols, num: [2], linhas: Object.entries(cam).sort((x, y) => y[1] - x[1]).slice(0, 20).map(([k, n]) => { const [de, para] = k.split('|'); return { id: k, cel: [{ ponto: corPartido(de), txt: nomePartido(de) }, { ponto: corPartido(para), txt: nomePartido(para) }, int(n)] }; }) } }],
      },
    ],
  };
}

// ---------- O Congresso trabalhando ----------
function trabalho(pais: any) {
  const A = cfg.abas.trabalho;
  const c = camaraHoje();
  const anos = Object.keys(c.trabalho).sort();
  const nota = preencher(A.nota, { data: dataLonga(c.fonte.baixadoEm) });
  const col = (series: { nome: string; cor: string; vals: (number | null)[] }[]) => ({ id: 'colunas', tipo: 'colunas', p: { anos, series, fmt: 'int', parcial: String(c.ano) } });
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'projetos', titulo: A.projetos.titulo, desc: A.projetos.desc, nota, formas: [col([{ nome: A.projetos.series[0], cor: 'var(--bar)', vals: anos.map((a) => c.trabalho[a].projetosDeLei ?? null) }, { nome: A.projetos.series[1], cor: 'var(--rampa-5)', vals: anos.map((a) => c.trabalho[a].viraramLei ?? null) }])] },
      { id: 'mps', titulo: A.mps.titulo, desc: A.mps.desc, nota, formas: [col([{ nome: A.mps.series[0], cor: 'var(--rampa-5)', vals: anos.map((a) => c.trabalho[a].medidasProvisorias ?? null) }])] },
    ],
  };
}

// ---------- Emendas ----------
function emendas(pais: any) {
  const A = cfg.abas.emendas;
  const b = base(pais);
  const em = dado('brasil-emendas');
  const pop = carregarDados<any>('demografia', 'brasil-estados').indicadores.estimativa;
  const anos = Object.keys(em.anos).sort();
  const atual = anos[anos.length - 1];
  const fechado = anos[anos.length - 2];
  const mesU = Object.keys(em.porMes).sort().pop()!;
  // O Portal informa a atualização como "26-Dec-07" (ano-mês-dia); sem isso, a data da consulta.
  const at = /^(\d{2})-(\w{3})-(\d{2})$/.exec(em.fonte.atualizadoEm ?? '');
  const MES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dataAt = at ? `20${at[1]}-${String(MES_EN.indexOf(at[2]) + 1).padStart(2, '0')}-${at[3]}` : em.fonte.baixadoEm;
  const nota = preencher(A.nota, { data: dataLonga(dataAt) });
  const tipos = A.tipos.grupos as Record<string, string>;
  const corT = ['var(--rampa-6)', 'var(--rampa-4)', 'var(--rampa-3)', 'var(--rampa-1)'];
  const pc = (uf: string) => { const v = em.anos[fechado].porUf[uf]; const p = pop.valores[uf]; return v && p ? v[1] / p : null; };
  const it = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: pc(u.sigla), rot: pc(u.sigla) == null ? T.semDado : `R$ ${nf(0).format(pc(u.sigla)!)}` }));
  const totUfs = b.ufs.reduce((s, u) => s + (em.anos[fechado].porUf[u.sigla]?.[1] ?? 0), 0);
  const refBR = totUfs / pop.valores.BR;
  const fR = (v: number) => `R$ ${nf(0).format(v)}`;
  const tiposLinhas = anos.map((a) => {
    const t = em.anos[a].porTipo ?? {};
    const tot = Object.keys(tipos).reduce((s, k) => s + (t[k]?.[0] ?? 0), 0);
    return { id: 'a' + a, nome: a, esq: reais(tot), partes: Object.keys(tipos).map((k, i) => ({ w: ((t[k]?.[0] ?? 0) / tot) * 100, cor: corT[i], t: `${tipos[k]} ${pct(((t[k]?.[0] ?? 0) / tot) * 100)}` })) };
  });
  const fun = Object.entries(em.anos[fechado].porFuncao as Record<string, number[]>).map(([k, v]) => ({ id: 'f-' + k, nome: k, v: v[0], rot: reais(v[0]) }));
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'anos', titulo: A.anos.titulo, desc: preencher(A.anos.desc, { atual, mes: mesAno(mesU.slice(0, 4), +mesU.slice(5)) }), nota, formas: [{ id: 'colunas', tipo: 'colunas', p: { anos, series: [{ nome: A.anos.series[0], cor: 'var(--bar)', vals: anos.map((a) => em.anos[a].empenhado) }, { nome: A.anos.series[1], cor: 'var(--rampa-5)', vals: anos.map((a) => em.anos[a].pago) }], fmt: 'reais', parcial: atual } }] },
      { id: 'estados', titulo: A.estados.titulo, desc: preencher(A.estados.desc, { ano: fechado }), nota: `${nota} População: IBGE, estimativa.`, formas: [barras(it, A.estados.aria, { ref: { nome: A.estados.ref, v: refBR, rot: fR(refBR) } }), mapaMedida(b, Object.fromEntries(it.map((x) => [x.id, x.v])), Object.fromEntries(it.map((x) => [x.id, x.rot])), fR, A.estados.aria)] },
      { id: 'tipos', titulo: A.tipos.titulo, desc: A.tipos.desc, nota, formas: [{ id: 'tipos', tipo: 'dividida', p: { linhas: tiposLinhas, legenda: Object.values(tipos).map((n, i) => ({ cor: corT[i], rot: n })), aria: A.tipos.aria } }] },
      { id: 'funcoes', titulo: A.funcoes.titulo, desc: preencher(A.funcoes.desc, { ano: fechado }), nota, formas: [barras(fun, A.funcoes.aria, { limite: 10 })] },
    ],
  };
}

// ---------- Cota parlamentar ----------
function cota(pais: any) {
  const A = cfg.abas.cota;
  const b = base(pais);
  const c = camaraHoje();
  const s = dado('brasil-senado-2026');
  const nota = preencher(A.nota, { mes: mesAno(c.ano, c.ultimoMesCota), mesSenado: mesAno(s.ano, s.ultimoMesCota), data: dataLonga(c.fonte.baixadoEm) });
  const porUf: Record<string, number[]> = {};
  for (const d of c.deputados) if (d.cota != null) (porUf[d.uf] ??= []).push(d.cota);
  const media = (l?: number[]) => (l?.length ? l.reduce((a, z) => a + z, 0) / l.length : null);
  const it = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: media(porUf[u.sigla]), rot: reais(media(porUf[u.sigla])) }));
  const todos = Object.values(porUf).flat();
  const tipos: Record<string, number> = {};
  for (const d of c.deputados) for (const [k, v] of Object.entries(d.cotaPorTipo ?? {})) tipos[k] = (tipos[k] ?? 0) + (v as number);
  const limpa = (k: string) => { const t = k.replace(/\.$/, '').toLowerCase(); return t.charAt(0).toUpperCase() + t.slice(1); };
  const sen = s.senadores.map((x: any) => ({ id: 's' + x.id, nome: `${x.nome} (${nomePartido(x.partido)}-${x.uf})`, v: x.cota, rot: reais(x.cota) }));
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'estados', titulo: A.estados.titulo, desc: preencher(A.estados.desc, { ano: c.ano }), nota, formas: [barras(it, A.estados.aria, { ref: { nome: A.estados.ref, v: media(todos)!, rot: reais(media(todos)) } })] },
      { id: 'tipos', titulo: A.tipos.titulo, desc: preencher(A.tipos.desc, { ano: c.ano }), nota, formas: [barras(Object.entries(tipos).map(([k, v]) => ({ id: 't-' + slug(k), nome: limpa(k), v, rot: reais(v) })), A.tipos.aria)] },
      { id: 'senado', titulo: A.senado.titulo, desc: preencher(A.senado.desc, { ano: s.ano }), nota, formas: [barras(sen, A.senado.aria, { limite: 15 })] },
    ],
  };
}

// ---------- Custo do Legislativo ----------
function custo(pais: any) {
  const A = cfg.abas.custo;
  const b = base(pais);
  const g = dado('brasil-legislativo-gasto');
  const pop = carregarDados<any>('demografia', 'brasil-estados').indicadores.estimativa;
  const popM = carregarDados<any>('demografia', 'brasil-municipios');
  const ano = g.periodo;
  const nota = preencher(A.nota, { data: dataLonga(g.baixadoEm) });
  const est = (uf: string) => { const v = g.estados?.[uf]?.governoEstado?.total; const p = pop.valores[uf]; return v != null && p ? v / p : null; };
  const it = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: est(u.sigla), rot: est(u.sigla) == null ? T.semDado : `R$ ${nf(0).format(est(u.sigla)!)}` }));
  const ok = it.filter((x) => x.v != null).map((x) => x.v!);
  const fR = (v: number) => `R$ ${nf(0).format(v)}`;
  // Câmaras municipais: soma das que entregaram ÷ população (estimativa do IBGE) dessas mesmas cidades. Sem dado = fora, nunca zero.
  const popMun = popM.indicadores.estimativa.valores as Record<string, number | null>;
  const mun: Record<string, { v: number; p: number }> = {};
  for (const [cod, val] of Object.entries(g.municipios as Record<string, number | null>)) {
    const p = popMun[cod];
    const uf = b.ufs.find((u) => u.codigo === cod.slice(0, 2))?.sigla;
    if (val == null || p == null || !uf) continue;
    const m = (mun[uf] ??= { v: 0, p: 0 });
    m.v += val; m.p += p;
  }
  const itM = b.ufs.map((u) => ({ id: u.sigla, nome: u.nome, v: mun[u.sigla] ? mun[u.sigla].v / mun[u.sigla].p : null, rot: mun[u.sigla] ? fR(mun[u.sigla].v / mun[u.sigla].p) : T.semDado }));
  const totM = Object.values(mun).reduce((s, x) => ({ v: s.v + x.v, p: s.p + x.p }), { v: 0, p: 0 });
  return {
    titulo: A.titulo, descricao: A.descricao,
    blocos: [
      { id: 'estados', titulo: A.estados.titulo, desc: preencher(A.estados.desc, { ano }), nota, formas: [barras(it, A.estados.aria, { ref: { nome: A.estados.ref, v: ok.reduce((a, z) => a + z, 0) / ok.length, rot: fR(ok.reduce((a, z) => a + z, 0) / ok.length) } }), mapaMedida(b, Object.fromEntries(it.map((x) => [x.id, x.v])), Object.fromEntries(it.map((x) => [x.id, x.rot])), fR, A.estados.aria)] },
      ...(totM.p ? [{ id: 'municipios', titulo: A.municipios.titulo, desc: preencher(A.municipios.desc, { ano }), nota, formas: [barras(itM, A.municipios.aria, { ref: { nome: A.municipios.ref, v: totM.v / totM.p, rot: fR(totM.v / totM.p) } })] }] : []),
    ],
  };
}

const MONTADORES: Record<string, Montador> = {
  presidente, governador, senado, camara, comparecimento, gastos, prefeitos, vereadores, filiados,
  congresso, parlamentares, votacoes, troca, trabalho, emendas, cota, custo,
};

export function paginaPolitica(pais: any, aba: string): Pagina {
  const m = MONTADORES[aba];
  if (!m) throw new Error(`Aba de Política sem montador: ${aba}`);
  return { aba, ...m(pais), css: cssPartidos() };
}
