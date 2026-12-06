// Monta os blocos de formas (rodada 14) que ficam embaixo da forma principal de cada aba: ranking que anda,
// antes e agora, pontos cruzados, barras em ordem e barras 100%. Textos: src/config/formas/blocos.json.
// Só o nível do país (por estado). Nenhum número escrito aqui: tudo vem de dados/. Se faltar dado, o bloco some.
import cfg from '../config/formas/blocos.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';
import { formatar, preencher as P } from '../componentes/mapa-ranking/visao';
import { dadosSaude } from './saude-design';
import { dadosEducacao } from './educacao-design';
import { dadosDesign as dadosDemografia } from './demografia-design';
import { arquivosDemografia } from './demografia';

type V = number | null;
const num = (v: unknown): V => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const tentar = <T>(id: string, f: () => T): T | null => {
  try { return f(); } catch (e) { console.warn(`[blocos] ${id} sem bloco:`, (e as Error).message); return null; }
};

export function textosBlocos(pais: any) {
  const { unidades } = contextoDoPais(pais, 'estado');
  const T = cfg.textos;
  return { ...T, verTodos: P(T.verTodos, { n: unidades.length }) };
}

// tema: "economia", "industria", "servicos", "saude", "educacao", "demografia"; aba: o id da aba (ou da tela).
export function blocosDaAba(pais: any, tema: string, aba: string, uf?: string): any[] {
  if (uf) return []; // por enquanto só o país por estado (o nível do município usa outras formas: faixa de bolinhas)
  const ids = (cfg.abas as Record<string, string[]>)[`${tema}/${aba}`];
  if (!ids?.length) return [];
  const { ctx, unidades } = contextoDoPais(pais, 'estado');
  const dePais: string = pais.dePais;
  const oPais = dePais.replace(/^d(o|a|os|as) /, (_, a) => `${a} `).replace(/^de /, '');
  const base = { pais: pais.nome, dePais, oPais, OPais: oPais.charAt(0).toUpperCase() + oPais.slice(1) };
  const nome = (s: string) => unidades.find((u) => u.sigla === s)?.nome ?? s;
  const ufs = unidades.map((u) => u.sigla);
  const menos = (s: string) => s.replace(/-/g, '−');
  const pct = (v: V, casas = 1) => menos(formatar(v, { formato: 'percentual', casas }, ctx));
  const n1 = (v: V, casas = 1) => formatar(v, { formato: 'numero', casas }, ctx);
  const moeda = (v: V, casas = 0, compacto = false) => formatar(v, { formato: 'moeda', casas, compacto }, ctx);
  const marcaPct = (v: number) => formatar(v, { formato: 'percentual', casas: 1, minCasas: 0 }, ctx);
  const marcaNum = (v: number) => formatar(v, { formato: 'numero', casas: 1, minCasas: 0 }, ctx);
  const marcaMoeda = (v: number) => formatar(v, { formato: 'moeda', casas: 0, compacto: true }, ctx);
  const B = cfg.blocos as Record<string, any>;

  // Peças comuns ------------------------------------------------------------
  const anda = (id: string, serieDe: (s: string) => V[], anos: string[], rot: (v: V) => string, vars: Record<string, string | number>) => {
    const c = B[id];
    const itens = ufs.map((s) => { const serie = serieDe(s); return { id: s, nome: nome(s), serie, rots: serie.map(rot) }; });
    if (!itens.some((x) => x.serie.some((v) => v != null))) throw new Error('série vazia');
    const v2 = { ...base, ...vars, ano0: anos[0], ano1: anos[anos.length - 1], top: c.top };
    return { titulo: P(c.titulo, v2), desc: P(c.desc, v2), nota: P(c.nota, v2), forma: 'anda',
      p: { itens, anos, top: c.top, aria: P(c.aria, v2), textos: { ondeEstava: P(cfg.textos.anda.ondeEstava, { ano: anos[0] }), posicoes: P(cfg.textos.anda.posicoes, { ano: anos[0] }), de: P(cfg.textos.anda.de, { total: ufs.length }) } } };
  };
  const pontos = (id: string, xy: (s: string) => [V, V], ref: [V, V], rotX: (v: V) => string, rotY: (v: V) => string,
    marcaX: (v: number) => string, marcaY: (v: number) => string, vars: Record<string, string | number>) => {
    const c = B[id];
    const itens = ufs.map((s) => { const [x, y] = xy(s); return { id: s, nome: nome(s), x, y, rotX: rotX(x), rotY: rotY(y) }; });
    if (itens.filter((p) => p.x != null && p.y != null).length < 3) throw new Error('poucos pontos');
    const v2 = { ...base, ...vars };
    return { titulo: P(c.titulo, v2), desc: P(c.desc, v2), nota: P(c.nota, v2), forma: 'pontos',
      p: { itens, referencia: ref[0] != null && ref[1] != null ? { nome: pais.nome, x: ref[0], y: ref[1] } : undefined,
        eixoX: c.eixoX, eixoY: c.eixoY, marcaX, marcaY, cantos: { cimaEsq: c.cimaEsq, baixoDir: c.baixoDir }, aria: P(c.aria, v2) } };
  };
  const barras = (id: string, val: (s: string) => V, rot: (v: V) => string, ref: V, vars: Record<string, string | number>, rotEixo?: (v: number) => string, nomeDe = nome) => {
    const c = B[id];
    const itens = ufs.map((s) => ({ id: s, nome: nomeDe(s), v: val(s), rot: rot(val(s)) }));
    if (!itens.some((i) => i.v != null)) throw new Error('sem valores');
    const v2 = { ...base, ...vars };
    return { titulo: P(c.titulo, v2), desc: P(c.desc, v2), nota: P(c.nota, v2), forma: 'barras',
      p: { itens, referencia: ref != null ? { nome: pais.nome, v: ref, rot: rot(ref) } : undefined, limite: c.limite ?? 0, rotuloEixo: rotEixo, aria: P(c.aria, v2) } };
  };
  const partes = (id: string, grupos: { id: string; nome: string; cor: string }[], partesDe: (s: string) => V[] | null,
    ordem: (p: V[]) => number, rot: (p: V[]) => string, ref: V[] | null, vars: Record<string, string | number>) => {
    const c = B[id];
    const dica = (nomeL: string, p: V[]) => { const t = p.reduce<number>((a, b) => a + (b ?? 0), 0) || 1;
      return P(c.dica, { nome: nomeL, lista: grupos.map((g, k) => `${g.nome} ${pct(((p[k] ?? 0) / t) * 100, 0)}`).join(' · ') }); };
    const itens = ufs.map((s) => { const p = partesDe(s); return { id: s, nome: nome(s), partes: p, rot: p ? rot(p) : '', dica: p ? dica(nome(s), p) : '', ord: p ? ordem(p) : -Infinity }; })
      .sort((a, b) => b.ord - a.ord);
    if (!itens.some((i) => i.partes)) throw new Error('sem partes');
    const v2 = { ...base, ...vars };
    return { titulo: P(c.titulo, v2), desc: P(c.desc, v2), nota: P(c.nota, v2), forma: 'partes',
      p: { grupos, itens, referencia: ref ? { nome: pais.nome, partes: ref as number[], rot: rot(ref), dica: dica(pais.nome, ref) } : undefined, limite: c.limite ?? 0, aria: P(c.aria, v2) } };
  };
  const parte = (p: V[], k: number) => { const t = p.reduce<number>((a, b) => a + (b ?? 0), 0); return t ? ((p[k] ?? 0) / t) * 100 : 0; };

  // Dados carregados só quando a aba precisa ----------------------------------
  let saude: any, edu: any, demo: any;
  const S = () => (saude ??= dadosSaude(pais));
  const E = () => (edu ??= dadosEducacao(pais, undefined, 'ideb'));
  const D = () => (demo ??= dadosDemografia(pais));

  const construir: Record<string, () => any> = {
    // ---------- Economia ----------
    'impostos-anda': () => {
      const arq = carregarDados<any>('economia', pais.arquivos.economia.anos);
      const eco = carregarDados<any>('economia', pais.arquivos.economia.estado);
      const anos = arq.anos as string[];
      const f = eco.indicadores.pib.fontes[0];
      return anda('impostos-anda', (s) => anos.map((a) => num(arq.porAno[a]?.['impostos-produtos']?.valores[s])), anos, (v) => pct(v), { fonte: f.nome, publicacao: f.publicacao });
    },
    'trabalho-pontos': () => {
      const t = carregarDados<any>('trabalho', pais.arquivos.trabalho.estado).indicadores;
      const f = t.desemprego.fontes[0], f2 = t.renda.fontes[0];
      return pontos('trabalho-pontos', (s) => [num(t.desemprego.valores[s]), num(t.renda.valores[s])], [num(t.desemprego.valorPais), num(t.renda.valorPais)],
        (v) => pct(v), (v) => moeda(v), marcaPct, marcaMoeda, { fonte: f.nome, publicacao: f.publicacao, publicacao2: f2.publicacao });
    },
    'precos-horas': () => {
      const horasMes = pais.jornada?.horasMes;
      if (!horasMes) throw new Error('o país não diz a jornada');
      const pr = carregarDados<any>('precos', pais.arquivos.precos.estado).indicadores;
      const sm = carregarDados<any>('precos', pais.arquivos.precos.smCestas).salarioMinimo as number;
      const c = B['precos-horas'];
      const horas = (s: string): V => { const v = num(pr.cesta.valores[s]); return v == null ? null : v / (sm / horasMes); };
      const rot = (v: V) => (v == null ? cfg.textos.semDado : P(c.horas, { h: Math.floor(v), m: String(Math.round((v % 1) * 60)).padStart(2, '0') }));
      const f = pr.cesta.fontes[0];
      return barras('precos-horas', horas, rot, null, { horas: horasMes, periodo: pr.cesta.periodo, fonte: f.nome, publicacao: f.publicacao, sm: moeda(sm) },
        (v) => `${n1(v, 0)} h`, (s) => pr.cesta.nomes?.[s] ?? nome(s));
    },
    'industria-partes': () => {
      const d = carregarDados<any>('industria', pais.arquivos.industria.estado);
      const c = B['industria-partes'];
      const top = [...d.produtos].sort((a: any, b: any) => (b.valorPais ?? 0) - (a.valorPais ?? 0)).slice(0, c.k);
      const temSigilo = d.escondidoPorSigilo && Object.values(d.escondidoPorSigilo).some((v) => (v as number) > 0);
      const grupos = [...top.map((p: any) => ({ id: p.id, nome: p.nome, cor: `var(--s-${p.id}, var(--rampa-4))` })),
        { id: 'outros', nome: c.outros, cor: 'var(--rampa-1)' }, ...(temSigilo ? [{ id: 'sigilo', nome: c.sigilo, cor: 'var(--line2)' }] : [])];
      const partesDe = (s: string): V[] | null => {
        const tot = num(d.totais.tudo[s]); if (!tot) return null;
        const sig = temSigilo ? (num(d.escondidoPorSigilo[s]) ?? 0) / 100 * tot : 0;
        const vs = top.map((p: any) => num(p.valores[s]) ?? 0);
        const outros = Math.max(0, tot - sig - vs.reduce((a: number, b: number) => a + b, 0));
        return [...vs, outros, ...(temSigilo ? [sig] : [])];
      };
      const f = d.fontes[0];
      const tot = (p: V[]) => p.reduce<number>((x, y) => x + (y ?? 0), 0);
      // O país: a soma dos estados em cada grupo.
      const ref = grupos.map((_, k) => ufs.reduce((soma, u) => soma + (partesDe(u)?.[k] ?? 0), 0));
      return partes('industria-partes', grupos, partesDe, tot, (p) => moeda(tot(p), 1, true), ref, { k: c.k, fonte: f.nome, publicacao: f.publicacao });
    },
    'servicos-partes': () => {
      const d = carregarDados<any>('servicos', pais.arquivos.servicos.estado);
      const c = B['servicos-partes'];
      const prods = [...d.produtos].sort((a: any, b: any) => (a.id === c.ordem ? -1 : b.id === c.ordem ? 1 : (b.valorPais ?? 0) - (a.valorPais ?? 0)));
      const grupos = prods.map((p: any) => ({ id: p.id, nome: p.nome, cor: `var(--sv-${p.id}, var(--rampa-4))` }));
      const partesDe = (s: string): V[] | null => (num(d.totais.tudo[s]) ? prods.map((p: any) => num(p.valores[s]) ?? 0) : null);
      const iOrd = prods.findIndex((p: any) => p.id === c.ordem);
      const f = d.fontes[0];
      const ref = prods.map((p: any) => num(p.valorPais));
      return partes('servicos-partes', grupos, partesDe, (p) => parte(p, iOrd), (p) => pct(parte(p, iOrd), 0), ref.every((v) => v != null) ? ref : null, { fonte: f.nome, publicacao: f.publicacao });
    },
    // ---------- Saúde ----------
    'saude-mortes-antes': () => {
      const s = S(), c = B['saude-mortes-antes'];
      const a0 = String(s.anos[0]), a1 = String(s.final);
      const f = s.fontes[0];
      const itens = ufs.map((u) => { const x = s.v[u]; const a = num(x?.ser?.mort?.[0]), b = num(x?.mort); return { id: u, nome: nome(u), a, b, rotA: n1(a, 0), rotB: n1(b, 0) }; });
      const br = s.v.__BR;
      const v2 = { ...base, ano0: a0, ano1: a1, fonte: f.nome, publicacao: f.publicacao, consulta: s.datas.sim };
      return { titulo: P(c.titulo, v2), desc: P(c.desc, v2), nota: P(c.nota, v2), forma: 'antes',
        p: { itens, referencia: br?.ser?.mort?.[0] != null && br?.mort != null ? { nome: pais.nome, a: br.ser.mort[0], b: br.mort, rotA: n1(br.ser.mort[0], 0), rotB: n1(br.mort, 0) } : undefined,
          legA: a0, legB: a1 + (s.prel ? c.preliminar : ''), limite: c.limite, aria: P(c.aria, v2) } };
    },
    'saude-infantil-anda': () => {
      const s = S(); const anos = (s.anos as number[]).map(String);
      return anda('saude-infantil-anda', (u) => (s.v[u]?.ser?.inf ?? []).map(num), anos, (v) => n1(v), { fonte: s.fontes[0].nome, consulta: s.datas.sim });
    },
    'saude-cesareas-pontos': () => {
      const s = S(), f2 = s.fontes[3];
      return pontos('saude-cesareas-pontos', (u) => [num(s.v[u]?.planos), num(s.v[u]?.ces)], [num(s.v.__BR.planos), num(s.v.__BR.ces)], (v) => pct(v), (v) => pct(v), marcaPct, marcaPct,
        { fonte: s.fontes[1].nome, ano1: s.final, consulta: s.datas.sinasc, fonte2: f2.nome, ref2: s.refs.ans });
    },
    'saude-medicos-pontos': () => {
      const s = S(), f2 = s.fontes[2];
      return pontos('saude-medicos-pontos', (u) => [num(s.v[u]?.med), num(s.v[u]?.inf)], [num(s.v.__BR.med), num(s.v.__BR.inf)], (v) => n1(v), (v) => n1(v), marcaNum, marcaNum,
        { fonte: s.fontes[0].nome, ano1: s.final, fonte2: `${f2.nome}, CNES`, ref2: s.refs.cnes });
    },
    'saude-gasto-pontos': () => {
      const s = S(), f2 = s.fontes[7];
      return pontos('saude-gasto-pontos', (u) => [num(s.v[u]?.gasto), num(s.v[u]?.mort)], [num(s.v.__BR.gasto), num(s.v.__BR.mort)], (v) => moeda(v), (v) => n1(v, 0), marcaMoeda, marcaNum,
        { fonte: s.fontes[0].nome, ano1: s.final, fonte2: f2.nome, publicacao2: f2.publicacao });
    },
    // ---------- Educação ----------
    'educacao-ideb-anda': () => {
      const e = E();
      const anosSet = new Set<string>();
      for (const u of ufs) Object.keys(e.v[u]?.ideb?.ef1?.publica?.obs ?? {}).forEach((a) => anosSet.add(a));
      const anos = [...anosSet].sort();
      const f = e.fontes[2];
      return anda('educacao-ideb-anda', (u) => anos.map((a) => num(e.v[u]?.ideb?.ef1?.publica?.obs?.[a])), anos, (v) => n1(v), { fonte: f.nome, publicacao: f.publicacao });
    },
    'educacao-formacao-pontos': () => {
      const e = E(), f = e.fontes.find((x: any) => /forma/i.test(x.publicacao)) ?? e.fontes[3], f2 = e.fontes[2];
      return pontos('educacao-formacao-pontos', (u) => [num(e.v[u]?.formEF2), num(e.v[u]?.idebAF)], [num(e.v.__BR?.formEF2), num(e.v.__BR?.idebAF)], (v) => pct(v), (v) => n1(v), marcaPct, marcaNum,
        { fonte: f.nome, publicacao: f.publicacao, fonte2: f2.nome, publicacao2: f2.publicacao });
    },
    'educacao-gasto-pontos': () => {
      const e = E(), f = e.fontes.find((x: any) => /Siconfi/i.test(x.publicacao)), f2 = e.fontes[2];
      if (!f) throw new Error('sem gasto');
      return pontos('educacao-gasto-pontos', (u) => [num(e.v[u]?.gasto), num(e.v[u]?.idebAI)], [num(e.v.__BR?.gasto), num(e.v.__BR?.idebAI)], (v) => moeda(v), (v) => n1(v), marcaMoeda, marcaNum,
        { fonte: f.nome, publicacao: f.publicacao, fonte2: f2.nome, publicacao2: f2.publicacao });
    },
    // ---------- Demografia ----------
    'demografia-cada100': () => {
      const d = D(); const { pop } = arquivosDemografia(pais); const ip = pop.indicadores.populacao; const f = ip.fontes[0];
      const tot = num(d.pop.BR);
      if (!tot) throw new Error('sem população do país');
      return barras('demografia-cada100', (s) => { const v = num(d.pop[s]); return v == null ? null : (v / tot) * 100; }, (v) => pct(v), null,
        { ano: ip.periodo, fonte: f.nome, publicacao: f.publicacao }, marcaPct);
    },
    'demografia-esperanca-anda': () => {
      const d = D(); const { series } = arquivosDemografia(pais); const c = B['demografia-esperanca-anda'];
      if (!d.ts?.e0) throw new Error('sem projeções');
      const atual = new Date().getFullYear();
      const anos = Object.keys(d.ts.e0.BR ?? d.ts.e0[ufs[0]]).filter((a) => Number(a) >= c.desde && Number(a) <= atual).sort();
      const f = series.fontes.projecao;
      return anda('demografia-esperanca-anda', (s) => anos.map((a) => num(d.ts.e0[s]?.[a])), anos, (v) => n1(v), { fonte: f.nome, publicacao: f.publicacao });
    },
    'demografia-cor-partes': () => {
      const d = D(); const { censo } = arquivosDemografia(pais); const c = B['demografia-cor-partes'];
      const cores = ['var(--rampa-2)', 'var(--rampa-6)', 'var(--rampa-1)', 'var(--rampa-4)', 'var(--line2)'];
      const grupos = (c.grupos as string[]).map((g, k) => ({ id: String(k), nome: g, cor: cores[k] ?? 'var(--rampa-3)' }));
      const f = censo.fontes.raca;
      const ref = (d.raca.BR as V[] | null) ?? null;
      return partes('demografia-cor-partes', grupos, (s) => d.raca[s] ?? null, (p) => parte(p, c.ordem), (p) => pct(parte(p, c.ordem), 0), ref,
        { ano: censo.periodo, ordemNome: String(c.grupos[c.ordem]).toLowerCase(), fonte: f.nome, publicacao: f.publicacao });
    },
    'demografia-moradores-barras': () => {
      const d = D(); const { censo } = arquivosDemografia(pais);
      const f = censo.fontes.domicilios ?? censo.fontes[Object.keys(censo.fontes).find((k) => /dom/i.test(k)) ?? ''];
      if (!f) throw new Error('sem fonte de domicílios');
      return barras('demografia-moradores-barras', (s) => num(d.dom[s]?.[1]), (v) => n1(v, 2), num(d.dom.BR?.[1]), { ano: censo.periodo, fonte: f.nome, publicacao: f.publicacao },
        (v) => formatar(v, { formato: 'numero', casas: 1, minCasas: 0 }, ctx));
    },
  };

  return ids.map((id) => (construir[id] ? tentar(id, construir[id]) : null)).filter(Boolean) as any[];
}
