// Contadores "ao vivo" e "ano até agora" da página "Brasil agora" (rodada 15 do Claude Design).
// Baixa as séries MENSAIS oficiais de onde cada contador parte (a âncora) e de onde tira o ritmo:
//  1. Exportações, mês a mês desde 2018 (Secex/MDIC, Comex Stat).
//  2. Arrecadação federal, mês a mês desde 2018 (Receita Federal, arquivo de dados abertos por estado).
//  3. Dívida bruta do governo geral em reais, mês a mês desde 2018 (Banco Central, série 13761 do SGS).
//  4. Inflação (IPCA) acumulada no ano, mês a mês do ano corrente (IBGE, tabela 1737 do Sidra).
//  5. Empregos com carteira: estoque do Novo Caged mês a mês (Banco Central, série 28763 do SGS).
//     Empregos criados no ano = estoque do último mês menos o estoque de dezembro do ano anterior.
// A conta do contador (âncora + ritmo + conferência) é feita no site, em src/lib/agora.ts.
// Gera: dados/agora/brasil-contadores.json
// Como rodar (na pasta statworld):  node scripts/agora-contadores/baixar.mjs

import { writeFile, mkdir } from 'node:fs/promises';

const SAIDA = new URL('../../dados/agora/brasil-contadores.json', import.meta.url);
const DESDE = 2018;
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const hoje = new Date().toISOString().slice(0, 10);
const mesIso = (a, m) => `${a}-${String(m).padStart(2, '0')}`;

async function pedir(url, opcoes = {}, tipo = 'json') {
  for (let t = 1; t <= 4; t++) {
    try {
      const r = await fetch(url, { ...opcoes, headers: { 'User-Agent': 'Mozilla/5.0', ...(opcoes.headers ?? {}) } });
      if (r.ok) return tipo === 'json' ? await r.json() : await r.arrayBuffer();
      console.log(`  ${url} respondeu ${r.status}; tentando de novo...`);
    } catch (e) {
      console.log(`  ${url} falhou (${e.message}); tentando de novo...`);
    }
    await espera(3000 * t);
  }
  throw new Error(`Não consegui baixar ${url}`);
}

// Confere que a série mensal não tem buraco e devolve {meses, valores}.
function serieMensal(mapa, nome) {
  const chaves = Object.keys(mapa).sort();
  if (chaves.length < 24) throw new Error(`${nome}: veio com poucos meses (${chaves.length}).`);
  const [a0, m0] = chaves[0].split('-').map(Number);
  const meses = [], valores = [];
  for (let a = a0, m = m0; mesIso(a, m) <= chaves.at(-1); m === 12 ? (a++, (m = 1)) : m++) {
    const k = mesIso(a, m);
    if (!(k in mapa)) throw new Error(`${nome}: falta o mês ${k}.`);
    meses.push(k);
    valores.push(mapa[k]);
  }
  return { meses, valores };
}

// ---------- 1. Exportações (Comex Stat) ----------
console.log('Exportações (Comex Stat)...');
const COMEX = 'https://api-comexstat.mdic.gov.br';
const atual = (await pedir(`${COMEX}/general/dates/updated`)).data;
const ultimoComex = mesIso(Number(atual.year), Number(atual.monthNumber));
// Atenção: o Comex Stat lê o período como "estes meses em cada ano" (de 2018-01 a 2026-11 = janeiro a
// novembro de todos os anos). Por isso o pedido é feito ano a ano.
const listaExp = [];
for (let a = DESDE; a <= Number(atual.year); a++) {
  const ate = a === Number(atual.year) ? ultimoComex : `${a}-12`;
  const lista = (await pedir(`${COMEX}/general?language=pt`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ flow: 'export', monthDetail: true, period: { from: `${a}-01`, to: ate }, filters: [], details: [], metrics: ['metricFOB'] }),
  })).data?.list;
  if (!lista?.length) throw new Error(`O Comex Stat não devolveu as exportações de ${a} mês a mês.`);
  listaExp.push(...lista);
  await espera(1500); // a API limita pedidos seguidos
}
const exportacoes = {
  nome: 'Exportações do Brasil',
  unidade: 'moeda-usd',
  frequencia: 'mensal',
  fontes: [{ nome: 'Secex/MDIC', publicacao: 'Comex Stat, exportações mês a mês (US$, FOB)', url: 'https://comexstat.mdic.gov.br', dataAtualizacao: atual.updated }],
  ...serieMensal(Object.fromEntries(listaExp.map((l) => [mesIso(Number(l.year), Number(l.monthNumber)), Number(l.metricFOB)])), 'Exportações'),
};

