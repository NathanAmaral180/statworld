// Tema Saúde: gasto público em saúde (Tesouro Nacional, Siconfi, Declaração de Contas Anuais, Anexo I-E "Despesa por função").
// Função 10 (Saúde), despesas liquidadas, de cada governo estadual e de cada prefeitura do Brasil.
//  - Estado (nível Brasil): governo do estado + todas as prefeituras do estado, por habitante. Inclui o dinheiro que a União
//    repassa pelo SUS (ele entra no orçamento de estados e prefeituras); não inclui o que o Ministério da Saúde gasta direto.
//  - Município: só a prefeitura, por habitante.
// Gera: dados/saude/brasil-gasto.json e dados/saude/brasil-<uf>-gasto.json
// Como rodar (na pasta statworld):  node scripts/saude-gasto/baixar.mjs   (demora uns 10 minutos: uma consulta por prefeitura)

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
// Saúde (função 10), liquidada, de um governo. null = não entregou a declaração do ano.
// Guarda cada resposta numa pasta temporária: se a internet cair no meio, rodar de novo continua de onde parou.
const CACHE = join(tmpdir(), 'statworld-siconfi');
await mkdir(CACHE, { recursive: true });
async function saude(ano, ente) {
  const arq = join(CACHE, `${ano}-${ente}.json`);
  try { return JSON.parse(await readFile(arq, 'utf8')).v; } catch { /* ainda não baixado */ }
  const v = await saude0(ano, ente);
  await writeFile(arq, JSON.stringify({ v }));
  return v;
}
async function saude0(ano, ente) {
  const j = await json(`${API}?an_exercicio=${ano}&no_anexo=${encodeURIComponent('DCA-Anexo I-E')}&id_ente=${ente}`);
  const it = (j.items ?? []).find((x) => /^10 - Sa/.test(x.conta) && x.coluna === 'Despesas Liquidadas');
  if (!(j.items ?? []).length) return null;
  return it ? it.valor : 0;
}

const estados = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const municipios = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios')).json();
const ufDoMun = (m) => estados.find((e) => e.id === Math.floor(m.id / 100000)).sigla;

// Ano: o mais recente em que pelo menos 20 governos estaduais já entregaram.
let ANO = new Date().getFullYear() - 1;
for (; ; ANO--) {
  const n = (await Promise.all(estados.map((e) => saude(ANO, e.id)))).filter((v) => v != null).length;
  console.log(`${ANO}: ${n} estados entregaram`);
  if (n >= 20) break;
}

const gEst = Object.fromEntries(await Promise.all(estados.map(async (e) => [e.sigla, await saude(ANO, e.id)])));
// Prefeituras, 4 consultas por vez.
const gMun = {};
let feitos = 0;
const fila = [...municipios];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (fila.length) {
    const m = fila.shift();
    gMun[String(m.id)] = await saude(ANO, m.id);
    if (++feitos % 500 === 0) console.log(`  ${feitos} de ${municipios.length} prefeituras`);
  }
}));

const pUF = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-estados.json', import.meta.url), 'utf8')).indicadores.estimativa;
const pMun = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-municipios.json', import.meta.url), 'utf8')).indicadores.estimativa;
const r0 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v));
const r1 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10) / 10);

