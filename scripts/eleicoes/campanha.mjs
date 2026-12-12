// Tema Política: gastos de campanha das eleições gerais (TSE, prestação de contas dos candidatos).
//  - Cada candidatura (presidente, governador, senador, deputados): despesas contratadas e pagas, receitas por fonte
//    (Fundo Especial de Financiamento de Campanha, Fundo Partidário, outros recursos) e por origem (pessoas físicas,
//    recursos próprios, partido, outros candidatos...), em dinheiro e "estimável" (bens e serviços cedidos).
//  - Votos nominais válidos de cada candidatura em cada turno, para a conta "gasto por voto" (feita no site).
//  - Somas por partido e cargo. Sem CPF/CNPJ e sem nomes de doadores ou fornecedores.
// Gera: dados/politica/brasil-campanha-<ano>.json
// Como rodar (na pasta statworld):  node scripts/eleicoes/campanha.mjs   (baixa ~840 MB; ANO=2026 é o padrão)

import { writeFile } from 'node:fs/promises';
import { baixar, linhas, num, UFS, dataIso } from './comum.mjs';

const ANO = Number(process.env.ANO) || 2026;
const CARGOS = { 1: 'presidente', 3: 'governador', 5: 'senador', 6: 'deputadoFederal', 7: 'deputadoEstadual', 8: 'deputadoDistrital' };
const ARQS = ['BR', ...UFS];
const valor = (s) => Number(String(s ?? '').replace(/\./g, '').replace(',', '.')) || 0;
const r0 = (x) => Math.round(x);

// 1) Votos de cada candidatura
const zVot = await baixar('votacao_candidato_munzona', ANO);
const cand = {};
for (const arq of ARQS) for await (const g of linhas(zVot, `votacao_candidato_munzona_${ANO}_${arq}.csv`)) {
  const cargo = CARGOS[num(g('CD_CARGO'))]; if (!cargo) continue;
  const sq = g('SQ_CANDIDATO');
  const c = (cand[sq] ??= { cargo, uf: g('SG_UF') === 'BR' || cargo === 'presidente' ? null : g('SG_UF'), nome: g('NM_URNA_CANDIDATO'), partido: g('SG_PARTIDO'), situacao: null, votos: {} });
  const t = g('NR_TURNO'); c.votos[t] = (c.votos[t] ?? 0) + num(g('QT_VOTOS_NOMINAIS_VALIDOS'));
  if (!c._t || t >= c._t) { c._t = t; c.situacao = g('DS_SIT_TOT_TURNO'); }
}

// 2) Prestação de contas
const zPc = await baixar('prestacao_de_contas_eleitorais_candidatos', ANO, 'prestacao_contas');
let geradoEm = null;
const novo = (g) => ({ cargo: CARGOS[num(g('CD_CARGO'))], uf: g('SG_UF') === 'BR' ? null : g('SG_UF'), nome: g('NM_CANDIDATO'), partido: g('SG_PARTIDO'), votos: {} });
for (const arq of ARQS) {
  for await (const g of linhas(zPc, `despesas_contratadas_candidatos_${ANO}_${arq}.csv`)) {
    if (!CARGOS[num(g('CD_CARGO'))]) continue; geradoEm ??= g('DT_GERACAO');
    const c = (cand[g('SQ_CANDIDATO')] ??= novo(g)); c.contratadas = (c.contratadas ?? 0) + valor(g('VR_DESPESA_CONTRATADA'));
  }
  for await (const g of linhas(zPc, `despesas_pagas_candidatos_${ANO}_${arq}.csv`)) {
    if (!CARGOS[num(g('CD_CARGO'))]) continue;
    const c = (cand[g('SQ_CANDIDATO')] ??= novo(g)); c.pagas = (c.pagas ?? 0) + valor(g('VR_PAGTO_DESPESA'));
  }
  for await (const g of linhas(zPc, `receitas_candidatos_${ANO}_${arq}.csv`)) {
    if (!CARGOS[num(g('CD_CARGO'))]) continue;
    const c = (cand[g('SQ_CANDIDATO')] ??= novo(g)), v = valor(g('VR_RECEITA'));
    c.receitas = (c.receitas ?? 0) + v;
    const f = (c.porFonte ??= {}); f[g('DS_FONTE_RECEITA')] = (f[g('DS_FONTE_RECEITA')] ?? 0) + v;
    const o = (c.porOrigem ??= {}); o[g('DS_ORIGEM_RECEITA')] = (o[g('DS_ORIGEM_RECEITA')] ?? 0) + v;
    if (/ESTIM/i.test(g('DS_NATUREZA_RECEITA'))) c.estimavel = (c.estimavel ?? 0) + v;
  }
}

