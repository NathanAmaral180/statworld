// Tema Educação: indicadores do INEP por município, estado e Brasil (planilhas oficiais, sem recalcular).
//  - Taxas de rendimento: aprovação, reprovação e abandono por etapa e, a aprovação, por série (1º ano à 3ª série).
//  - IDEB (anos iniciais, anos finais e ensino médio), de 2005 a hoje, por rede, com as metas (projeções, até 2021)
//    e as notas do SAEB em português e matemática.
//  - Adequação da formação docente (grupos 1 a 5) e média de alunos por turma, por etapa.
// Gera: dados/educacao/brasil-indicadores.json e dados/educacao/brasil-<uf>-indicadores.json
// Como rodar (na pasta statworld):  node scripts/educacao-indicadores/baixar.mjs   (baixa ~170 MB; uns 5 minutos)
// Anos: ANO (indicadores do Censo, padrão o mais recente) e ANO_IDEB (padrão o mais recente).

import { writeFile, readFile, mkdir, readdir, stat } from 'node:fs/promises';
import { chmodSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const XLSX = createRequire(import.meta.url)('xlsx');

const UF = (process.env.UF ?? 'SP').toUpperCase(), uf2 = UF.toLowerCase();
const sete = createRequire(import.meta.url)('7zip-bin');
if (process.platform !== 'win32') chmodSync(sete.path7za, 0o755);
const PASTA = join(tmpdir(), 'statworld-inep-indicadores');
await mkdir(PASTA, { recursive: true });
const NUL = process.platform === 'win32' ? 'NUL' : '/dev/null';
const existe = (url) => { try { const c = execFileSync('curl', ['-sk', '-r', '0-0', '-o', NUL, '-w', '%{http_code}', '-m', '90', url], { encoding: 'utf8' }); return c === '206' || c === '200'; } catch { return false; } };
// Baixa (uma vez) e abre o .zip; devolve o caminho da planilha .xlsx de dentro.
async function planilha(url) {
  const nome = url.split('/').pop(), zip = join(PASTA, nome), dir = join(PASTA, nome.replace(/\.zip$/, ''));
  if (!existsSync(zip) || (await stat(zip)).size < 1000) { console.log(`Baixando ${url}`); execFileSync('curl', ['-sk', '--retry', '3', '-m', '1200', '-o', zip, url]); }
  if (!existsSync(dir)) execFileSync(sete.path7za, ['x', '-y', `-o${dir}`, zip], { stdio: 'ignore' });
  const achar = async (d) => { for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) { const r = await achar(p); if (r) return r; } else if (/\.xlsx$/i.test(e.name)) return p; } return null; };
  const x = await achar(dir); if (!x) throw new Error(`Sem planilha .xlsx em ${url}`); return x;
}
// Folhas da planilha como linhas com nomes de coluna (a linha de cabeçalho é a que tem os códigos do INEP).
function tabelas(arq) {
  const wb = XLSX.readFile(arq);
  return wb.SheetNames.map((n) => { const r = XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, defval: '' });
    const h = r.findIndex((l) => l.some((c) => /^(NU_ANO_CENSO|VL_OBSERVADO_\d{4}|VL_APROVACAO_\d{4})/.test(String(c))));
    return { nome: n, cab: r[h] ?? [], linhas: r.slice(h + 1) }; });
}
// Número da planilha: "-", "--", "ND", "*" = sem dado; "231,42" = 231.42.
const num = (v) => { if (typeof v === 'number') return Number.isFinite(v) ? v : null; const s = String(v).trim().replace(',', '.'); if (!/^-?\d+(\.\d+)?$/.test(s)) return null; return Number(s); };
const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10), r2 = (v) => (v == null ? null : Math.round(v * 100) / 100);