// ---------- 2. Arrecadação federal (Receita Federal) ----------
console.log('Arrecadação federal (Receita Federal)...');
const URL_RECEITA = 'https://www.gov.br/receitafederal/dados/arrecadacao-estado.csv';
const texto = new TextDecoder('latin1').decode(await pedir(URL_RECEITA, {}, 'bin'));
const linhas = texto.trim().split(/\r?\n/).map((l) => l.split(';'));
if (linhas[0][0] !== 'Ano' || linhas[0][2] !== 'UF') throw new Error('O arquivo da Receita mudou de formato (cabeçalho inesperado).');
const numero = (v) => (v ? Number(v.replace(/\./g, '').replace(',', '.')) : 0);
const porMes = {}, ufsPorMes = {};
for (const l of linhas.slice(1)) {
  const m = MESES.indexOf((l[1] ?? '').toLowerCase());
  if (l.length < 4 || m < 0 || Number(l[0]) < DESDE) continue;
  const k = mesIso(Number(l[0]), m + 1);
  porMes[k] = (porMes[k] ?? 0) + l.slice(3).reduce((s, v) => s + numero(v), 0);
  ufsPorMes[k] = (ufsPorMes[k] ?? 0) + 1;
}
for (const [k, n] of Object.entries(ufsPorMes)) if (n !== 27) throw new Error(`Receita: esperava 27 estados em ${k}, achei ${n}.`);
const impostos = {
  nome: 'Arrecadação federal (impostos e contribuições administrados pela Receita Federal)',
  unidade: 'moeda',
  frequencia: 'mensal',
  fontes: [{ nome: 'Receita Federal', publicacao: 'Arrecadação federal por estado, mês a mês (dados abertos)', url: URL_RECEITA, dataConsulta: hoje }],
  calculo: 'Soma de todas as colunas de impostos e contribuições dos 27 estados em cada mês, em reais da época.',
  ...serieMensal(porMes, 'Arrecadação federal'),
};

// ---------- 3 e 5. Banco Central (SGS) ----------
const sgs = async (serie, nome) => {
  const lista = await pedir(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${serie}/dados?formato=json&dataInicial=01/12/${DESDE - 1}`);
  const mapa = {};
  for (const p of lista) {
    const [, m, a] = p.data.split('/');
    mapa[`${a}-${m}`] = Number(p.valor);
  }
  return serieMensal(mapa, nome);
};
console.log('Dívida bruta (Banco Central)...');
const div = await sgs(13761, 'Dívida bruta');
const divida = {
  nome: 'Dívida bruta do governo geral',
  unidade: 'moeda',
  frequencia: 'mensal',
  fontes: [{ nome: 'Banco Central do Brasil', publicacao: 'Dívida bruta do governo geral, R$ milhões (série 13761 do SGS)', url: 'https://www3.bcb.gov.br/sgspub/consultarvalores/telaCvsSelecionarSeries.paint', dataConsulta: hoje }],
  meses: div.meses,
  valores: div.valores.map((v) => Math.round(v * 1e6)), // R$ milhões -> R$
};
console.log('Empregos com carteira (Banco Central, Novo Caged)...');
const est = await sgs(28763, 'Estoque do Novo Caged');
const empregos = {
  nome: 'Empregos com carteira, estoque no fim de cada mês',
  unidade: 'pessoas',
  frequencia: 'mensal',
  fontes: [{ nome: 'Ministério do Trabalho e Emprego', publicacao: 'Novo Caged, estoque de empregos com carteira (série 28763 do SGS do Banco Central)', url: 'https://www3.bcb.gov.br/sgspub/consultarvalores/telaCvsSelecionarSeries.paint', dataConsulta: hoje }],
  calculo: 'Empregos criados no ano = estoque do último mês publicado menos o estoque de dezembro do ano anterior (é o saldo de admissões menos desligamentos).',
  ...est,
};

// ---------- 4. IPCA acumulado no ano (Sidra 1737, variável 69) ----------
console.log('IPCA acumulado no ano (IBGE)...');
const sidra = await pedir('https://apisidra.ibge.gov.br/values/t/1737/n1/all/v/69/p/last%2024');
const ipcaMapa = {};
for (const l of sidra.slice(1)) if (l.V && !isNaN(Number(l.V))) ipcaMapa[`${l.D3C.slice(0, 4)}-${l.D3C.slice(4)}`] = Number(l.V);
const ipcaAno = {
  nome: 'Inflação (IPCA) acumulada no ano',
  unidade: '%',
  frequencia: 'mensal',
  fontes: [{ nome: 'IBGE', publicacao: 'IPCA, variação acumulada no ano (tabela 1737 do Sidra)', url: 'https://sidra.ibge.gov.br/tabela/1737', dataConsulta: hoje }],
  ...serieMensal(ipcaMapa, 'IPCA no ano'),
};

const saida = {
  _explicacao: 'Séries mensais de onde partem os contadores "ao vivo" e os números "ano até agora" da página Brasil agora. Gerado por scripts/agora-contadores/baixar.mjs. Não edite à mão. A conta do contador está em src/lib/agora.ts.',
  pais: 'BR',
  baixadoEm: hoje,
  series: { exportacoes, impostos, divida, empregos, ipcaAno },
};
await mkdir(new URL('.', SAIDA), { recursive: true });
await writeFile(SAIDA, JSON.stringify(saida, null, 1) + '\n');
for (const [k, s] of Object.entries(saida.series)) console.log(`  ${k}: ${s.meses[0]} a ${s.meses.at(-1)} (${s.meses.length} meses), último ${s.valores.at(-1)}`);
console.log('Gravado: dados/agora/brasil-contadores.json');