const valores = {};
for (const e of estados) {
  const ms = municipios.filter((m) => ufDoMun(m) === e.sigla);
  const entregues = ms.filter((m) => gMun[String(m.id)] != null);
  const somaMun = entregues.reduce((s, m) => s + gMun[String(m.id)], 0);
  // População das prefeituras que entregaram: o gasto delas por habitante vale para o estado inteiro (aproximação quando falta alguma).
  const popEnt = entregues.reduce((s, m) => s + (pMun.valores[String(m.id)] ?? 0), 0);
  const p = pUF.valores[e.sigla];
  // Distrito Federal: não tem prefeitura (Brasília não entrega declaração própria); o governo do DF faz o papel dos dois.
  const munEst = e.sigla === "DF" && !entregues.length ? 0 : popEnt ? (somaMun / popEnt) * p : null;
  const est = gEst[e.sigla];
  valores[e.sigla] = {
    governoEstado: r0(est), prefeituras: r0(somaMun), prefeiturasEntregaram: entregues.length, prefeiturasTotal: ms.length,
    porHabitante: est != null && munEst != null ? r0((est + munEst) / p) : null,
    estadoPorHabitante: est != null ? r0(est / p) : null, prefeiturasPorHabitante: munEst != null ? r0(munEst / p) : null,
    pctEstado: est != null && munEst != null ? r1((est / (est + munEst)) * 100) : null,
  };
}
const soma = (k) => Object.values(valores).reduce((s, x) => s + (x[k] ?? 0), 0);
const pBR = pUF.valores.BR;
const estBR = soma('governoEstado'), munBR = Object.keys(valores).reduce((s, k) => s + (valores[k].prefeiturasPorHabitante ?? 0) * pUF.valores[k], 0);
valores.BR = { governoEstado: r0(estBR), prefeituras: r0(soma('prefeituras')), prefeiturasEntregaram: soma('prefeiturasEntregaram'), prefeiturasTotal: municipios.length,
  porHabitante: r0((estBR + munBR) / pBR), estadoPorHabitante: r0(estBR / pBR), prefeiturasPorHabitante: r0(munBR / pBR), pctEstado: r1((estBR / (estBR + munBR)) * 100) };

const est = estados.find((e) => e.sigla === UF);
const munSaida = Object.fromEntries(municipios.filter((m) => m.id.toString().startsWith(String(est.id))).map((m) => {
  const g = gMun[String(m.id)], p = pMun.valores[String(m.id)];
  return [String(m.id), { prefeitura: r0(g), porHabitante: g != null && p ? r0(g / p) : null }];
}));

const fontes = {
  siconfi: { nome: 'Tesouro Nacional', publicacao: `Siconfi, Declaração de Contas Anuais ${ANO}, Anexo I-E (despesa por função), função 10 Saúde, despesas liquidadas`, url: 'https://siconfi.tesouro.gov.br/siconfi/pages/public/consulta_finbra/finbra_list.jsf' },
  pop: { nome: 'IBGE', publicacao: `Estimativas da população ${pUF.periodo}`, url: 'https://sidra.ibge.gov.br/tabela/6579' },
};
const comum = {
  periodo: String(ANO), frequencia: 'anual', baixadoEm: new Date().toISOString().slice(0, 10), fontes,
  calculo: `Despesas liquidadas na função Saúde em ${ANO}, declaradas por cada governo ao Tesouro (Siconfi). No estado: governo do estado + prefeituras, divididos pela população. Quando alguma prefeitura não entregou a declaração, usamos o gasto por habitante das que entregaram. Inclui o dinheiro que a União repassa pelo SUS a estados e prefeituras; não inclui o que o Ministério da Saúde gasta diretamente, nem planos e consultas particulares.`,
};
const dir = new URL('../../dados/saude/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('brasil-gasto.json', dir), JSON.stringify({ _explicacao: 'Saúde: gasto público em saúde de estados e prefeituras, Brasil (BR) e estados. Gerado por scripts/saude-gasto/baixar.mjs. Não edite à mão.', ...comum, valores }, null, 1));
await writeFile(new URL(`brasil-${uf2}-gasto.json`, dir), JSON.stringify({ _explicacao: `Saúde: gasto da prefeitura em saúde, municípios de ${UF}. Gerado por scripts/saude-gasto/baixar.mjs. Não edite à mão. null = a prefeitura não entregou a declaração.`, ...comum, valores: munSaida }));
console.log(`Pronto (${ANO}). Brasil: R$ ${valores.BR.porHabitante} por habitante (estados ${valores.BR.pctEstado}%). Prefeituras que entregaram: ${valores.BR.prefeiturasEntregaram} de ${municipios.length}. ${UF}: R$ ${valores[UF].porHabitante}.`);