const estados = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
// As planilhas do IDEB abreviam alguns nomes ("R. G. do Norte", "M. G. do Sul").
const siglaDe = (nome) => { const n = semAcento(String(nome)).replace(/^r\. g\. /, 'rio grande ').replace(/^m\. g\. /, 'mato grosso '); if (n === 'brasil') return 'BR'; return estados.find((e) => semAcento(e.nome) === n)?.sigla ?? null; };
const est = estados.find((e) => e.sigla === UF);
const doUF = (cod) => String(cod).startsWith(String(est.id));

// ---------- ano mais recente de cada fonte ----------
const IND = 'https://download.inep.gov.br/informacoes_estatisticas/indicadores_educacionais';
let ANO = Number(process.env.ANO) || new Date().getFullYear();
while (ANO > 2020 && !existe(`${IND}/${ANO}/tx_rend_municipios_${ANO}.zip`)) ANO--;
let ANO_IDEB = Number(process.env.ANO_IDEB) || new Date().getFullYear(); if (ANO_IDEB % 2 === 0) ANO_IDEB--;
while (ANO_IDEB > 2020 && !existe(`https://download.inep.gov.br/ideb/resultados/divulgacao_brasil_ideb_${ANO_IDEB}.zip`)) ANO_IDEB -= 2;
console.log(`Indicadores do Censo Escolar: ${ANO}; IDEB: ${ANO_IDEB}`);

const BR = {}, MUN = {};
const lugar = (k) => (k === 'BR' || k.length === 2 ? (BR[k] ??= {}) : (MUN[k] ??= {}));

// ---------- 1) taxas de rendimento ----------
const ETP = { ef1: 'FUN_AI', ef2: 'FUN_AF', em: 'MED' };
const SER = ['FUN_01', 'FUN_02', 'FUN_03', 'FUN_04', 'FUN_05', 'FUN_06', 'FUN_07', 'FUN_08', 'FUN_09', 'MED_01', 'MED_02', 'MED_03'];
const DEP = { Total: 'total', 'Pública': 'publica', Privada: 'privada', Estadual: 'estadual', Municipal: 'municipal' };
function rendimento(t, chave) {
  const c = Object.fromEntries(t.cab.map((n, i) => [String(n), i]));
  for (const l of t.linhas) {
    if (l[c.NO_CATEGORIA] !== 'Total') continue; const dep = DEP[l[c.NO_DEPENDENCIA]]; if (!dep) continue;
    const k = chave(l, c); if (!k) continue;
    const x = (lugar(k).rend ??= {});
    x[dep] = Object.fromEntries(Object.entries(ETP).map(([e, col]) => [e, [num(l[c[`1_CAT_${col}`]]), num(l[c[`2_CAT_${col}`]]), num(l[c[`3_CAT_${col}`]])]]));
    if (dep === 'total') { x.aprovSerie = SER.map((s) => num(l[c[`1_CAT_${s}`]])); x.reprovSerie = SER.map((s) => num(l[c[`2_CAT_${s}`]])); x.abandSerie = SER.map((s) => num(l[c[`3_CAT_${s}`]])); }
  }
}
const chaveMun = (l, c) => { const m = String(l[c.CO_MUNICIPIO]); return doUF(m) ? m : null; };
const chaveUF = (l, c) => siglaDe(l[c.UNIDGEO]);
for (const t of tabelas(await planilha(`${IND}/${ANO}/tx_rend_municipios_${ANO}.zip`))) rendimento(t, chaveMun);
for (const t of tabelas(await planilha(`${IND}/${ANO}/tx_rend_brasil_regioes_ufs_${ANO}.zip`))) rendimento(t, chaveUF);
console.log(`Rendimento: Brasil, aprovação no ensino médio ${BR.BR?.rend?.total?.em?.[0]}%`);