// 3) Monta e soma
const arred = (o) => (o ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, r0(v)]).sort((a, b) => b[1] - a[1])) : undefined);
const lista = {}, porPartido = {};
for (const [sq, c] of Object.entries(cand)) {
  const tem = c.contratadas || c.pagas || c.receitas || Object.values(c.votos).some((v) => v > 0);
  if (!tem || !c.cargo) continue;
  lista[sq] = { cargo: c.cargo, uf: c.uf, nome: c.nome, partido: c.partido, situacao: c.situacao, votos: c.votos,
    despesasContratadas: c.contratadas != null ? r0(c.contratadas) : null, despesasPagas: c.pagas != null ? r0(c.pagas) : null,
    receitas: c.receitas != null ? r0(c.receitas) : null, estimavel: c.estimavel ? r0(c.estimavel) : undefined,
    porFonte: arred(c.porFonte), porOrigem: arred(c.porOrigem) };
  const p = ((porPartido[c.cargo] ??= {})[c.partido] ??= { candidaturas: 0, despesasContratadas: 0, receitas: 0, porFonte: {} });
  p.candidaturas++; p.despesasContratadas += c.contratadas ?? 0; p.receitas += c.receitas ?? 0;
  for (const [k, v] of Object.entries(c.porFonte ?? {})) p.porFonte[k] = (p.porFonte[k] ?? 0) + v;
}
for (const cargo of Object.values(porPartido)) for (const p of Object.values(cargo)) { p.despesasContratadas = r0(p.despesasContratadas); p.receitas = r0(p.receitas); p.porFonte = arred(p.porFonte); }
const tot = (cargo) => Object.values(porPartido[cargo] ?? {}).reduce((a, p) => [a[0] + p.despesasContratadas, a[1] + p.receitas], [0, 0]);
for (const cargo of Object.values(CARGOS)) { const [d, r] = tot(cargo); console.log(`${cargo}: despesas contratadas R$ ${(d / 1e6).toFixed(1)} mi, receitas R$ ${(r / 1e6).toFixed(1)} mi`); }
const pres = Object.values(lista).filter((c) => c.cargo === 'presidente').sort((a, b) => (b.votos[1] ?? 0) - (a.votos[1] ?? 0)).slice(0, 4);
console.log('Presidente:', pres.map((c) => `${c.nome}: R$ ${(c.despesasContratadas / 1e6).toFixed(1)} mi, ${c.votos[1]} votos no 1º turno`));
console.log(`Candidaturas no arquivo: ${Object.keys(lista).length}; sem prestação de contas: ${Object.values(lista).filter((c) => c.despesasContratadas == null && c.receitas == null).length}`);

await writeFile(`dados/politica/brasil-campanha-${ANO}.json`, JSON.stringify({
  _explicacao: `Gastos de campanha ${ANO} (TSE, prestação de contas dos candidatos, valores declarados pelas próprias campanhas). Chave = número sequencial do candidato no TSE (SQ_CANDIDATO), o mesmo de brasil-eleicoes-${ANO}.json. votos = votos nominais válidos por turno. despesasContratadas e despesasPagas em R$; receitas por fonte (FEFC = Fundo Especial de Financiamento de Campanha) e por origem; estimavel = parte das receitas em bens e serviços cedidos. null = a candidatura não declarou nada. Sem CPF/CNPJ nem nomes de doadores e fornecedores.`,
  ano: ANO, fonte: { nome: 'Tribunal Superior Eleitoral (TSE), Portal de Dados Abertos', arquivos: [`https://cdn.tse.jus.br/estatistica/sead/odsele/prestacao_contas/prestacao_de_contas_eleitorais_candidatos_${ANO}.zip`, `https://cdn.tse.jus.br/estatistica/sead/odsele/votacao_candidato_munzona/votacao_candidato_munzona_${ANO}.zip`], geradoPeloTseEm: dataIso(geradoEm), baixadoEm: new Date().toISOString().slice(0, 10) },
  porPartido, candidaturas: lista,
}));
console.log(`Gravado: dados/politica/brasil-campanha-${ANO}.json`);
