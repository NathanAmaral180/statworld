// Aba Chuva e calor (rodada 24, tela 6): dados/ambiente/brasil-clima*.json (INMET). Estação não é cidade: a distância é sempre dita.
// O normal é o de 1991 a 2020 medido no mesmo lugar (até 10 km); sem normal perto, mostra só o que foi medido.
import cfg from '../config/temas/ambiente.json';
import { carregarDados } from './dados';
import { contextoDoPais } from './contexto';
import { MESES, MESES_CURTOS, P, T, dataLonga, int } from './ambiente-util';
import type { Ctx, Lugar, Ponto } from './ambiente-clima-forma';
import type { Bloco, Forma, Pagina } from './seguranca';

const C = cfg.clima;
const ler = (pais: any) => carregarDados<any>('ambiente', pais.arquivos.ambiente.clima), lerCidades = (pais: any) => carregarDados<any>('ambiente', pais.arquivos.ambiente.climaCidades);

/** Tudo o que a busca usa; baixado só quando a pessoa procura uma cidade ou toca numa estação do mapa. */
export const climaParaBusca = (pais: any) => { const d = ler(pais); return { estacoes: d.estacoes.map(({ xy: _, ...e }: any) => e), normais: d.normais, cidades: lerCidades(pais).cidades }; };

export function paginaClima(pais: any): Pagina {
  const d = ler(pais), atual = d.anos.at(-1) as number, { geo, unidades } = contextoDoPais(pais, 'estado'), ref = pais.arquivos.ambiente.climaInicial as string, nomes = carregarDados<any>('geo', pais.arquivos.ambiente.nomesMunicipios).nomes as Record<string, string>;
  const data = dataLonga(d.baixadoEm), fonte = `${P(cfg.fonte.clima, { ate: dataLonga(d.ate), data })} ${P(cfg.fonte.normais, { data })}`, total = int(d.estacoes.length);

  // 1) O mapa: cada estação com normal, mês a mês.
  const M = C.mapa, meses = (d.anos as number[]).flatMap((a) => Array.from({ length: a === atual ? d.meses : 12 }, (_, m) => [a, m] as const));
  const dif = (x: any, q: 'x' | 'p') => meses.map(([a, m]) => { const v = x.anos[a]?.[q][m], n = d.normais[x.normal][q][m]; return v == null || n == null ? null : q === 'x' ? Math.round((v - n) * 10) / 10 : Math.round(v - n); });
  const pontos: Ponto[] = d.estacoes.filter((x: any) => x.normal).map((x: any) => ({ c: x.c, nome: x.nome, uf: x.uf, xy: x.xy, t: dif(x, 'x'), p: dif(x, 'p') }));
  const com = new Set(pontos.map((p) => p.uf)), sem = unidades.filter((u: any) => !com.has(u.sigla)).map((u: any) => u.nome as string);
  const mapa: Forma = { id: 'mapa', tipo: 'clima-mapa', p: { geo, pontos, meses: meses.map(([a, m]) => `${MESES_CURTOS[m]} ${a}`), longos: meses.map(([a, m]) => `${MESES[m]} de ${a}`), textos: { ...T, ...M } } };

  // 2) O lugar: abre numa cidade; as outras o navegador busca.
  const [i, km, j, kmN] = lerCidades(pais).cidades[ref], e = d.estacoes[i], en = d.estacoes[j];
  const ctx: Ctx = { T: { ...C.lugar, ext: C.extremos, per: C.periodos, avisos: C.avisos }, meses: MESES, curtos: MESES_CURTOS, atual, n: d.meses, semDado: T.semDado };
  const lugar: Lugar = { cidade: nomes[ref], codigo: ref, e, km, n: e.normal ? d.normais[e.normal] : null, alt: e.normal ? null : { nome: en.nome, uf: en.uf, km: kmN } };
  const onde: Forma = { id: 'lugar', tipo: 'clima-lugar', p: { lugar, ctx, anos: [...d.anos].reverse(), pasta: `/dados/${pais.slug}/ambiente`, outro: { est: { nome: en.nome, uf: en.uf }, km: kmN, n: d.normais[en.normal] }, textos: { ...T, ...C.lugar } } };

  const blocos: Bloco[] = [
    { id: 'mapa', titulo: M.titulo, desc: P(M.desc, { n: pontos.length }), selos: [T.mensal], formas: [mapa], largo: true, nota: `${P(M.nota, { n: pontos.length, total, ufs: sem.join(', ') })} ${fonte}` },
    { id: 'lugar', titulo: C.lugar.titulo, desc: P(C.lugar.desc, { total, ano: atual }), selos: [T.mensal], formas: [onde], largo: true, nota: `${fonte} ${cfg.fonte.localidades}` },
    { id: 'conta', titulo: C.conta.titulo, formas: [{ id: 'textos', tipo: 'textos', p: { itens: C.conta.itens } }], largo: true },
  ];
  return { aba: 'clima', titulo: C.titulo, descricao: C.descricao, blocos, aviso: C.aviso };
}