// ---------- 2) adequação da formação docente e alunos por turma ----------
const AFD_E = { inf: 'ED_INF', ef1: 'FUN_AI', ef2: 'FUN_AF', em: 'MED' };
function formacao(t, chave) {
  const c = Object.fromEntries(t.cab.map((n, i) => [String(n), i]));
  for (const l of t.linhas) { if (l[c.NO_CATEGORIA] !== 'Total') continue; const dep = DEP[l[c.NO_DEPENDENCIA]]; if (dep !== 'total' && dep !== 'publica' && dep !== 'privada') continue; const k = chave(l, c); if (!k) continue;
    (lugar(k).formacao ??= {})[dep] = Object.fromEntries(Object.entries(AFD_E).map(([e, col]) => [e, [1, 2, 3, 4, 5].map((g) => num(l[c[`${col}_CAT_${g}`]]))])); }
}
const ATU_E = { creche: 'CRE', pre: 'PRE', ef1: 'FUN_AI', ef2: 'FUN_AF', em: 'MED' };
function turma(t, chave) {
  const c = Object.fromEntries(t.cab.map((n, i) => [String(n), i]));
  for (const l of t.linhas) { if (l[c.NO_CATEGORIA] !== 'Total') continue; const dep = DEP[l[c.NO_DEPENDENCIA]]; if (dep !== 'total' && dep !== 'publica' && dep !== 'privada') continue; const k = chave(l, c); if (!k) continue;
    (lugar(k).turma ??= {})[dep] = Object.fromEntries(Object.entries(ATU_E).map(([e, col]) => [e, num(l[c[`${col}_CAT_0`]])])); }
}
// O INEP escreve os nomes destes arquivos de jeitos diferentes a cada ano: tenta as formas conhecidas.
const primeiro = (urls) => urls.find(existe) ?? null;
const afdM = primeiro([`${IND}/${ANO}/AFD_${ANO}_MUNICIPIOS.zip`]), afdU = primeiro([`${IND}/${ANO}/AFD_${ANO}_BRASIL_REGIOES_UF.zip`, `${IND}/${ANO}/AFD_${ANO}_BRASIL_REGIOES_UFS.zip`]);
const atuM = primeiro([`${IND}/${ANO}/ATU_${ANO}_MUNICIPIOS.zip`]), atuU = primeiro([`${IND}/${ANO}/ATU_${ANO}_BRASIL_REGIOES_UFS.zip`, `${IND}/${ANO}/ATU_${ANO}_BRASIL_REGIOES_UF.zip`]);
if (!afdM || !afdU || !atuM || !atuU) throw new Error('Não achei os arquivos de formação docente ou de alunos por turma no INEP (o nome pode ter mudado).');
for (const t of tabelas(await planilha(afdM))) formacao(t, chaveMun);
for (const t of tabelas(await planilha(afdU))) formacao(t, chaveUF);
for (const t of tabelas(await planilha(atuM))) turma(t, chaveMun);
for (const t of tabelas(await planilha(atuU))) turma(t, chaveUF);
console.log(`Formação e turmas: Brasil, ${BR.BR?.turma?.total?.em} alunos por turma no ensino médio`);

