// Abertura das abas no molde novo (rodada 14): frase-resposta escrita a partir dos dados, número grande,
// fonte e data, e o cartão do país com o "de cada 100" do assunto. Textos: "abertura" na configuração da aba
// (src/config/temas/<aba>-estados.json); nenhum número fica escrito lá. Se o país não tem os dados, não há abertura.
// Tipos: "desemprego" (Trabalho e renda), "inflacao" (Preços), "impostos" (Impostos), "setores" (Indústria, Serviços).
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';
import { formatar, formatarEmPartes, preencher as P, quandoCurto } from '../componentes/mapa-ranking/visao';

type V = number | null;
const tentar = <T>(f: () => T): T | null => { try { return f(); } catch (e) { console.warn('[abertura] sem abertura:', (e as Error).message); return null; } };

export function aberturaDaAba(pais: any, tema: any) {
  const A = tema.abertura;
  if (!A) return null;
  const { ctx, unidades } = contextoDoPais(pais, 'estado');
  const n = unidades.length;
  const dePais: string = pais.dePais;
  const oPais = dePais.replace(/^d(o|a|os|as) /, (_, a) => `${a} `).replace(/^de /, '');
  // {moeda}: o símbolo da moeda do país ("R$", "US$"), para "de cada {moeda} 100".
  const simbolo = formatarEmPartes(100, { formato: 'moeda', casas: 0 }, ctx).antes;
  const vars: Record<string, string | number> = { pais: pais.nome, dePais, oPais, OPais: oPais.charAt(0).toUpperCase() + oPais.slice(1), n, moeda: simbolo };
  const prep = (pais.estados?.preposicao ?? {}) as Record<string, string>;
  const artigo = (uf: string) => ({ do: 'o ', da: 'a ', dos: 'os ', das: 'as ' } as Record<string, string>)[prep[uf]] ?? '';
  const nome = (uf: string) => unidades.find((u) => u.sigla === uf)?.nome ?? uf;
  const Maiusc = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const ComArtigo = (uf: string) => Maiusc(artigo(uf) + nome(uf));
  const menos = (s: string) => s.replace(/-/g, '−');
  const pct = (v: V, casas = 1) => menos(formatar(v, { formato: 'percentual', casas }, ctx));
  const moeda = (v: V, casas = 0, compacto = false) => formatar(v, { formato: 'moeda', casas, compacto }, ctx);
  const num = (v: V, casas = 0, sinal = false) => menos(formatar(v, { formato: 'numero', casas, sinal }, ctx));
  const fonteDe = (f: any) => P(A.textos.fonte, { fonte: f.nome, publicacao: f.publicacao, quando: quandoCurto(f, ctx) });
  const selo = (freq?: string) => [freq ? Maiusc(freq) : null, A.textos.oficial].filter(Boolean) as string[];
  const ordenar = (vals: Record<string, V>) => unidades.map((u) => u.sigla).filter((k) => vals[k] != null).sort((a, b) => (vals[b] as number) - (vals[a] as number));
  const T = A.textos, C = A.cartao;
  const cartaoBase = (numero: string, unidade: string, rotulo: string, grupos: any[], aria: string, fatos: any[], fonte: string) => ({
    selo: C.selo, sobre: P(C.sobre, vars), lugar: pais.nome, numero, unidade, rotulo, titCoracao: P(C.titCoracao, vars), grupos, aria, fatos, fonte,
  });

  // ---------- Trabalho e renda: desemprego ----------
  if (A.tipo === 'desemprego') return tentar(() => {
    const est = carregarDados<any>(tema.dados, pais.arquivos[tema.dados].estado);
    const caged = (pais.arquivos[tema.dados].extras ?? []).map((x: string) => carregarDados<any>(tema.dados, x).indicadores['caged-saldo']).find(Boolean);
    const d = est.indicadores.desemprego, r = est.indicadores.renda;
    const vals = d.valores as Record<string, V>, ord = ordenar(vals);
    const maior = ord[0], menor = ord[ord.length - 1], vPais = d.valorPais as number;
    const acima = ord.filter((k) => (vals[k] as number) > vPais).length;
    const v = { ...vars, periodo: d.periodo, vPais: pct(vPais), maior: nome(maior), Maior: ComArtigo(maior), vMaior: pct(vals[maior]), menor: nome(menor), Menor: ComArtigo(menor), vMenor: pct(vals[menor]), acima };
    const partes = formatarEmPartes(vPais, { formato: 'percentual', casas: 1 }, ctx);
    return {
      kick: P(T.kick, v), frase: P(T.frase, v), grande: pct(vPais), lado: P(T.lado, v), selos: selo(d.frequencia), fonte: fonteDe(d.fontes[0]),
      pergunta: P(T.pergunta, v), desc: T.desc ? P(T.desc, v) : undefined,
      cartao: cartaoBase(partes.numero, partes.depois, P(C.rotulo, v),
        [{ r: C.grupos[0], parte: vPais, rotParte: num(vPais, 1) }, { r: C.grupos[1], parte: 100 - vPais, rotParte: num(100 - vPais, 1) }],
        P(C.aria, { moeda: simbolo, a: num(vPais, 1) }),
        [
          // Renda e empregos com carteira: rótulo e formato vêm dos "extras" da medida (cada país tem os seus).
          ...((tema.medidas ?? []).find((m: any) => m.id === 'desemprego')?.extras ?? []).flatMap((x: any) => {
            const ind = x.indicador === 'caged-saldo' ? caged : est.indicadores[x.indicador];
            if (ind?.valorPais == null) return [];
            return [{ r: P(x.rotulo, { periodo: ind.periodo }), v: menos(formatar(ind.valorPais, { formato: x.formato, casas: x.casas, sinal: x.sinal }, ctx)) + (x.sufixo ?? '') }];
          }),
          { r: C.fatos[2], v: P(C.deN, { k: acima, n }) },
        ],
        P(C.fonte, { fonte: d.fontes[0].nome, publicacao: d.fontes[0].publicacao })),
    };
  });

  // ---------- Preços: inflação em 12 meses e a meta; cartão do salário mínimo e da cesta ----------
  if (A.tipo === 'inflacao') return tentar(() => {
    const ip = carregarDados<any>(tema.dados, pais.arquivos[tema.dados].ipca);
    const sm = carregarDados<any>(tema.dados, pais.arquivos[tema.dados].smCestas);
    const est = carregarDados<any>(tema.dados, pais.arquivos[tema.dados].estado);
    const u = ip.ultimo, cesta = est.indicadores.cesta, parte = est.indicadores['cesta-parte-sm'];
    const capital = (k: string) => (cesta.nomes?.[k] ?? nome(k)).replace(/\s*\([A-Z]{2}\)$/, '');
    const ord = ordenar(cesta.valores), cara = ord[0], barata = ord[ord.length - 1];
    const situacao = u.valor > u.max ? 'acima' : u.valor < u.min ? 'abaixo' : 'dentro';
    const v = { ...vars, periodo: ip.periodo, v: pct(u.valor, 2), meta: pct(u.meta, 1), min: pct(u.min, 1), max: pct(u.max, 1), cara: capital(cara), barata: capital(barata) };
    const ultimoAno = sm.serie.pontos[sm.serie.pontos.length - 1];
    const pCara = parte.valores[cara] as number;
    const smPartes = formatarEmPartes(sm.salarioMinimo, { formato: 'moeda', casas: 0 }, ctx);
    return {
      kick: P(T.kick, v), frase: P(T.frase[situacao], v), grande: pct(u.valor, 2), lado: P(T.lado, v), selos: selo(ip.serie.frequencia), fonte: fonteDe(ip.serie.fontes[0]),
      pergunta: P(T.pergunta, v), desc: T.desc ? P(T.desc, v) : undefined,
      cartao: {
        ...cartaoBase(`${smPartes.antes} ${smPartes.numero}`.trim(), smPartes.depois, P(C.rotulo, v),
          [{ r: C.grupos[0], parte: pCara, rotParte: moeda(pCara) }, { r: C.grupos[1], parte: 100 - pCara, rotParte: moeda(100 - pCara) }],
          P(C.aria, { moeda: simbolo, cara: capital(cara), a: num(pCara) }),
          [
            { r: C.fatos[0], v: `${moeda(cesta.valores[cara])} · ${capital(cara)}` },
            { r: C.fatos[1], v: `${moeda(cesta.valores[barata])} · ${capital(barata)}` },
            { r: P(C.fatos[2], { ano: ultimoAno.nome }), v: num(ultimoAno.valor, 2) },
          ],
          P(C.fonte, { fonte: cesta.fontes[0].nome, publicacao: cesta.fontes[0].publicacao })),
        titCoracao: P(C.titCoracao, { ...vars, cara: capital(cara) }),
      },
    };
  });

  // ---------- Impostos sobre produtos, % do PIB ----------
  if (A.tipo === 'impostos') return tentar(() => {
    const eco = carregarDados<any>('economia', pais.arquivos.economia.estado);
    const anos = tentar(() => carregarDados<any>('economia', pais.arquivos.economia.anos));
    const d = eco.indicadores[A.medida], vals = d.valores as Record<string, V>, ord = ordenar(vals);
    const maior = ord[0], menor = ord[ord.length - 1], vPais = d.valorPais as number;
    const ano0 = anos?.anos?.[0], vPais0 = ano0 ? anos.porAno[ano0]?.[A.medida]?.valorPais ?? null : null;
    const v = { ...vars, periodo: d.periodo, vPais: pct(vPais), Maior: ComArtigo(maior), maior: nome(maior), vMaior: pct(vals[maior]), menor: nome(menor), doMenor: `${prep[menor] ?? 'de'} ${nome(menor)}`, vMenor: pct(vals[menor]), ano0: ano0 ?? '', vPais0: pct(vPais0) };
    const partes = formatarEmPartes(vPais, { formato: 'percentual', casas: 1 }, ctx);
    return {
      kick: P(T.kick, v), frase: P(T.frase, v), grande: pct(vals[maior]), lado: P(vPais0 != null ? T.lado : T.ladoSemAno, v), selos: selo(d.frequencia), fonte: fonteDe(d.fontes[0]),
      pergunta: P(T.pergunta, v), desc: T.desc ? P(T.desc, v) : undefined,
      cartao: cartaoBase(partes.numero, partes.depois + C.sufixo, P(C.rotulo, v),
        [{ r: C.grupos[0], parte: vPais, rotParte: moeda(vPais) }, { r: C.grupos[1], parte: 100 - vPais, rotParte: moeda(100 - vPais) }],
        P(C.aria, { moeda: simbolo, a: num(vPais) }),
        [
          { r: C.fatos[0], v: `${pct(vals[maior])} · ${nome(maior)}` },
          { r: C.fatos[1], v: `${pct(vals[menor])} · ${nome(menor)}` },
          ...(vPais0 != null ? [{ r: P(C.fatos[2], v), v: pct(vPais0) }] : []),
        ],
        P(C.fonte, { fonte: d.fontes[0].nome, publicacao: d.fontes[0].publicacao })),
    };
  });

  // ---------- Indústria e Serviços: o maior setor e onde ele lidera ----------
  if (A.tipo === 'setores') return tentar(() => {
    const pasta = A.dados;
    const arq = carregarDados<any>(pasta, pais.arquivos[pasta].estado);
    const tot = arq.totais.tudo as Record<string, V>;
    const total = Object.values(tot).reduce((s: number, x) => s + (x ?? 0), 0);
    const setores = (arq.produtos as any[]).map((p) => {
      const vs = Object.values(p.valores as Record<string, V>);
      return { id: p.id, nome: p.nome, soma: vs.reduce((s: number, x) => s + (x ?? 0), 0), faltaDado: vs.some((x) => x == null), valores: p.valores as Record<string, V> };
    }).sort((a, b) => b.soma - a.soma);
    // Setores que juntam muitas atividades (config "ignorar") não entram na frase: ficam em "outros".
    const [s1, s2] = setores.filter((x) => !(A.ignorar ?? []).includes(x.id));
    // Setor líder de cada estado (o de maior valor entre os que têm dado).
    const lideres = unidades.map((u) => setores.filter((s) => s.valores[u.sigla] != null).sort((a, b) => (b.valores[u.sigla] as number) - (a.valores[u.sigla] as number))[0]?.id);
    const k = lideres.filter((x) => x === s1.id).length;
    const ordEst = ordenar(tot), maiorEst = ordEst[0];
    const p1 = (s1.soma / total) * 100, p2 = (s2.soma / total) * 100;
    const v = { ...vars, periodo: arq.periodo, Setor: s1.nome, setor: s1.nome.toLowerCase(), parte: pct(p1, 0), aoMenos: s1.faltaDado ? T.aoMenos : '', k, valorSetor: moeda(s1.soma, 1, true), total: moeda(total, 1, true), maiorEst: nome(maiorEst) };
    const totPartes = formatarEmPartes(total, { formato: 'moeda', casas: 1, compacto: true }, ctx);
    return {
      kick: P(T.kick, v), frase: P(T.frase, v), grande: pct(p1, 0), lado: P(T.lado, v), selos: selo(A.frequencia), fonte: fonteDe(arq.fontes[0]),
      pergunta: P(T.pergunta, v), desc: T.desc ? P(T.desc, v) : undefined,
      cartao: cartaoBase(`${totPartes.antes} ${totPartes.numero}`.trim(), totPartes.depois, P(C.rotulo, v),
        [
          { r: s1.nome, parte: p1, rotParte: moeda(p1) },
          { r: s2.nome, parte: p2, rotParte: moeda(p2) },
          { r: C.outros, parte: 100 - p1 - p2, rotParte: moeda(100 - p1 - p2) },
        ],
        P(C.aria, { moeda: simbolo, s1: s1.nome, a: num(p1), s2: s2.nome, b: num(p2) }),
        [
          { r: C.fatos[0], v: `${nome(maiorEst)} · ${pct(((tot[maiorEst] as number) / total) * 100, 0)}` },
          { r: P(C.fatos[1], v), v: P(C.deN, { k, n }) },
          { r: C.fatos[2], v: String(setores.length) },
        ],
        P(C.fonte, { fonte: arq.fontes[0].nome, publicacao: arq.fontes[0].publicacao })),
    };
  });

  return null;
}
