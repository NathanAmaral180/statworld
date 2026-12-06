// Monta a página "Brasil agora" e "Como o contador acerta" (rodada 15 do Claude Design).
// Números: dados/agora/brasil-contadores.json (scripts/agora-contadores/), dados/demografia/ (população,
// nascimentos e mortes), dados/saude/ (dengue e internações), dados/dinheiro/ (dólar).
// Textos: src/config/agora/<lugar>.json.
//
// O CONTADOR (o mesmo método para todos, explicado na página "Como o contador acerta"):
//  - Âncora: o último número oficial, com fonte e data.
//  - Ritmo: cada mês ainda não publicado vale a média do mesmo mês nos 3 anos anteriores, vezes o quanto os
//    últimos 12 meses publicados ficaram acima ou abaixo dos mesmos meses daqueles anos. O valor do mês é
//    espalhado por igual pelos segundos do mês (horário de Brasília).
//  - Estoques (dívida): parte do último saldo oficial e anda na variação média dos últimos 12 meses.
//  - População: parte da estimativa do IBGE para 1º de julho e anda no crescimento da projeção do IBGE, com
//    nascimentos e mortes corrigidos pelo que os cartórios registraram.
//  - Nascimentos e mortes do ano: não há dado mensal publicado a tempo; anda no ritmo médio do ano (projeção
//    corrigida pelos cartórios) e diz isso.
// A página guarda os "trechos" (início, fim, valor, oficial ou estimado) e o navegador soma o que já passou.
import cfg from '../config/agora/brasil.json';
import { carregarDados } from './dados';