// ---------- 3) IDEB ----------
const IDEB = 'https://download.inep.gov.br/ideb/resultados';
const REDE = { Total: 'total', 'Pública': 'publica', Privada: 'privada', 'Privada (1)': 'privada', Estadual: 'estadual', Municipal: 'municipal' };
// IDEB por ano: { "2005": 3.8, ... } (nem toda planilha traz todos os anos: a do Brasil de 2025 não tem os anos finais
// de 2023). O ano que falta na edição mais nova é completado com a edição anterior do próprio INEP (completar = true).
function ideb(t, etapa, chave, completar = false) {
  const c = t.cab.map(String), ix = Object.fromEntries(c.map((n, i) => [n, i]));
  const anos = c.map((n) => n.match(/^VL_OBSERVADO_(\d{4})$/)?.[1]).filter(Boolean).map(Number);
  const metas = c.map((n) => n.match(/^VL_PROJECAO_(\d{4})$/)?.[1]).filter(Boolean).map(Number);
  const ul = c.map((n) => n.match(/^VL_NOTA_MEDIA_(\d{4})$/)?.[1]).filter(Boolean).map(Number).sort().at(-1);
  // A planilha de estados do IDEB 2025 (anos iniciais) chama a última coluna de rendimento de 2023 em vez de 2025 (erro de digitação
  // do INEP): se a coluna do ano não existe e há uma coluna de rendimento por ano, a última é a do ano mais recente.
  const colsRend = c.map((n, i) => [n, i]).filter(([n]) => n.startsWith('VL_INDICADOR_REND_'));
  const iRend = ix[`VL_INDICADOR_REND_${ul}`] ?? (colsRend.length === anos.length ? colsRend.at(-1)[1] : undefined);
  let nomeAtual = '';
  for (const l of t.linhas) {
    if (l[0]) nomeAtual = l[0];
    // "Total (4)", "Pública (4)", "Privada (1)": o número entre parênteses é nota de rodapé.
    const rede = REDE[String(l[ix.REDE ?? ix.rede ?? 1] ?? '').replace(/\s*\(\d+\)\s*$/, '').trim()]; if (!rede) continue;
    const k = chave(l, ix, nomeAtual); if (!k) continue;
    const ob = Object.fromEntries(anos.map((a) => [a, r1(num(l[ix[`VL_OBSERVADO_${a}`]]))]));
    const me = Object.fromEntries(metas.map((a) => [a, r1(num(l[ix[`VL_PROJECAO_${a}`]]))]));
    const alvo = ((lugar(k).ideb ??= {})[etapa] ??= {});
    if (completar) { const x = alvo[rede]; if (!x) continue; for (const [a, v] of Object.entries(ob)) if (!(a in x.obs)) x.obs[a] = v; for (const [a, v] of Object.entries(me)) if (!(a in x.meta)) x.meta[a] = v; continue; }
    alvo[rede] = { obs: ob, meta: me, ano: ul,
      mat: r1(num(l[ix[`VL_NOTA_MATEMATICA_${ul}`]])), port: r1(num(l[ix[`VL_NOTA_PORTUGUES_${ul}`]])), rend: iRend == null ? null : r2(num(l[iRend])) };
  }
}
const ETAPAS_IDEB = { ef1: ['anos_iniciais', /Anos Iniciais|\(AI\)/], ef2: ['anos_finais', /Anos Finais|\(AF\)/], em: ['ensino_medio', /\(EM\)|M[ÉE]DIO/i] };
const chM = (l, ix) => { const m = String(l[ix.CO_MUNICIPIO]); return doUF(m) ? m : null; };
const chU = (l, ix, nome) => { const s = siglaDe(nome); return s && s !== 'BR' ? s : null; };
for (const [ed, completar] of [[ANO_IDEB, false], [ANO_IDEB - 2, true]]) {
  const tBR = tabelas(await planilha(`${IDEB}/divulgacao_brasil_ideb_${ed}.zip`)), tUF = tabelas(await planilha(`${IDEB}/divulgacao_regioes_ufs_ideb_${ed}.zip`));
  for (const [e, [arq, re]] of Object.entries(ETAPAS_IDEB)) {
    ideb(tabelas(await planilha(`${IDEB}/divulgacao_${arq}_municipios_${ed}.zip`))[0], e, chM, completar);
    ideb(tBR.find((t) => re.test(t.nome)), e, () => 'BR', completar);
    ideb(tUF.find((t) => re.test(t.nome)), e, chU, completar);
  }
}
// Anos de cada etapa: os que aparecem em algum lugar (o ensino médio por município só existe desde 2017).
const anosDe = (V, e) => [...new Set(Object.values(V).flatMap((x) => Object.values(x?.ideb?.[e] ?? {}).flatMap((r) => Object.keys(r.obs))))].map(Number).sort((a, b) => a - b);
console.log(`IDEB ${ANO_IDEB}: Brasil anos iniciais (rede pública) ${BR.BR?.ideb?.ef1?.publica?.obs?.[ANO_IDEB]}, ensino médio ${BR.BR?.ideb?.em?.publica?.obs?.[ANO_IDEB]}`);

