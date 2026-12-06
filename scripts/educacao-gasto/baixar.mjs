// Tema Educação: gasto público em educação (Tesouro Nacional, Siconfi, Declaração de Contas Anuais, Anexo I-E "Despesa por função").
// Função 12 (Educação), despesas liquidadas, de cada governo estadual e de cada prefeitura do Brasil.
// O gasto POR ALUNO é calculado no site (src/lib/educacao-design.ts), dividindo pelas matrículas da rede pública do Censo Escolar.
// Gera: dados/educacao/brasil-gasto.json e dados/educacao/brasil-<uf>-gasto.json
// Como rodar (na pasta statworld):  node scripts/educacao-gasto/baixar.mjs   (demora uns 10 minutos: uma consulta por prefeitura)

import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const UF = (process.env.UF ?? 'SP').toUpperCase(), uf2 = UF.toLowerCase();
const API = 'https://apidatalake.tesouro.gov.br/ords/siconfi/tt/dca';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function json(url) {
  for (let t = 1; ; t++) {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(60000) }); if (r.ok) return await r.json(); if (r.status !== 429 && r.status < 500) throw new Error(`HTTP ${r.status}`); }
    catch (e) { if (t >= 10) throw new Error(`O Siconfi não respondeu: ${url} (${e.message})`); }
    await espera(Math.min(30000, 2000 * t * t));
  }
}
// Educação (função 12), liquidada, de um governo. null = não entregou a declaração do ano.
// Guarda cada resposta numa pasta temporária: se a internet cair no meio, rodar de novo continua de onde parou.
const CACHE = join(tmpdir(), 'statworld-siconfi-educacao');
await mkdir(CACHE, { recursive: true });
async function educacao(ano, ente) {
  const arq = join(CACHE, `${ano}-${ente}.json`);
  try { return JSON.parse(await readFile(arq, 'utf8')).v; } catch { /* ainda não baixado */ }
  const j = await json(`${API}?an_exercicio=${ano}&no_anexo=${encodeURIComponent('DCA-Anexo I-E')}&id_ente=${ente}`);
  const it = (j.items ?? []).find((x) => /^12 - Educa/.test(x.conta) && x.coluna === 'Despesas Liquidadas');
  const v = (j.items ?? []).length ? (it ? it.valor : 0) : null;
  await writeFile(arq, JSON.stringify({ v }));
  return v;
}

const estados = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const municipios = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios')).json();
const ufDoMun = (m) => estados.find((e) => e.id === Math.floor(m.id / 100000)).sigla;

// Ano: o mais recente em que pelo menos 20 governos estaduais já entregaram.
let ANO = new Date().getFullYear() - 1;
for (; ; ANO--) {
  const n = (await Promise.all(estados.map((e) => educacao(ANO, e.id)))).filter((v) => v != null).length;
  console.log(`${ANO}: ${n} estados entregaram`);
  if (n >= 20) break;
}
const gEst = Object.fromEntries(await Promise.all(estados.map(async (e) => [e.sigla, await educacao(ANO, e.id)])));
// Prefeituras, 4 consultas por vez.
const gMun = {};
let feitos = 0;
const fila = [...municipios];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (fila.length) {
    const m = fila.shift();
    gMun[String(m.id)] = await educacao(ANO, m.id);
    if (++feitos % 500 === 0) console.log(`  ${feitos} de ${municipios.length} prefeituras`);
  }
}));

const r0 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v));
const valores = {};
for (const e of estados) {
  const ms = municipios.filter((m) => ufDoMun(m) === e.sigla);
  const entregues = ms.filter((m) => gMun[String(m.id)] != null);
  valores[e.sigla] = { codigo: String(e.id),
    governoEstado: r0(gEst[e.sigla]),
    // Soma só das prefeituras que entregaram; a lista dos códigos que entregaram fica no arquivo para a conta por aluno.
    prefeituras: r0(entregues.reduce((s, m) => s + gMun[String(m.id)], 0)),
    prefeiturasEntregaram: entregues.length, prefeiturasTotal: ms.length,
    // Distrito Federal: não tem prefeitura; o governo do DF faz o papel dos dois.
    semPrefeituras: e.sigla === 'DF' && !entregues.length,
  };
}
const est = estados.find((e) => e.sigla === UF);
const todasPref = Object.fromEntries(municipios.map((m) => [String(m.id), r0(gMun[String(m.id)])]));

const fontes = {
  siconfi: { nome: 'Tesouro Nacional', publicacao: `Siconfi, Declaração de Contas Anuais ${ANO}, Anexo I-E (despesa por função), função 12 Educação, despesas liquidadas`, url: 'https://siconfi.tesouro.gov.br/siconfi/pages/public/consulta_finbra/finbra_list.jsf' },
};
const comum = {
  periodo: String(ANO), frequencia: 'anual', baixadoEm: new Date().toISOString().slice(0, 10), fontes,
  calculo: `Despesas liquidadas na função Educação em ${ANO}, declaradas por cada governo ao Tesouro (Siconfi), divididas pelas matrículas da rede pública do Censo Escolar do mesmo ano. Prefeitura: gasto da prefeitura ÷ matrículas da rede municipal. Estado: governo do estado + prefeituras ÷ matrículas das redes estadual e municipal (quando alguma prefeitura não entregou a declaração, as matrículas dela ficam de fora da conta). Inclui o FUNDEB e os repasses da União, merenda, transporte e pessoal; também o que o governo gasta com ensino superior estadual, quando há.`,
};
const dir = new URL('../../dados/educacao/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('brasil-gasto.json', dir), JSON.stringify({ _explicacao: 'Educação: gasto público de estados e prefeituras na função Educação (R$), por estado. Gerado por scripts/educacao-gasto/baixar.mjs. Não edite à mão. prefeiturasPorCodigo: null = a prefeitura não entregou a declaração.', ...comum, valores, prefeiturasPorCodigo: todasPref }));
await writeFile(new URL(`brasil-${uf2}-gasto.json`, dir), JSON.stringify({ _explicacao: `Educação: gasto da prefeitura na função Educação (R$), municípios de ${UF}. Gerado por scripts/educacao-gasto/baixar.mjs. Não edite à mão. null = a prefeitura não entregou a declaração.`, ...comum,
  valores: Object.fromEntries(Object.entries(todasPref).filter(([c]) => c.startsWith(String(est.id))).map(([c, v]) => [c, { prefeitura: v }])) }));
const brEst = Object.values(valores).reduce((s, x) => s + (x.governoEstado ?? 0), 0), brMun = Object.values(valores).reduce((s, x) => s + x.prefeituras, 0);
console.log(`Pronto (${ANO}). Estados: R$ ${(brEst / 1e9).toFixed(1)} bi; prefeituras: R$ ${(brMun / 1e9).toFixed(1)} bi (${Object.values(valores).reduce((s, x) => s + x.prefeiturasEntregaram, 0)} de ${municipios.length} entregaram).`);
