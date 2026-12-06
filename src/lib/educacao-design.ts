// Monta, com os NOSSOS dados (dados/educacao/, dados/demografia/), o objeto que as telas de Educação esperam
// (window.SW_EDU). As telas seguem o design da rodada 13 (public/educacao/js/molde-educacao.js); cada número vem daqui.
// Chaves por lugar: "__BR" (país), "__p" (o estado, nas páginas do estado), siglas dos estados (nível Brasil)
// ou códigos de 7 dígitos dos municípios (nível estado).
import { carregarDados } from './dados';
import cfgBase from '../config/temas/educacao-design.json';

const r1 = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10) / 10);
const r0 = (v: number | null | undefined) => (v == null || !Number.isFinite(v) ? null : Math.round(v));
const soma = (a: number[]) => a.reduce((s, x) => s + x, 0);
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const dataBr = (iso: string) => { const [a, m, d] = iso.split('-').map(Number); return `${d} ${MESES[m - 1]} ${a}`; };
const talvez = <T,>(f: () => T): T | null => { try { return f(); } catch { return null; } };

export function configEducacao(pais: any, uf?: string) {
  const c: any = structuredClone(cfgBase);
  for (const k of Object.keys(c.sub)) {
    const cp = pais.estados?.comPagina?.[k];
    if (!cp) { delete c.sub[k]; continue; }
    c.sub[k].flag = { light: cp.destaque.claro, dark: cp.destaque.escuro };
  }
  c.lv = uf ?? 'BR';
  // "no Brasil", "na Bahia", "em São Paulo" (preposições do arquivo do país).
  const em: Record<string, string> = { do: 'no', da: 'na', de: 'em' };
  c.prep = Object.fromEntries(Object.entries(pais.estados?.preposicao ?? {}).map(([k, v]) => [k, em[v as string] ?? 'em']));
  c.prep.__BR = em[String(pais.dePais ?? '').split(' ')[0]] ?? 'em';
  return c;
}

// Caminho simulado: 100 crianças no 1º ano; a cada ano, em cada série, uma parte é aprovada (vai para a série seguinte),
// outra reprova (fica) e outra abandona (sai). Taxas do mesmo ano para toda a trajetória (como o INEP faz no "fluxo").
// Devolve, depois de 0, 4, 8 e 12 anos: [na idade certa, atrasados ainda na escola, saíram].
function caminho(ap: (number | null)[] | undefined, rp: (number | null)[] | undefined, ab: (number | null)[] | undefined) {
  if (!ap || ap.length < 12 || ap.some((x) => x == null)) return null;
  const a = ap.map((x) => x! / 100), b = ab!.map((x) => (x ?? 0) / 100);
  // Reprovação: o que sobra (aprovação + reprovação + abandono = 100).
  const r = a.map((x, i) => Math.max(0, 1 - x - b[i]));
  let est = Array(12).fill(0); est[0] = 100; let fora = 0, fim = 0;
  const marcos: number[][] = [[100, 0, 0]];
  for (let ano = 1; ano <= 12; ano++) {
    const nv = Array(12).fill(0);
    for (let g = 0; g < 12; g++) { const n = est[g]; if (!n) continue; fora += n * b[g]; nv[g] += n * r[g]; if (g === 11) fim += n * a[g]; else nv[g + 1] += n * a[g]; }
    est = nv;
    if (ano === 4 || ano === 8 || ano === 12) {
      // Na idade certa = chegou à série esperada (ou terminou, no 12º ano) sem reprovar.
      // Atrasados = quem ainda está na escola fora da série esperada (no 12º ano, todos os que ainda não terminaram).
      const certa = ano === 12 ? fim : est[ano];
      const atras = soma(est) - (ano === 12 ? 0 : est[ano]);
      marcos.push([certa, Math.max(0, atras), fora]);
    }
  }
  return marcos.map((m) => m.map((x) => r1(x)!));
}

