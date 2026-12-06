// Tema Educação: quem não sabe ler e escrever, por idade (IBGE, Censo Demográfico 2022, tabela 9542 do Sidra).
// Pessoas de 15 anos ou mais, total e não alfabetizadas, por grupo de idade: Brasil, estados e municípios de UF (padrão SP).
// Gera: dados/educacao/brasil-geracoes.json e dados/educacao/brasil-<uf>-geracoes.json
// Como rodar (na pasta statworld):  node scripts/educacao-geracoes/baixar.mjs   (menos de 1 minuto)

import { writeFile, mkdir } from 'node:fs/promises';

const UF = (process.env.UF ?? 'SP').toUpperCase(), uf2 = UF.toLowerCase();
const API = 'https://servicodados.ibge.gov.br/api/v3/agregados';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function sidra(caminho) {
  for (let t = 1; t <= 6; t++) { try { const r = await fetch(`${API}/${caminho}`, { signal: AbortSignal.timeout(120000) }); if (r.ok) return await r.json(); } catch { /* tenta de novo */ } await espera(3000 * t); }
  throw new Error(`O IBGE não respondeu: ${API}/${caminho}`);
}
// Grupos do Sidra (65+, 75+ e 80+ se sobrepõem: separamos 65–74 e 75–79 por diferença).
const IDADES = { total: '100362', '15-19': '93086', '20-24': '93087', '25-34': '2999', '35-44': '9482', '45-54': '9483', '55-64': '9484', '65+': '3000', '75+': '9486', '80+': '113623' };
const GRUPOS = ['15-19', '20-24', '25-34', '35-44', '45-54', '55-64', '65-74', '75-79', '80+'];
const estados = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const est = estados.find((e) => e.sigla === UF);
const siglaDe = Object.fromEntries(estados.map((e) => [String(e.id), e.sigla]));

async function ler(loc) {
  const j = await sidra(`9542/periodos/2022/variaveis/950?localidades=${encodeURIComponent(loc)}&classificacao=${encodeURIComponent(`59[93024,1024]|287[${Object.values(IDADES).join(',')}]|2[6794]|86[95251]`)}`);
  const out = {}; // lugar -> idade -> [total, não alfabetizadas]
  const idDe = Object.fromEntries(Object.entries(IDADES).map(([k, v]) => [v, k]));
  for (const r of j[0].resultados) {
    const alf = Object.keys(r.classificacoes.find((c) => c.id === '59').categoria)[0], ida = idDe[Object.keys(r.classificacoes.find((c) => c.id === '287').categoria)[0]];
    for (const s of r.series) { const v = Number(s.serie['2022']); const x = ((out[s.localidade.id] ??= {})[ida] ??= [null, null]); x[alf === '93024' ? 0 : 1] = Number.isFinite(v) ? v : null; }
  }
  return out;
}
const r1 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10) / 10);
const dif = (a, b) => (a && b && a[0] != null && b[0] != null ? [a[0] - b[0], a[1] - b[1]] : null);
const saida = (x) => {
  if (!x?.total) return null;
  const g = { ...x, '65-74': dif(x['65+'], x['75+']), '75-79': dif(x['75+'], x['80+']) };
  return { pessoas15: x.total[0], naoAlfabetizadas: x.total[1], pct: r1((x.total[1] / x.total[0]) * 100),
    porIdade: Object.fromEntries(GRUPOS.map((k) => [k, g[k] && g[k][0] ? { pessoas: g[k][0], pct: r1((g[k][1] / g[k][0]) * 100) } : null])) };
};
const br = await ler('N1[all]|N3[all]'); await espera(500);
const mun = await ler(`N6[N3[${est.id}]]`);
const valores = {};
for (const [id, x] of Object.entries(br)) valores[id === '1' ? 'BR' : siglaDe[id]] = saida(x);
const munSaida = Object.fromEntries(Object.entries(mun).map(([id, x]) => [id, saida(x)]));

const fontes = { censo: { nome: 'IBGE', publicacao: 'Censo Demográfico 2022: alfabetização (tabela 9542)', url: 'https://sidra.ibge.gov.br/tabela/9542' } };
const comum = { periodo: '2022', frequencia: 'censo', baixadoEm: new Date().toISOString().slice(0, 10), fontes, grupos: GRUPOS,
  calculo: 'Pessoas de 15 anos ou mais que não sabem ler e escrever um bilhete simples, divididas pelas pessoas da mesma idade, no Censo 2022. A idade em 2022 diz em que década a pessoa nasceu: 80 anos ou mais = nasceu antes de 1943.' };
const dir = new URL('../../dados/educacao/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('brasil-geracoes.json', dir), JSON.stringify({ _explicacao: 'Educação: analfabetismo por idade (Censo 2022), Brasil (BR) e estados. Gerado por scripts/educacao-geracoes/baixar.mjs. Não edite à mão.', ...comum, valores }));
await writeFile(new URL(`brasil-${uf2}-geracoes.json`, dir), JSON.stringify({ _explicacao: `Educação: analfabetismo por idade (Censo 2022), municípios de ${UF}. Gerado por scripts/educacao-geracoes/baixar.mjs. Não edite à mão.`, ...comum, valores: munSaida }));
console.log(`Pronto. Brasil: ${valores.BR.pct}% das pessoas de 15 anos ou mais não sabem ler e escrever (${valores.BR.porIdade['15-19'].pct}% entre 15 e 19; ${valores.BR.porIdade['80+'].pct}% com 80 ou mais). ${UF}: ${Object.keys(munSaida).length} municípios.`);