type Trecho = [number, number, number, 0 | 1]; // [início ms, fim ms, valor no trecho, 1 = oficial]
export interface ContadorCliente {
  id: string;
  tipo: 'ano' | 'estoque';
  base: number;
  trechos: Trecho[];
  rotulo: string; // com {ano}
  ancoras: Record<string, string>; // por ano (contadores do ano) ou "*"
  prefixo: string;
  sufixo: string;
  faixaRel: number | null;
  link: string;
  ir: string;
  ritmoMedio: boolean;
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MESC = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const K = 3; // anos anteriores usados no ritmo
const LIMITE_FAIXA = 0.1; // erro de um mês acima disto (10%) = mostrar "entre um valor e outro"

// Meia-noite de Brasília (UTC−3) do dia 1 do mês (m = 1..12; 13 = janeiro do ano seguinte).
const inicioMes = (a: number, m: number) => Date.UTC(a, m - 1, 1, 3);
const P = (modelo: string, vars: Record<string, string | number>) => modelo.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
const nfmt = (casas: number) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const menos = (s: string) => s.replace(/-/g, '−');
const dataBr = (iso: string) => { const [a, m, d] = iso.split('-').map(Number); return `${d} ${MESC[m - 1]} ${a}`; };
const mesAno = (k: string) => { const [a, m] = k.split('-').map(Number); return `${MESES[m - 1]} de ${a}`; };
const pctTxt = (v: number, casas = 1) => menos(nfmt(casas).format(v)) + '%';

// Compacto: "US$ 356,7 bi", "R$ 11,27 tri", "1,26 mi".
export function compacto(v: number, prefixo = '', casas = 1) {
  const a = Math.abs(v);
  const [d, s] = a >= 1e12 ? [1e12, 'tri'] : a >= 1e9 ? [1e9, 'bi'] : a >= 1e6 ? [1e6, 'mi'] : a >= 1e3 ? [1e3, 'mil'] : [1, ''];
  return menos(prefixo + nfmt(d === 1 ? 0 : casas).format(v / d) + (s ? ' ' + s : ''));
}

interface Serie { meses: string[]; valores: number[]; fontes: any[] }

// Previsão do mês i a partir só do que existia antes dele (meses 0..i-1 publicados; os seguintes, previstos).
function preverMes(v: number[], i: number): number {
  let num = 0, den = 0;
  for (let q = i - 12; q < i; q++) {
    let a = 0;
    for (let y = 1; y <= K; y++) a += v[q - 12 * y];
    num += v[q];
    den += a / K;
  }
  let base = 0;
  for (let y = 1; y <= K; y++) base += v[i - 12 * y];
  return (base / K) * (num / den);
}
// Estende a série com meses previstos (para o contador andar até depois da virada do ano).
function estender(s: Serie, quantos: number) {
  const v = [...s.valores], meses = [...s.meses];
  for (let n = 0; n < quantos; n++) {
    const [a, m] = meses.at(-1)!.split('-').map(Number);
    meses.push(m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`);
    v.push(preverMes(v, v.length));
  }
  return { meses, v };
}

// Teste nos meses passados: no fim de cada mês, o contador mostraria "oficial até o mês anterior + previsão do mês".
function testeMensal(s: Serie, n = 12, acumulaNoAno = true) {
  const out: { mes: string; marcou: number; oficial: number; erro: number; erroMes: number }[] = [];
  const v = s.valores;
  for (let i = v.length - n; i < v.length; i++) {
    const prev = preverMes(v, i);
    let ant = 0;
    if (acumulaNoAno) for (let q = i - 1; q >= 0 && s.meses[q].slice(0, 4) === s.meses[i].slice(0, 4); q--) ant += v[q];
    const marcou = ant + prev, oficial = ant + v[i];
    out.push({ mes: s.meses[i], marcou, oficial, erro: (marcou - oficial) / oficial, erroMes: (prev - v[i]) / v[i] });
  }
  return out;
}
// Estoque (dívida): saldo do mês anterior + variação média dos 12 meses anteriores.
function testeEstoque(s: Serie, n = 12) {
  const v = s.valores, out = [];
  for (let i = v.length - n; i < v.length; i++) {
    const marcou = v[i - 1] + (v[i - 1] - v[i - 13]) / 12;
    out.push({ mes: s.meses[i], marcou, oficial: v[i], erro: (marcou - v[i]) / v[i], erroMes: (marcou - v[i]) / v[i] });
  }
  return out;
}
const mediana = (a: number[]) => { const b = [...a].sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };

export function dadosAgora() {
  const C = carregarDados<any>('agora', 'brasil-contadores').series;
  const demo = carregarDados<any>('demografia', 'brasil-series');
  const est = carregarDados<any>('demografia', 'brasil-estados').indicadores.estimativa;
  const defs = (cfg as any).defs as Record<string, any>;
  const T = cfg.textosContador;
  const contadores: Record<string, ContadorCliente> = {};
  const testes: Record<string, any> = {};

  // ---------- Contadores do ano a partir de séries mensais (exportações, impostos) ----------
  const doAno = (id: string, s: Serie, prefixo: string) => {
    const d = defs[id];
    const { meses, v } = estender(s, 14);
    const nPub = s.meses.length;
    const trechos: Trecho[] = meses.map((k, i) => {
      const [a, m] = k.split('-').map(Number);
      return [inicioMes(a, m), inicioMes(a, m + 1), Math.round(v[i]), i < nPub ? 1 : 0];
    }).filter((t) => t[1] > Date.UTC(Number(s.meses.at(-1)!.slice(0, 4)), 0, 1)); // do ano do último dado em diante
    const ult = s.meses.at(-1)!, anoUlt = ult.slice(0, 4);
    const f = s.fontes[0];
    const data = f.dataAtualizacao ?? f.dataConsulta;
    const ancoras: Record<string, string> = {
      [anoUlt]: P(d.ancora, { mes: MESES[Number(ult.slice(5)) - 1], fonte: `${f.nome}`, data: dataBr(data) }),
      [String(Number(anoUlt) + 1)]: P(d.ancoraZero, { ano: Number(anoUlt) + 1, fonte: f.nome }),
    };
    const teste = testeMensal(s, 12);
    const maxMes = Math.max(...teste.map((t) => Math.abs(t.erroMes)));
    contadores[id] = { id, tipo: 'ano', base: 0, trechos, rotulo: d.rotulo, ancoras, prefixo, sufixo: '', faixaRel: maxMes > LIMITE_FAIXA ? maxMes : null, link: d.link, ir: d.ir, ritmoMedio: false };
    testes[id] = { tipo: 'mes', linhas: teste, fonte: `${f.nome}, ${f.publicacao}`, prefixo, ultimo: ult };
  };
  doAno('exportacoes', C.exportacoes, 'US$ ');
  doAno('impostos', C.impostos, 'R$ ');

  // ---------- Dívida (estoque) ----------
  {
    const s: Serie = C.divida, d = defs.divida, v = s.valores;
    const ult = s.meses.at(-1)!;
    const [a, m] = ult.split('-').map(Number);
    const passo = (v.at(-1)! - v.at(-13)!) / 12;
    const trechos: Trecho[] = [];
    for (let k = 1; k <= 15; k++) trechos.push([inicioMes(a, m + k), inicioMes(a, m + k + 1), Math.round(passo), 0]);
    const f = s.fontes[0];
    contadores.divida = { id: 'divida', tipo: 'estoque', base: v.at(-1)!, trechos, rotulo: d.rotulo, ancoras: { '*': P(d.ancora, { mes: mesAno(ult), fonte: f.nome }) }, prefixo: 'R$ ', sufixo: '', faixaRel: null, link: d.link, ir: d.ir, ritmoMedio: false };
    testes.divida = { tipo: 'mes', linhas: testeEstoque(s, 12), fonte: `${f.nome}, ${f.publicacao}`, prefixo: 'R$ ', ultimo: ult };
  }

  // ---------- População, nascimentos e mortes (IBGE: estimativa, projeção e Registro Civil) ----------
  const proj = demo.projecao.valores.BR, rc = demo.registroCivil;
  const anoRc = Number(rc.ultimoAno), anoEst = Number(est.periodo);
  const fN = rc.nascimentos.BR[anoRc] / proj[anoRc].nascimentos;
  const fO = rc.obitos.BR[anoRc] / proj[anoRc].obitos;
  const nascAno = (y: number) => proj[y].nascimentos * fN;
  const obitAno = (y: number) => proj[y].obitos * fO;
  const cresc = (y: number) => nascAno(y) - obitAno(y) + (proj[y + 1].pop - proj[y].pop - (proj[y].nascimentos - proj[y].obitos));
  {
    const d = defs.populacao;
    const trechos: Trecho[] = [0, 1, 2].map((k) => [Date.UTC(anoEst + k, 6, 1, 3), Date.UTC(anoEst + k + 1, 6, 1, 3), Math.round(cresc(anoEst + k)), 0]);
    const fe = est.fontes[0];
    contadores.populacao = { id: 'populacao', tipo: 'estoque', base: est.valores.BR, trechos, rotulo: d.rotulo, ancoras: { '*': P(d.ancora, { ano: anoEst, anoRc, data: dataBr(fe.dataAtualizacao) }) }, prefixo: '', sufixo: d.sufixo, faixaRel: null, link: d.link, ir: d.ir, ritmoMedio: false };
  }
  const anoAgora = anoEst; // o ano dos contadores de nascimentos e mortes começa no ano da estimativa
  for (const [id, fun] of [['nascimentos', nascAno], ['obitos', obitAno]] as const) {
    const d = defs[id];
    const trechos: Trecho[] = [0, 1].map((k) => [Date.UTC(anoAgora + k, 0, 1, 3), Date.UTC(anoAgora + k + 1, 0, 1, 3), Math.round(fun(anoAgora + k)), 0]);
    const ancoras: Record<string, string> = {};
    for (const k of [0, 1]) ancoras[anoAgora + k] = P(d.ancora, { ano: anoAgora + k, anoRc });
    contadores[id] = { id, tipo: 'ano', base: 0, trechos, rotulo: d.rotulo, ancoras, prefixo: '', sufixo: d.sufixo, faixaRel: null, link: d.link, ir: d.ir, ritmoMedio: true };
    // Teste ano a ano: a previsão de cada ano só com o Registro Civil de 2 anos antes (o que existia na época).
    const serieRc = id === 'nascimentos' ? rc.nascimentos.BR : rc.obitos.BR;
    const campo = id === 'nascimentos' ? 'nascimentos' : 'obitos';
    const linhas = rc.anos.map(Number).filter((y: number) => serieRc[y - 2] != null).map((y: number) => {
      const marcou = proj[y][campo] * (serieRc[y - 2] / proj[y - 2][campo]);
      return { mes: String(y), marcou, oficial: serieRc[y], erro: (marcou - serieRc[y]) / serieRc[y] };
    });
    testes[id] = { tipo: 'ano', linhas, fonte: `${demo.fontes.projecao.nome}, ${demo.fontes.projecao.publicacao}; ${demo.fontes[campo].nome}, ${demo.fontes[campo].publicacao}`, prefixo: '', ultimo: String(anoRc) };
  }

  const fontesPop = `${est.fontes[0].nome}, ${est.fontes[0].publicacao}; ${demo.fontes.projecao.nome}, ${demo.fontes.projecao.publicacao}; Registro Civil ${anoRc}`;
  return { contadores, testes, fontesPop, T, anoEst, anoRc };
}

// ---------- "O ano até agora": dengue (semanal) e internações (mensal) ----------
export function dadosAnoAtual() {
  const A = cfg.anoAtual;
  const doe = carregarDados<any>('saude', 'brasil-doencas');
  const sus = carregarDados<any>('saude', 'brasil-sus');
  const den = doe.dengue;
  const atual = Number(den.atual), ult = Number(den.ultimaSemana);
  const antes = den.anos.map(Number).filter((y: number) => y < atual).slice(-A.dengue.anosAntes);
  const dengue = {
    titulo: A.dengue.titulo, unidade: A.dengue.unidade, modo: 'semanal' as const, link: A.dengue.link, ir: A.dengue.ir,
    anoAtual: atual, anos: antes, anteriores: antes.map((y: number) => den.valores.BR[y].slice(0, 52)),
    atual: den.valores.BR[atual].slice(0, ult), apuracao: A.dengue.apuracao,
    periodo: `semana ${ult}`, fonte: `${doe.fontes.sinan.nome}, ${doe.fontes.sinan.publicacao.split(':')[0]} · baixado em ${dataBr(doe.baixadoEm)}`,
  };
  // Internações: meses → anos.
  const porAno: Record<number, number[]> = {};
  sus.meses.forEach((k: string, i: number) => { const a = Number(k.slice(0, 4)); (porAno[a] ??= []).push(sus.valores.BR.porMes[i]); });
  const ultM = sus.meses.at(-1) as string, anoI = Number(ultM.slice(0, 4));
  const antesI = Object.keys(porAno).map(Number).filter((y) => y < anoI && porAno[y].length === 12).slice(-A.internacoes.anosAntes);
  const internacoes = {
    titulo: A.internacoes.titulo, unidade: A.internacoes.unidade, modo: 'mensal' as const, link: A.internacoes.link, ir: A.internacoes.ir,
    anoAtual: anoI, anos: antesI, anteriores: antesI.map((y) => porAno[y]), atual: porAno[anoI], apuracao: Number(sus.mesesPreliminares),
    periodo: MESES[Number(ultM.slice(5)) - 1], fonte: `${sus.fontes.sih.nome}, ${sus.fontes.sih.publicacao.split(',')[0]} · baixado em ${dataBr(sus.baixadoEm)}`,
  };
  // Cartões "em apuração": o trecho final que ainda recebe registros.
  const soma = (a: number[]) => a.reduce((s, x) => s + x, 0);
  const iniApuraI = sus.meses.length - Number(sus.mesesPreliminares);
  const apura = [
    { rotulo: `Dengue nas semanas ${ult - A.dengue.apuracao + 1} a ${ult} de ${atual}`, valor: nfmt(0).format(soma(dengue.atual.slice(-A.dengue.apuracao))) + ' casos prováveis', nota: 'As notificações das últimas semanas ainda estão chegando: o número vai subir.', fonte: dengue.fonte, link: A.dengue.link },
    { rotulo: `Internações no SUS de ${MESES[Number(sus.meses[iniApuraI].slice(5)) - 1]} a ${MESES[Number(ultM.slice(5)) - 1]} de ${anoI}`, valor: compacto(soma(sus.valores.BR.porMes.slice(iniApuraI)), '', 2) + ' internações', nota: 'Os hospitais ainda enviam contas desses meses: o número vai subir.', fonte: internacoes.fonte, link: A.internacoes.link },
  ];
  return { dengue, internacoes, apura };
}

// ---------- Números oficiais do ano até agora (IPCA, empregos, dólar) ----------
export function dadosOficiais() {
  const O = cfg.oficiais;
  const C = carregarDados<any>('agora', 'brasil-contadores').series;
  const din = carregarDados<any>('dinheiro', 'brasil-series').series.find((s: any) => s.id === 'dolar');
  const ip = C.ipcaAno, emp = C.empregos;
  const ultI = ip.meses.at(-1), anoI = ultI.slice(0, 4);
  const ultE = emp.meses.at(-1), anoE = ultE.slice(0, 4);
  const iDez = emp.meses.indexOf(`${Number(anoE) - 1}-12`);
  const criados = emp.valores.at(-1) - emp.valores[iDez];
  const pts = din.pontos, ultD = pts.at(-1);
  const fimAnt = [...pts].reverse().find((p: any) => p.data.slice(0, 4) < ultD.data.slice(0, 4));
  const varD = ((ultD.valor / fimAnt.valor) - 1) * 100;
  const parcial = (k: string) => P(cfg.anoAtual.parcial, { periodo: MESES[Number(k.slice(5)) - 1] });
  return [
    { selo: parcial(ultI), rotulo: P(O.ipca.rotulo, { ano: anoI }), valor: pctTxt(ip.valores.at(-1), 2), extra: '', fonte: `${ip.fontes[0].nome}, IPCA acumulado no ano · até ${mesAno(ultI)}`, link: O.ipca.link },
    { selo: parcial(ultE), rotulo: P(O.empregos.rotulo, { ano: anoE }), valor: (criados < 0 ? '−' : '') + compacto(Math.abs(criados), '', 2), extra: '', fonte: `${emp.fontes[0].nome}, Novo Caged · até ${mesAno(ultE)}`, link: O.empregos.link },
    { selo: P(O.dolar.selo, { data: dataBr(ultD.data) }), rotulo: O.dolar.rotulo, valor: 'R$ ' + nfmt(2).format(ultD.valor), extra: P(O.dolar.desde, { var: (varD > 0 ? '+' : '') + pctTxt(varD), anoAntes: fimAnt.data.slice(0, 4) }), fonte: `${din.fontes[0].nome}, PTAX · ${dataBr(ultD.data)}`, link: O.dolar.link },
  ];
}

// ---------- "Como o contador acerta": barras de erro, tabela e conferência ----------
export function dadosAcerta() {
  const { testes, contadores, fontesPop } = dadosAgora();
  const A = cfg.acerta;
  const ids = ['exportacoes', 'impostos', 'divida', 'nascimentos', 'obitos'];
  const defs = (cfg as any).defs;
  const painel = ids.map((id) => {
    const t = testes[id];
    const linhas = t.linhas as any[];
    const absErr = linhas.map((l) => Math.abs(l.erro));
    const iMax = absErr.indexOf(Math.max(...absErr));
    const casas = t.tipo === 'ano' ? 0 : 1;
    const fmtV = (v: number) => (t.tipo === 'ano' ? nfmt(0).format(Math.round(v)) : compacto(v, t.prefixo, id === 'divida' ? 2 : 1));
    const quando = (k: string) => (t.tipo === 'ano' ? k : mesAno(k));
    const errTxt = (e: number) => (e > 0 ? '+' : '') + pctTxt(e * 100, Math.abs(e) < 0.01 ? 2 : 1);
    return {
      id, nome: defs[id].nomeCurto, tipo: t.tipo,
      sub: t.tipo === 'ano' ? A.erroSubAno : A.erroSub,
      barras: linhas.map((l) => ({ rot: t.tipo === 'ano' ? l.mes : MESC[Number(l.mes.slice(5)) - 1], erro: l.erro, txt: errTxt(l.erro) })),
      comum: mediana(absErr),
      medio: pctTxt((absErr.reduce((s, x) => s + x, 0) / absErr.length) * 100, 1),
      maior: P(A.maior, { quando: quando(linhas[iMax].mes), erro: errTxt(linhas[iMax].erro) }),
      linhas: [...linhas].reverse().map((l) => ({ periodo: quando(l.mes), marcou: fmtV(l.marcou), oficial: fmtV(l.oficial), erro: errTxt(l.erro) })),
      fonte: t.fonte,
      casas,
      conf: (() => {
        const l = linhas.at(-1);
        const [a, m] = t.tipo === 'ano' ? [Number(l.mes), 0] : l.mes.split('-').map(Number);
        const mesNome = t.tipo === 'ano' ? l.mes : MESES[m - 1];
        const proximo = t.tipo === 'ano' ? String(a + 1) : MESES[m % 12];
        const e = l.erro;
        return {
          mes: mesNome, proximo,
          marcou: fmtV(l.marcou), oficial: fmtV(l.oficial),
          erro: `${pctTxt(Math.abs(e) * 100, Math.abs(e) < 0.01 ? 2 : 1)} ${e > 0 ? A.conf.paraMais : A.conf.paraMenos}`,
          wMarcou: l.marcou >= l.oficial ? 100 : (l.marcou / l.oficial) * 100,
          wOficial: l.oficial >= l.marcou ? 100 : (l.oficial / l.marcou) * 100,
          saiu: t.fonte,
        };
      })(),
      faixa: contadores[id]?.faixaRel ?? null,
    };
  });
  return { painel, fontesPop };
}

export const configAgora = cfg;
export { MESES, MESC, dataBr, P as preencherAgora };
