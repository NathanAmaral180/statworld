// Tema Política: filiados a partidos (TSE, Perfil da filiação partidária — números já somados, sem nomes).
//  - Por município (código do IBGE), estado e Brasil: total de filiados, por partido e por gênero, no mês mais recente do arquivo.
//  - Eleitores aptos de 2026 (1º turno, detalhe da votação) no mesmo lugar, para a conta "de cada mil eleitores".
// Gera: dados/politica/brasil-filiados.json
// Como rodar (na pasta statworld):  node scripts/eleicoes/filiados.mjs   (baixa ~230 MB, ~3,5 GB descompactado; demora uns 10 minutos)

import { writeFile } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { PASTA, BASE, UFS, baixar, linhas, num, ligadorIbge, dataIso } from './comum.mjs';

const zip = join(PASTA, 'perfil_filiacao_partidaria.zip');
const URL = `${BASE}/filiacao_partidaria/perfil_filiacao_partidaria.zip`;
if (process.env.NOVO || !existsSync(zip) || statSync(zip).size < 1e6) { console.log(`Baixando ${URL} ...`); execFileSync('curl', ['-sf', '--retry', '3', '-m', '3600', '-o', zip, URL]); }
const { cod: codIbge, semCodigo } = await ligadorIbge();

// 1) Filiados (fica só o mês mais recente do arquivo)
const lugares = {}; // lugares[lugar][mes] = { total, porPartido, porGenero }
let geradoEm = null;
for await (const g of linhas(zip, 'perfil_filiacao_partidaria.csv')) {
  geradoEm ??= g('DT_GERACAO');
  const mes = g('NR_ANO_MES'), uf = g('SG_UF'), q = num(g('QT_FILIADO')), p = g('SG_PARTIDO'), gen = g('DS_GENERO');
  const L = ['BR']; if (UFS.includes(uf)) L.push(uf);
  const m = UFS.includes(uf) ? codIbge(uf, g('CD_MUNICIPIO'), g('NM_MUNICIPIO')) : null; if (m) L.push(m);
  for (const l of L) {
    const o = ((lugares[l] ??= {})[mes] ??= { total: 0, porPartido: {}, porGenero: {} });
    o.total += q; o.porPartido[p] = (o.porPartido[p] ?? 0) + q; o.porGenero[gen] = (o.porGenero[gen] ?? 0) + q;
  }
}
const meses = [...new Set(Object.values(lugares).flatMap((x) => Object.keys(x)))].sort();
const MES = meses.at(-1);
console.log(`Meses no arquivo: ${meses.join(', ')} → fica ${MES}`);

// 2) Eleitores aptos em 2026 (presidente, 1º turno)
const zDet = await baixar('detalhe_votacao_munzona', 2026);
const aptos = {};
// O presidente vem no arquivo _BR (todos os municípios e o exterior, ZZ).
for await (const g of linhas(zDet, 'detalhe_votacao_munzona_2026_BR.csv')) {
  if (num(g('CD_CARGO')) !== 1 || num(g('NR_TURNO')) !== 1) continue;
  const uf = g('SG_UF'), m = codIbge(uf, g('CD_MUNICIPIO'), g('NM_MUNICIPIO')), q = num(g('QT_APTOS'));
  for (const l of ['BR', uf !== 'ZZ' && uf, m]) if (l) aptos[l] = (aptos[l] ?? 0) + q;
}

const ordena = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]));
const saida = {};
for (const [l, porMes] of Object.entries(lugares)) {
  const o = porMes[MES]; if (!o) continue;
  saida[l] = { filiados: o.total, aptos2026: aptos[l] ?? null, porMil: aptos[l] ? Math.round(10000 * o.total / aptos[l]) / 10 : null, porPartido: ordena(o.porPartido), porGenero: o.porGenero };
}
if (semCodigo.size) console.log('Sem código do IBGE (acrescente em APELIDOS no comum.mjs):', [...semCodigo]);
console.log(`Brasil: ${saida.BR.filiados} filiados, ${saida.BR.porMil} por mil eleitores; maiores:`, Object.entries(saida.BR.porPartido).slice(0, 6), `; municípios: ${Object.keys(saida).filter((k) => /^\d{7}$/.test(k)).length}`);
await writeFile('dados/politica/brasil-filiados.json', JSON.stringify({
  _explicacao: `Filiados a partidos políticos no mês ${MES} (TSE, perfil da filiação partidária: números somados, sem nomes). Lugares: BR, sigla do estado e código do IBGE do município. porMil = filiados para cada mil eleitores aptos em 2026 (1º turno). Filiados no exterior entram só no Brasil.`,
  mes: MES, fonte: { nome: 'Tribunal Superior Eleitoral (TSE), Portal de Dados Abertos', arquivo: URL, eleitores: `${BASE}/detalhe_votacao_munzona/detalhe_votacao_munzona_2026.zip`, geradoPeloTseEm: dataIso(geradoEm), baixadoEm: new Date().toISOString().slice(0, 10) },
  lugares: saida,
}));
console.log('Gravado: dados/politica/brasil-filiados.json');
