// Monta os dados da Economia · Visão geral no molde novo (rodada 14).
// Tudo vem de dados/economia/ (scripts/pib-estados/) e da configuração src/config/temas/economia-visao-geral.json.
// Serve para qualquer país que tenha os mesmos arquivos (nomes, artigos e preposições vêm do arquivo do país).
import cfg from '../config/temas/economia-visao-geral.json';
import cfgEco from '../config/temas/economia-estados.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';
import { formatar, formatarEmPartes, dataCurta, preencher } from '../componentes/mapa-ranking/visao';

type V = number | null;
const T = cfg.textos;

export function dadosVisaoGeral(pais: any) {
  const { geo, ctx, unidades, mapa } = contextoDoPais(pais, 'estado');
  const eco = carregarDados<any>('economia', pais.arquivos.economia.estado);
  const anosArq = carregarDados<any>('economia', pais.arquivos.economia.anos);
  const ind = eco.indicadores;
  const M = cfg.medidas;
  const cresc = ind[M.crescimento], pib = ind[M.pib], peso = ind[M.peso], pp = ind[M.porPessoa];
  const setores = M.setores.map((id) => ind[id]);
  const ano = cresc.periodo as string;
  const n = unidades.length;
  const fonte = cresc.fontes[0];
  const dataDiv = dataCurta(fonte.dataDivulgacao, ctx);
  const fonteVars = { fonte: fonte.nome, publicacao: fonte.publicacao, data: dataDiv };

  // Números e textos do país (artigos e preposições vêm do arquivo do país).
  const dePais: string = pais.dePais; // "do Brasil"
  const oPais = dePais.replace(/^d(o|a|os|as) /, (_, a) => `${a} `).replace(/^de /, ''); // "o Brasil"
  const vars = { pais: pais.nome, dePais, oPais, OPais: oPais.charAt(0).toUpperCase() + oPais.slice(1), ano };
  const prep = (pais.estados?.preposicao ?? {}) as Record<string, string>;
  const artigo = (uf: string) => ({ do: 'o ', da: 'a ', dos: 'os ', das: 'as ' } as Record<string, string>)[prep[uf]] ?? '';
  const nome = (uf: string) => unidades.find((u) => u.sigla === uf)!.nome;
  const regiao = (uf: string) => unidades.find((u) => u.sigla === uf)!.regiao ?? '';
  const menos = (s: string) => s.replace(/-/g, '−');
  const pct = (v: V, casas = 1) => menos(formatar(v, { formato: 'percentual', casas, sinal: true }, ctx));
  const pctSem = (v: V, casas = 1) => formatar(v, { formato: 'percentual', casas }, ctx);
  const moeda = (v: V, casas = 1) => formatar(v, { formato: 'moeda', casas, compacto: true }, ctx);
  const num1 = (v: number) => formatar(v, { formato: 'numero', casas: 1 }, ctx);
  const P = preencher;

  // ---------- abertura: quem mais cresceu ----------
  const crescVals = cresc.valores as Record<string, V>;
  const crescBR = cresc.valorPais as number;
  const ordem = unidades.map((u) => u.sigla).filter((k) => crescVals[k] != null).sort((a, b) => (crescVals[b] as number) - (crescVals[a] as number));
  const lider = ordem[0];
  const vLider = crescVals[lider] as number;
  const razao = vLider / crescBR;
  const R = T.ritmo;
  const ritmo = crescBR <= 0 ? R.acima
    : razao >= 1.85 && razao < 1.97 ? R.dobroQuase
    : razao >= 1.97 && razao <= 2.05 ? R.dobro
    : razao > 2.05 && razao < 2.5 ? R.maisDobro
    : razao >= 2.5 ? P(R.vezes, { n: num1(razao) })
    : R.acima;
  const encolheram = ordem.filter((k) => (crescVals[k] as number) < 0).sort((a, b) => (crescVals[b] as number) - (crescVals[a] as number));
  const listaNomes = (ks: string[]) => ks.length < 2 ? ks.map(nome).join('') : ks.slice(0, -1).map(nome).join(', ') + T.e + nome(ks[ks.length - 1]);
  const txtEncolheram = encolheram.length === 0 ? T.nenhumEncolheu
    : encolheram.length === 1 ? P(T.encolheuUm, { lista: listaNomes(encolheram) })
    : P(T.encolheramVarios, { n: encolheram.length, lista: listaNomes(encolheram) });
  const Lider = artigo(lider) + nome(lider);
  const abertura = {
    kick: P(T.kick, vars),
    frase: P(T.frase, { ...vars, Lider: Lider.charAt(0).toUpperCase() + Lider.slice(1), ritmo }),
    grande: pct(vLider),
    lado: P(T.ladoGrande, { ...vars, lider: nome(lider), cresceuPais: pct(crescBR), encolheram: txtEncolheram }),
    selos: T.selos,
    fonte: P(T.fonte, fonteVars),
  };

  // ---------- "de cada R$ 100" de um lugar ----------
  const cem = (uf: string | null) => {
    const partes = setores.map((s) => (uf ? s.valores[uf] : s.valorPais) as V);
    const reais = setores.map((s) => (uf ? s.valoresReais[uf] : s.valorPaisReais) as V);
    return {
      setores: T.setores.map((r, k) => ({
        r, parte: partes[k],
        rotParte: partes[k] == null ? T.semDado : formatar(partes[k], { formato: 'moeda', casas: 0 }, ctx),
        rot: moeda(reais[k]),
      })),
      aria: P(T.cemAria, { a: Math.round(partes[0] ?? 0), i: Math.round(partes[1] ?? 0), s: Math.round(partes[2] ?? 0) }),
    };
  };

  // ---------- cartão do país ----------
  const CP = T.cartaoPais;
  const pibBR = formatarEmPartes(pib.valorPais, { formato: 'moeda', casas: 1, compacto: true }, ctx);
  const cartaoPais = {
    selo: CP.selo, sobre: P(CP.sobre, { n }), lugar: pais.nome,
    numero: `${pibBR.antes} ${pibBR.numero}`.trim(), unidade: pibBR.depois, rotulo: P(CP.rotulo, vars),
    titCoracao: CP.titCoracao,
    coracao: { ...cem(null), setasRot: P(CP.setasRot, vars), setas: [
      { r: pais.nome, v: crescBR, t: pct(crescBR) },
      { r: P(CP.quemMais, { lider: nome(lider) }), v: vLider, t: pct(vLider) },
    ] },
    fatos: [
      { r: P(CP.fatos[0], vars), v: pct(crescBR) },
      { r: CP.fatos[1], v: P(CP.deN, { k: encolheram.length, n }) },
      { r: CP.fatos[2], v: moeda(pp.valorPais) },
    ],
    fonte: P(T.fonteCurta, fonteVars),
  };

  // ---------- cartão de cada estado ----------
  const CE = T.cartaoEstado;
  const comPagina = pais.estados?.comPagina ?? {};
  const cartoesEstados = unidades.map((u) => {
    const k = u.sigla, v = crescVals[k];
    const pos = ordem.indexOf(k) + 1;
    const partes = formatarEmPartes(v, { formato: 'percentual', casas: 1, sinal: true }, ctx);
    return {
      foco: k, selo: CE.selo,
      sobre: v == null ? regiao(k) : P(CE.sobre, { regiao: regiao(k), pos, n }),
      lugar: u.nome, numero: menos(partes.numero), unidade: partes.depois, rotulo: P(CE.rotulo, vars),
      titCoracao: CE.titCoracao,
      coracao: { ...cem(k), setasRot: P(CE.setasRot, vars), setas: [
        { r: u.nome, v, t: pct(v) },
        { r: pais.nome, v: crescBR, t: pct(crescBR) },
      ] },
      fatos: [
        { r: CE.fatos[0], v: v == null ? T.semDado : P(CE.posicao, { pos, n }) },
        { r: CE.fatos[1], v: pctSem(peso.valores[k]) },
        { r: CE.fatos[2], v: moeda(pp.valores[k]) },
      ],
      fonte: P(CE.fonte, { ...vars, ...fonteVars }),
      link: comPagina[k] ? { href: `${pais.caminho}/${k.toLowerCase()}/economia`, rot: P(CE.verCidades, { de: prep[k] ?? 'de', nome: u.nome }) } : undefined,
    };
  });

  // ---------- bloco 1: crescimento (barras, antes e agora, mapa) ----------
  const B1 = T.blocoCrescimento;
  const anoA = String(Number(ano) - 1);
  const crescA = anosArq.porAno[anoA]?.[M.crescimento];
  const barras = unidades.map((u) => ({ id: u.sigla, nome: u.nome, v: crescVals[u.sigla], rot: pct(crescVals[u.sigla]) }));
  const antes = unidades.map((u) => ({
    id: u.sigla, nome: u.nome, a: crescA?.valores[u.sigla] ?? null, b: crescVals[u.sigla],
    rotA: pct(crescA?.valores[u.sigla] ?? null), rotB: pct(crescVals[u.sigla]),
  }));
  const cortes = (cfgEco as any).medidas.find((m: any) => m.id === M.crescimento).cortes as number[];
  const pc = (v: number) => formatar(v, { formato: 'percentual', casas: 1, minCasas: 0 }, ctx);
  const legenda = [
    ...(Object.values(crescVals).some((v) => v != null && v < 0) ? [{ classe: 'neg', rot: B1.legEncolheu }] : []),
    { classe: 'c0', rot: P(B1.legAte, { b: pc(cortes[0]) }) },
    ...cortes.slice(1).map((c, i) => ({ classe: `c${i + 1}`, rot: P(B1.legEntre, { a: pc(cortes[i]), b: pc(c) }) })),
    { classe: `c${cortes.length}`, rot: P(B1.legMais, { a: pc(cortes[cortes.length - 1]) }) },
    ...(Object.values(crescVals).some((v) => v == null) ? [{ classe: 'sem', rot: T.semDado }] : []),
  ];
  const bloco1 = {
    titulo: B1.titulo, desc: B1.desc, opcoes: B1.opcoes,
    barras, refBarras: { nome: pais.nome, v: crescBR, rot: pct(crescBR) },
    antes, refAntes: crescA?.valorPais != null ? { nome: pais.nome, a: crescA.valorPais, b: crescBR, rotA: pct(crescA.valorPais), rotB: pct(crescBR) } : undefined,
    anoA, anoB: ano,
    mapa: { geo, mapa, valores: crescVals, rotulos: Object.fromEntries(barras.map((b) => [b.id, b.rot])), cortes, legenda },
    aria: { barras: P(B1.ariaBarras, vars), antes: P(B1.ariaAntes, { anoA, anoB: ano }), mapa: P(B1.ariaMapa, vars) },
    nota: P(B1.nota, { ...vars, ...fonteVars }),
  };

  // ---------- bloco 2: peso no PIB, ano a ano ----------
  const B2 = T.blocoPeso;
  const anos = anosArq.anos as string[];
  const itensPeso = unidades.map((u) => {
    const serie = anos.map((a) => (anosArq.porAno[a]?.[M.peso]?.valores[u.sigla] ?? null) as V);
    return { id: u.sigla, nome: u.nome, serie, rots: serie.map((v) => pctSem(v)) };
  });
  const vars2 = { ...vars, ano0: anos[0], ano1: anos[anos.length - 1], top: cfg.topPeso };
  const bloco2 = {
    titulo: B2.titulo, desc: P(B2.desc, vars2), comoLerTit: B2.comoLerTit, comoLer: P(B2.comoLer, vars2),
    itens: itensPeso, anos, top: cfg.topPeso, aria: P(B2.aria, vars2),
    textos: { tocar: B2.tocar, pausar: B2.pausar, ano: B2.ano, ondeEstava: B2.ondeEstava, posicoes: B2.posicoes, de: B2.deTotal, semDado: T.semDado },
    nota: P(B2.nota, { ...vars2, ...fonteVars }),
  };

  // ---------- bloco 3: PIB por pessoa ----------
  const B3 = T.blocoPorPessoa;
  const bloco3 = {
    titulo: P(B3.titulo, vars), desc: P(B3.desc, vars),
    itens: unidades.map((u) => ({ id: u.sigla, nome: u.nome, v: pp.valores[u.sigla] as V, rot: moeda(pp.valores[u.sigla]) })),
    ref: { nome: pais.nome, v: pp.valorPais as number, rot: moeda(pp.valorPais) },
    limite: cfg.limitePorPessoa, aria: P(B3.aria, vars),
    nota: P(B3.nota, { ...vars, ...fonteVars }),
  };

  const textosListas = { semDado: T.semDado, verTodos: P(T.verTodos, { n }), mostrarMenos: T.mostrarMenos, de: T.de, para: T.para };
  return {
    titulo: P(cfg.titulo, vars), trilha: cfg.trilha.map((t) => P(t, vars)), descricao: P(cfg.descricao, vars),
    abertura, cartaoPais, cartoesEstados, bloco1: { ...bloco1, limite: (cfg as any).limiteCrescimento ?? 0 }, bloco2, bloco3, textosListas,
    fixoInicial: cfg.fixoInicial === 'lider' ? lider : null,
    textos: { fechar: T.fechar, vazio: T.vazio, rotuloSeletor: T.rotuloSeletor, cemNota: T.cemNota },
    rotuloEixoPct: (v: number) => menos(formatar(v, { formato: 'percentual', casas: 1, minCasas: 0, sinal: true }, ctx)).replace(/^\+?0%$/, '0%'),
  };
}