// ---------- saída ----------
const pMun = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-municipios.json', import.meta.url), 'utf8')).indicadores.estimativa;
const cod7 = Object.keys(pMun.valores).filter((c) => doUF(c));
const fontes = {
  rendimento: { nome: 'INEP', publicacao: `Indicadores Educacionais ${ANO}: taxas de rendimento escolar`, url: 'https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/indicadores-educacionais/taxas-de-rendimento-escolar' },
  formacao: { nome: 'INEP', publicacao: `Indicadores Educacionais ${ANO}: adequação da formação docente`, url: 'https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/indicadores-educacionais/adequacao-da-formacao-docente' },
  turma: { nome: 'INEP', publicacao: `Indicadores Educacionais ${ANO}: média de alunos por turma`, url: 'https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/indicadores-educacionais/media-de-alunos-por-turma' },
  ideb: { nome: 'INEP', publicacao: `IDEB ${ANO_IDEB} (resultados e metas) e SAEB`, url: 'https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/ideb/resultados' },
};
const comum = {
  periodo: String(ANO), periodoIdeb: String(ANO_IDEB), frequencia: 'anual', baixadoEm: new Date().toISOString().slice(0, 10), fontes,
  legenda: {
    rend: 'rend[rede][etapa] = [aprovação, reprovação, abandono] em %; aprovSerie, reprovSerie, abandSerie = aprovação, reprovação e abandono do 1º ano do fundamental à 3ª série do médio (rede total).',
    formacao: 'formacao[rede][etapa] = % dos docentes nos grupos 1 a 5 do INEP: 1 = licenciatura (ou bacharelado com complementação pedagógica) na mesma área da disciplina; 2 = bacharelado na mesma área, sem licenciatura; 3 = licenciatura em outra área; 4 = outra formação superior; 5 = sem curso superior.',
    turma: 'turma[rede][etapa] = média de alunos por turma.',
    ideb: 'ideb[etapa][rede] = { obs: IDEB observado por ano, meta: projeção por ano (até 2021), mat e port: notas do SAEB no último ano, rend: indicador de rendimento }. null = o INEP não divulgou (poucos alunos ou escolas fora da prova).',
  },
};
const dir = new URL('../../dados/educacao/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('brasil-indicadores.json', dir), JSON.stringify({ _explicacao: 'Educação: indicadores do INEP, Brasil (BR) e estados. Gerado por scripts/educacao-indicadores/baixar.mjs. Não edite à mão.', ...comum,
  anosIdeb: Object.fromEntries(Object.keys(ETAPAS_IDEB).map((e) => [e, anosDe(BR, e)])),
  valores: Object.fromEntries(['BR', ...estados.map((e) => e.sigla)].map((k) => [k, BR[k] ?? null])) }));
await writeFile(new URL(`brasil-${uf2}-indicadores.json`, dir), JSON.stringify({ _explicacao: `Educação: indicadores do INEP, municípios de ${UF}. Gerado por scripts/educacao-indicadores/baixar.mjs. Não edite à mão.`, ...comum,
  anosIdeb: Object.fromEntries(Object.keys(ETAPAS_IDEB).map((e) => [e, anosDe(MUN, e)])),
  valores: Object.fromEntries(cod7.map((c) => [c, MUN[c] ?? null])) }));
console.log(`Pronto. ${UF}: ${cod7.filter((c) => MUN[c]?.rend).length} municípios com rendimento, ${cod7.filter((c) => MUN[c]?.ideb?.ef1?.publica?.obs?.[ANO_IDEB] != null).length} com IDEB dos anos iniciais em ${ANO_IDEB}.`);
