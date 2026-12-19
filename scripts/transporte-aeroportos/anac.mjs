// Passageiros, carga e voos em cada aeroporto do Brasil, mês a mês, e as rotas mais voadas a partir de cada um
// (Agência Nacional de Aviação Civil, ANAC: "Dados Estatísticos do Transporte Aéreo", um arquivo com todos os voos
// de todas as empresas desde 2000, uma linha por empresa × trecho × mês, ~360 MB).
// Movimento do aeroporto = passageiros que embarcaram (trecho saindo dele) + que desembarcaram (trecho chegando nele),
// pagos e grátis, como nos anuários da ANAC. Saída: dados/transporte/brasil-aeroportos.json.
// Como rodar: node scripts/transporte-aeroportos/anac.mjs (LEIA-ME ao lado).
import { createReadStream } from 'node:fs';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { createWriteStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const URL_ARQ = 'https://sistemas.anac.gov.br/dadosabertos/Voos%20e%20opera%C3%A7%C3%B5es%20a%C3%A9reas/Dados%20Estat%C3%ADsticos%20do%20Transporte%20A%C3%A9reo/Dados_Estatisticos.csv';
const PAGINA = 'https://sistemas.anac.gov.br/dadosabertos/Voos%20e%20opera%C3%A7%C3%B5es%20a%C3%A9reas/Dados%20Estat%C3%ADsticos%20do%20Transporte%20A%C3%A9reo/';
const PRIMEIRO = Number(process.env.PRIMEIRO || 2010);
const PASTA = join(tmpdir(), 'statworld-anac');
const ARQ = join(PASTA, 'Dados_Estatisticos.csv');
const SAIDA = new URL('../../dados/transporte/brasil-aeroportos.json', import.meta.url);
const ROTAS = 15; // rotas guardadas por aeroporto (último ano completo)

await mkdir(PASTA, { recursive: true });
let velho = true; try { const s = await stat(ARQ); velho = Date.now() - s.mtimeMs > 2 * 864e5 || s.size < 1e8; } catch {}
if (velho) {
  console.log('Baixando o arquivo da ANAC (~360 MB)…');
  const r = await fetch(URL_ARQ, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!r.ok) throw new Error(`A ANAC respondeu HTTP ${r.status}.`);
  await pipeline(Readable.fromWeb(r.body), createWriteStream(ARQ));
}

const num = (v) => { if (!v) return 0; const x = Number(v.replace(',', '.')); return Number.isFinite(x) ? x : 0; };
const aeroportos = {}; // sigla → { nome, uf, municipio?, meses: { 'AAAA-MM': [pax, paxInternacional, cargaKg, decolagens] } }
const rotas = {}; // ano → sigla → destino → pax
let atualizado = null, cab = null, i = null, linhasLidas = 0, ultimo = '0000-00';
const rl = createInterface({ input: createReadStream(ARQ, { encoding: 'utf8' }), crlfDelay: Infinity });
for await (const linha0 of rl) {
  const linha = linha0.replace(/^﻿/, '');
  if (!cab) {
    const a = linha.match(/Atualizado em:\s*(\d{4}-\d{2}-\d{2})/); if (a) { atualizado = a[1]; continue; }
    cab = linha.replace(/^"|"$/g, '').split('";"'); i = Object.fromEntries(cab.map((c, k) => [c, k]));
    for (const k of ['ANO', 'MES', 'AEROPORTO_DE_ORIGEM_SIGLA', 'AEROPORTO_DE_DESTINO_SIGLA', 'AEROPORTO_DE_ORIGEM_PAIS', 'AEROPORTO_DE_DESTINO_PAIS', 'PASSAGEIROS_PAGOS', 'PASSAGEIROS_GRATIS', 'CARGA_PAGA_KG', 'CARGA_GRATIS_KG', 'DECOLAGENS', 'NATUREZA']) if (i[k] == null) throw new Error(`Não achei a coluna ${k} no arquivo da ANAC.`);
    continue;
  }
  const f = linha.replace(/^"|"$/g, '').split('";"');
  if (f.length !== cab.length) continue;
  const ano = Number(f[i.ANO]), mes = Number(f[i.MES]);
  if (!(ano >= PRIMEIRO) || !(mes >= 1 && mes <= 12)) continue;
  linhasLidas++;
  const am = `${ano}-${String(mes).padStart(2, '0')}`; if (am > ultimo) ultimo = am;
  const pax = num(f[i.PASSAGEIROS_PAGOS]) + num(f[i.PASSAGEIROS_GRATIS]);
  const carga = num(f[i.CARGA_PAGA_KG]) + num(f[i.CARGA_GRATIS_KG]);
  const intl = f[i.NATUREZA] === 'INTERNACIONAL';
  for (const lado of ['ORIGEM', 'DESTINO']) {
    if (f[i[`AEROPORTO_DE_${lado}_PAIS`]] !== 'BRASIL') continue;
    const s = f[i[`AEROPORTO_DE_${lado}_SIGLA`]]; if (!s) continue;
    const a = (aeroportos[s] ??= { nome: f[i[`AEROPORTO_DE_${lado}_NOME`]], uf: f[i[`AEROPORTO_DE_${lado}_UF`]] || null, meses: {} });
    const m = (a.meses[am] ??= [0, 0, 0, 0]);
    m[0] += pax; if (intl) m[1] += pax; m[2] += carga;
    if (lado === 'ORIGEM') m[3] += num(f[i.DECOLAGENS]);
  }
  // Rotas: passageiros entre dois aeroportos (soma dos dois sentidos), contadas no aeroporto de origem.
  const o = f[i.AEROPORTO_DE_ORIGEM_SIGLA], d = f[i.AEROPORTO_DE_DESTINO_SIGLA];
  if (f[i.AEROPORTO_DE_ORIGEM_PAIS] === 'BRASIL' && o && d && pax) {
    const r = ((rotas[ano] ??= {})[o] ??= {}); r[d] = (r[d] ?? 0) + pax;
    if (f[i.AEROPORTO_DE_DESTINO_PAIS] === 'BRASIL') { const r2 = ((rotas[ano] ??= {})[d] ??= {}); r2[o] = (r2[o] ?? 0) + pax; }
  }
}
if (!cab) throw new Error('O arquivo da ANAC veio vazio.');

// Último ano completo = o último com os 12 meses.
const [ua, um] = ultimo.split('-').map(Number);
const anoCompleto = um === 12 ? ua : ua - 1;
// Conferência: em agosto de 2026 a ANAC divulgou ~4,2 milhões de passageiros em Guarulhos.
const gru = aeroportos.SBGR?.meses['2026-08']?.[0];
if (gru != null && (gru < 3.6e6 || gru > 4.8e6)) throw new Error(`Conferência falhou: Guarulhos em ago/2026 deu ${gru} passageiros (esperado ≈ 4,2 milhões).`);

// Arquivo final: só aeroportos que tiveram passageiro ou carga; meses como lista por ano.
const saidaAero = {};
for (const [s, a] of Object.entries(aeroportos)) {
  const anos = {};
  for (const [am, v] of Object.entries(a.meses)) { const [y, m] = am.split('-').map(Number); const arr = (anos[y] ??= { pax: Array(12).fill(null), paxInternacional: Array(12).fill(null), cargaKg: Array(12).fill(null), decolagens: Array(12).fill(null) }); arr.pax[m - 1] = Math.round(v[0]); arr.paxInternacional[m - 1] = Math.round(v[1]); arr.cargaKg[m - 1] = Math.round(v[2]); arr.decolagens[m - 1] = Math.round(v[3]); }
  if (!Object.values(anos).some((y) => y.pax.some((x) => x) || y.cargaKg.some((x) => x))) continue;
  const r = rotas[anoCompleto]?.[s];
  saidaAero[s] = { nome: a.nome, uf: a.uf, anos, rotas: r ? Object.entries(r).sort((x, y) => y[1] - x[1]).slice(0, ROTAS).map(([d, p]) => ({ para: d, nome: aeroportos[d]?.nome ?? null, pax: Math.round(p) })) : [] };
}
// Meses de um aeroporto sem linha no arquivo = nenhum voo comercial registrado naquele mês (0), não "sem dado":
// o arquivo da ANAC cobre todas as empresas. Só os meses depois do último publicado ficam null.
for (const a of Object.values(saidaAero)) for (const [y, v] of Object.entries(a.anos)) for (let m = 0; m < 12; m++) {
  const am = `${y}-${String(m + 1).padStart(2, '0')}`;
  if (am <= ultimo) for (const k of ['pax', 'paxInternacional', 'cargaKg', 'decolagens']) v[k][m] ??= 0;
}

const saida = {
  _explicacao: 'Movimento de cada aeroporto do Brasil (código ICAO, ex.: SBGR = Guarulhos), mês a mês: pax = passageiros embarcados + desembarcados (pagos e grátis), paxInternacional = parte em voos internacionais, cargaKg = carga embarcada + desembarcada, decolagens = voos que saíram dele. Mês depois de "ultimoMes" = null. rotas = os aeroportos com mais passageiros de e para este (soma dos dois sentidos) no "anoCompleto".',
  baixadoEm: new Date().toISOString().slice(0, 10),
  fonte: { nome: 'Agência Nacional de Aviação Civil (ANAC), Dados Estatísticos do Transporte Aéreo', url: PAGINA, atualizadoEm: atualizado },
  ultimoMes: ultimo, anoCompleto,
  aeroportos: saidaAero,
};
await mkdir(new URL('../../dados/transporte/', import.meta.url), { recursive: true });
await writeFile(SAIDA, JSON.stringify(saida) + '\n');
const tot = Object.values(saidaAero).reduce((t, a) => t + (a.anos[anoCompleto]?.pax.reduce((s, x) => s + (x ?? 0), 0) ?? 0), 0);
console.log(`Pronto: ${linhasLidas} linhas, ${Object.keys(saidaAero).length} aeroportos, até ${ultimo}. Guarulhos ago/2026: ${gru}. Movimento total em ${anoCompleto}: ${tot}.`);