export function dadosEducacao(pais: any, uf?: string, aba?: string) {
  const A = pais.arquivos.educacao;
  const arqM = uf ? pais.estados.comPagina[uf].arquivos : null;
  const esc = carregarDados<any>('educacao', A.escolas), escM = arqM ? carregarDados<any>('educacao', arqM.educacaoEscolas) : null;
  const ind = carregarDados<any>('educacao', A.indicadores), indM = arqM ? carregarDados<any>('educacao', arqM.educacaoIndicadores) : null;
  const ger = carregarDados<any>('educacao', A.geracoes), gerM = arqM ? carregarDados<any>('educacao', arqM.educacaoGeracoes) : null;
  // O gasto pode ainda não ter sido baixado: as telas mostram "sem dado".
  const gas = talvez(() => carregarDados<any>('educacao', A.gasto)), gasM = arqM ? talvez(() => carregarDados<any>('educacao', arqM.educacaoGasto)) : null;
  const popUF = carregarDados<any>('demografia', pais.arquivos.demografia.estado).indicadores;
  const popM = arqM ? carregarDados<any>('demografia', arqM.demografia).indicadores : null;
  const redes: string[] = esc.redes; // federal, estadual, municipal, privada
  const ri = (k: string) => redes.indexOf(k);

  // Uma ficha de lugar. e = Censo Escolar; i = indicadores; g = gerações; gasto = R$ e matrículas usadas.
  function lugar(e: any, i: any, g: any, pop: number | null, gasto: { reais: number | null; alunos: number } | null, pequeno: boolean) {
    const tot = e ? soma(e.total) : null;
    const pct = (a: number, b: number) => (b ? r1((a / b) * 100) : null);
    const mat = e?.matriculas;
    const rendT = i?.rend?.total;
    const cam = caminho(i?.rend?.aprovSerie, i?.rend?.reprovSerie, i?.rend?.abandSerie);
    // Onde o caminho perde mais gente: etapa com a maior soma de reprovação e abandono.
    const perdas = rendT ? Object.fromEntries(['ef1', 'ef2', 'em'].map((k) => [k, rendT[k] && rendT[k][1] != null ? rendT[k][1] + (rendT[k][2] ?? 0) : null])) : null;
    const perde = perdas ? Object.entries(perdas).filter(([, v]) => v != null).sort((a, b) => (b[1] as number) - (a[1] as number))[0]?.[0] ?? null : null;
    // Quem cuida dos anos finais: prefeitura, estado ou dividido (nenhuma passa de 60% das matrículas públicas).
    const ef2 = mat?.ef2, pub2 = ef2 ? ef2[ri('municipal')] + ef2[ri('estadual')] : 0;
    const quem = pub2 ? (ef2[ri('municipal')] / pub2 > 0.6 ? 'mun' : ef2[ri('estadual')] / pub2 > 0.6 ? 'est' : 'div') : null;
    const ideb = (et: string) => { const x = i?.ideb?.[et]; const r = x?.publica ?? x?.estadual; return r ? r.obs?.[ind.periodoIdeb] ?? null : null; };
    const formArea = (et: string, rede = 'total') => { const f = i?.formacao?.[rede]?.[et]; return f && f[0] != null ? r1((f[0] ?? 0) + (f[1] ?? 0)) : null; };
    const infra = (k: string, lado: 'pub' | 'pri' = 'pub') => e?.infra?.[k]?.[lado]?.escolas ?? null;
    return {
      pop, pequeno,
      mat: tot, matEtapa: mat ? Object.fromEntries(Object.entries(mat).map(([k, v]) => [k, soma(v as number[])])) : null, matRede: mat ?? null,
      totalRede: e?.total ?? null, serie: e?.porSerie ?? null, integral: e?.integralPct ?? null,
      publica: e ? pct(tot! - e.total[ri('privada')], tot!) : null,
      munEF1: mat ? pct(mat.ef1[ri('municipal')], soma(mat.ef1)) : null, munEF2: mat ? pct(mat.ef2[ri('municipal')], soma(mat.ef2)) : null,
      quem, perde, perdas,
      escolas: e ? soma(e.escolas) : null, escRede: e?.escolas ?? null,
      infra: e?.infra ?? null, salas: e?.salasMediana ?? null,
      net: infra('net'), bib: infra('bib'), lab: infra('lab'), quadra: infra('quadra'), esgoto: infra('esgoto'), acess: infra('acess'),
      rend: i?.rend ?? null, aprovSerie: i?.rend?.aprovSerie ?? null,
      caminho: cam ? cam[3][0] : null, trilha: cam,
      aprovEM: rendT?.em?.[0] ?? null,
      idebAI: ideb('ef1'), idebAF: ideb('ef2'), idebEM: ideb('em'),
      ...(aba === 'ideb' ? { ideb: i?.ideb ?? null } : {}),
      formacao: i?.formacao ?? null, formEF2: formArea('ef2'), formEM: formArea('em'), formEF1: formArea('ef1'),
      turma: i?.turma ?? null, turmaEF1: i?.turma?.total?.ef1 ?? null,
      gasto: gasto && gasto.reais != null && gasto.alunos ? r0(gasto.reais / gasto.alunos) : null,
      analf: g?.pct ?? null, analfN: g?.naoAlfabetizadas ?? null, geracoes: g?.porIdade ?? null,
    };
  }

  // Gasto por aluno. Estado (e país): governo do estado + prefeituras que entregaram ÷ alunos estaduais + municipais
  // (das prefeituras que entregaram). Município: prefeitura ÷ alunos da rede municipal.
  // Prefeituras sem declaração: os alunos da rede municipal delas saem da conta (alunosRedeMunicipal, do Censo Escolar).
  const alunosMun: Record<string, number> = esc.alunosRedeMunicipal ?? {};
  const semDeclaracao = gas ? Object.entries(gas.prefeiturasPorCodigo as Record<string, number | null>).filter(([, x]) => x == null).map(([c]) => c) : [];
  const gastoUF = (sigla: string): { reais: number | null; alunos: number } | null => {
    if (!gas) return null;
    const e = esc.valores[sigla]; if (!e) return null;
    if (sigla === 'BR') {
      let reais = 0, alunos = 0;
      for (const s of Object.keys(gas.valores)) { const x = gastoUF(s); if (!x || x.reais == null) continue; reais += x.reais; alunos += x.alunos; }
      return { reais, alunos };
    }
    const g = gas.valores[sigla]; if (!g || g.governoEstado == null) return { reais: null, alunos: 0 };
    const cod = String(g.codigo ?? '');
    const munFalta = cod ? semDeclaracao.filter((c) => c.startsWith(cod)).reduce((s, c) => s + (alunosMun[c] ?? 0), 0) : 0;
    return { reais: g.governoEstado + g.prefeituras, alunos: e.total[ri('estadual')] + e.total[ri('municipal')] - munFalta };
  };

  const v: Record<string, any> = {};
  const ufLugar = (s: string) => lugar(esc.valores[s], ind.valores[s], ger.valores[s], popUF.estimativa.valores[s] ?? null, gastoUF(s), false);
  v.__BR = ufLugar('BR');
  let ids: string[];
  if (!uf) {
    ids = Object.keys(popUF.estimativa.valores).filter((k) => k !== 'BR');
    for (const s of ids) v[s] = ufLugar(s);
  } else {
    v.__p = ufLugar(uf);
    ids = Object.keys(escM.valores);
    const sm = (cfgBase as any).small;
    for (const m of ids) {
      const p = popM!.estimativa.valores[m] ?? null;
      const pr = gasM?.valores?.[m]?.prefeitura ?? null;
      const x = escM.valores[m];
      v[m] = lugar(x, indM.valores[m], gerM.valores[m], p, gasM ? { reais: pr, alunos: x ? x.total[ri('municipal')] : 0 } : null, (p ?? 0) < sm.few);
    }
  }
  // Página mais leve: os detalhes de cada estado/município só vão para a aba que os desenha (o país e o estado levam tudo).
  const DETALHE: Record<string, string[]> = {
    matEtapa: ['matriculas'], matRede: ['rede'], serie: ['matriculas'], infra: ['escolas'], salas: ['escolas'], escRede: ['escolas'],
    rend: ['caminho'], aprovSerie: ['caminho'], trilha: ['caminho'], perdas: ['geral'], formacao: ['professores'], turma: ['professores'], geracoes: ['geracoes'],
  };
  for (const id of ids) for (const [k, abas] of Object.entries(DETALHE)) if (!abas.includes(aba ?? '') && v[id]) delete v[id][k];
  const consultado = (iso: string) => `consultado em ${dataBr(iso)}`;
  return {
    ids, v,
    anos: { censo: esc.periodo, rend: ind.periodo, ideb: ind.periodoIdeb, gasto: gas?.periodo ?? null, censoIbge: ger.periodo },
    anosIdeb: (indM ?? ind).anosIdeb, anosIdebBR: ind.anosIdeb,
    datas: {
      censo: consultado(esc.baixadoEm), rend: consultado(ind.baixadoEm), ideb: consultado(ind.baixadoEm), formacao: consultado(ind.baixadoEm), turma: consultado(ind.baixadoEm),
      siconfi: gas ? consultado(gas.baixadoEm) : '', ibge: consultado(ger.baixadoEm), pop: consultado(esc.baixadoEm),
    },
    refs: { censo: esc.periodo, rend: ind.periodo, ideb: ind.periodoIdeb, formacao: ind.periodo, turma: ind.periodo, siconfi: gas?.periodo ?? '', ibge: ger.periodo, pop: popUF.estimativa.periodo },
    fontes: [esc.fontes.censoEscolar, ind.fontes.rendimento, ind.fontes.ideb, ind.fontes.formacao, ind.fontes.turma, ...(gas ? [gas.fontes.siconfi] : []), ger.fontes.censo],
    calculos: { censo: esc.calculo, gasto: gas?.calculo ?? null, geracoes: ger.calculo },
  };
}
