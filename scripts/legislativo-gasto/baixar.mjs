// Tema Política: quanto custa o Legislativo (Tesouro Nacional, Siconfi, Declaração de Contas Anuais, Anexo I-E "Despesa por função").
// Função 01 (Legislativa), despesas liquidadas, de cada governo estadual (Assembleia Legislativa + Tribunal de Contas do estado,
// e dos municípios onde houver) e de cada município (Câmara de Vereadores; em São Paulo e no Rio de Janeiro, também o
// Tribunal de Contas do Município). O "por habitante" é calculado no site com a população do IBGE.
// Gera: dados/politica/brasil-legislativo-gasto.json
// Como rodar (na pasta statworld):  node scripts/legislativo-gasto/baixar.mjs   (demora uns 15 minutos: uma consulta por município)

import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const API = 'https://apidatalake.tesouro.gov.br/ords/siconfi/tt/dca';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function json(url) {
  for (let t = 1; ; t++) {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(60000) }); if (r.ok) return await r.json(); if (r.status !== 429 && r.status < 500) throw new Error(`HTTP ${r.status}`); }
    catch (e) { if (t >= 10) throw new Error(`O Siconfi não respondeu: ${url} (${e.message})`); }
    await espera(Math.min(30000, 2000 * t * t));
  }
}
// Legislativa (função 01), liquidada, de um governo, com as subfunções Ação Legislativa (031) e Controle Externo (032).
// null = não entregou a declaração do ano.
// Guarda cada resposta numa pasta temporária: se a internet cair no meio, rodar de novo continua de onde parou.
const CACHE = join(tmpdir(), 'statworld-siconfi-legislativo');
await mkdir(CACHE, { recursive: true });
async function legislativo(ano, ente) {
  const arq = join(CACHE, `${ano}-${ente}.json`);
  try { return JSON.parse(await readFile(arq, 'utf8')).v; } catch { /* ainda não baixado */ }
  const j = await json(`${API}?an_exercicio=${ano}&no_anexo=${encodeURIComponent('DCA-Anexo I-E')}&id_ente=${ente}`);
  const liq = (re) => (j.items ?? []).find((x) => re.test(x.conta) && x.coluna === 'Despesas Liquidadas')?.valor ?? 0;
  const v = (j.items ?? []).length ? { total: liq(/^01 - Legislativa/), acaoLegislativa: liq(/^01\.031 /), controleExterno: liq(/^01\.032 /) } : null;
  await writeFile(arq, JSON.stringify({ v }));
  return v;
}

const estados = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const municipios = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios')).json();
const ufDoMun = (m) => estados.find((e) => e.id === Math.floor(m.id / 100000)).sigla;

// Ano: o mais recente em que pelo menos 20 governos estaduais já entregaram.
let ANO = new Date().getFullYear() - 1;
for (; ; ANO--) {
  const n = (await Promise.all(estados.map((e) => legislativo(ANO, e.id)))).filter((v) => v != null).length;
  console.log(`${ANO}: ${n} estados entregaram`);
  if (n >= 20) break;
}
const gEst = Object.fromEntries(await Promise.all(estados.map(async (e) => [e.sigla, await legislativo(ANO, e.id)])));
// Prefeituras, 4 consultas por vez.
const gMun = {};
let feitos = 0;
const fila = [...municipios];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (fila.length) {
    const m = fila.shift();
    gMun[String(m.id)] = await legislativo(ANO, m.id);
    if (++feitos % 500 === 0) console.log(`  ${feitos} de ${municipios.length} prefeituras`);
  }
}));

const r0 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v));
const arred = (o) => (o == null ? null : { total: r0(o.total), acaoLegislativa: r0(o.acaoLegislativa), controleExterno: r0(o.controleExterno) });
const estadosV = Object.fromEntries(estados.map((e) => {
  const ms = municipios.filter((m) => ufDoMun(m) === e.sigla), entregues = ms.filter((m) => gMun[String(m.id)] != null);
  return [e.sigla, { codigo: String(e.id), governoEstado: arred(gEst[e.sigla]),
    camaras: r0(entregues.reduce((s, m) => s + gMun[String(m.id)].total, 0)), municipiosEntregaram: entregues.length, municipiosTotal: ms.length }];
}));
const municipiosV = Object.fromEntries(municipios.map((m) => [String(m.id), r0(gMun[String(m.id)]?.total)]));
await mkdir(new URL('../../dados/politica/', import.meta.url), { recursive: true });
await writeFile(new URL('../../dados/politica/brasil-legislativo-gasto.json', import.meta.url), JSON.stringify({
  _explicacao: 'Quanto custa o Legislativo: despesas liquidadas na função 01 (Legislativa), em R$. governoEstado = Assembleia Legislativa + Tribunal de Contas do estado (e dos municípios, onde houver), com as subfunções 031 (Ação Legislativa) e 032 (Controle Externo) separadas; o resto da função (pessoal, previdência etc.) fica só no total. municipios = Câmara de Vereadores (em São Paulo e no Rio de Janeiro, também o Tribunal de Contas do Município). null = não entregou a declaração. Gerado por scripts/legislativo-gasto/baixar.mjs; não edite à mão.',
  periodo: String(ANO), frequencia: 'anual', baixadoEm: new Date().toISOString().slice(0, 10),
  fonte: { nome: 'Tesouro Nacional', publicacao: `Siconfi, Declaração de Contas Anuais ${ANO}, Anexo I-E (despesa por função), função 01 Legislativa, despesas liquidadas`, url: 'https://siconfi.tesouro.gov.br/siconfi/pages/public/consulta_finbra/finbra_list.jsf' },
  estados: estadosV, municipios: municipiosV,
}));
const brEst = Object.values(estadosV).reduce((s, x) => s + (x.governoEstado?.total ?? 0), 0), brMun = Object.values(estadosV).reduce((s, x) => s + x.camaras, 0);
console.log(`Pronto (${ANO}). Estados: R$ ${(brEst / 1e9).toFixed(1)} bi; municípios: R$ ${(brMun / 1e9).toFixed(1)} bi (${Object.values(estadosV).reduce((s, x) => s + x.municipiosEntregaram, 0)} de ${municipios.length} entregaram). SP: ${JSON.stringify(estadosV.SP.governoEstado)}; Campinas: ${municipiosV['3509502']}`);
