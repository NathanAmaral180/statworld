// Pessoas presas e vagas nas prisões de cada estado, por semestre, desde o 2º semestre de 2016
// (Secretaria Nacional de Políticas Penais, Senappen: bases de dados do SISDEPEN, uma linha por estabelecimento).
// Só entram as linhas "Cela física": prisão domiciliar (com ou sem tornozeleira) fica fora da conta de vagas
// e é guardada à parte. Campo vazio ou estado sem estabelecimento = null (nunca zero).
// Saída: dados/seguranca/brasil-prisoes.json. Como rodar: node scripts/seguranca-prisoes/sisdepen.mjs (LEIA-ME ao lado).
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PAGINA = 'https://www.gov.br/senappen/pt-br/servicos/sisdepen/bases-de-dados';
const BASE = 'https://www.gov.br';
const PASTA = join(tmpdir(), 'statworld-sisdepen');
const SAIDA = new URL('../../dados/seguranca/brasil-prisoes.json', import.meta.url);
const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

// Colunas, achadas pelo nome (os números das colunas mudam entre os ciclos).
const COLUNAS = {
  presos: [/^4\.1 Popula[^|]*\| Total$/],
  provisorios: [/^4\.1 .*provis[^|]*\| Total$/],
  fechado: [/^4\.1 .*regime fechado \| Total$/],
  semiaberto: [/^4\.1 .*regime semiaberto \| Total$/],
  aberto: [/^4\.1 .*regime aberto \| Total$/],
  vagas: [/^1\.3 Capacidade[^|]*\| Masculino \| Total$/, /^1\.3 Capacidade[^|]*\| Feminino \| Total$/],
};
// Somas de várias colunas: trabalho (cada setor e cada tipo de vaga de trabalho) e estudo formal
// (alfabetização, fundamental, médio, superior, curso técnico e capacitação profissional).
const SOMAS = {
  trabalham: (c) => /laborterapia/.test(c) && /\| Total$/.test(c) && !/Existem/.test(c),
  estudam: (c) => /atividade educacional \| (Alfabetiza|Ensino Fundamental|Ensino M|Ensino Superior|Curso T|Curso de Forma)[^|]*\| Total$/.test(c),
};

function lerCsv(s) {
  s = s.replace(/^﻿/, '');
  const linhas = []; let linha = [], campo = '', aspas = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (aspas) { if (c === '"') { if (s[i + 1] === '"') { campo += '"'; i++; } else aspas = false; } else campo += c; }
    else if (c === '"') aspas = true;
    else if (c === ';') { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
    else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas.filter((l) => l.length > 1);
}
const num = (v) => { if (v == null || String(v).trim() === '') return null; const x = Number(String(v).replace(',', '.')); return Number.isFinite(x) ? x : null; };

async function baixar(caminho, arquivo) {
  const destino = join(PASTA, arquivo);
  try { const s = await stat(destino); if (Date.now() - s.mtimeMs < 7 * 864e5 && s.size > 1e5) return readFile(destino, 'utf8'); } catch {}
  for (let t = 1; ; t++) {
    try {
      const r = await fetch(BASE + caminho, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const txt = Buffer.from(await r.arrayBuffer()).toString('utf8');
      await writeFile(destino, txt);
      return txt;
    } catch (e) {
      if (t >= 4) throw new Error(`Não consegui baixar ${arquivo}: ${e.message}`);
      await new Promise((r) => setTimeout(r, 3000 * t));
    }
  }
}

await mkdir(PASTA, { recursive: true });
const html = await (await fetch(PAGINA, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
// Um arquivo por semestre; se houver "retificado", ele vale.
const porSemestre = {};
for (const m of html.matchAll(/href="([^"]*\/(\d+)o-ciclo-base-de-dados-(\d{4})-(\d)-semestre[^"/]*\.csv)\/@@download\/file"/g)) {
  const [, caminho, , ano, sem] = m; const chave = `${ano}-${sem}`;
  const atual = porSemestre[chave];
  if (!atual || /retificad/.test(caminho)) porSemestre[chave] = caminho + '/@@download/file';
}
const semestres = Object.keys(porSemestre).sort();
if (semestres.length < 15) throw new Error(`A página do SISDEPEN mostrou só ${semestres.length} semestres: o endereço ou o formato mudou.`);

const valores = Object.fromEntries(UFS.map((u) => [u, {}]));
const domiciliar = Object.fromEntries(UFS.map((u) => [u, {}]));
const estabelecimentos = {};
for (const s of semestres) {
  const arquivo = porSemestre[s].split('/').at(-3);
  const [cab, ...linhas] = lerCsv(await baixar(porSemestre[s], arquivo));
  const iTipo = cab.findIndex((c) => /^Tipo d/.test(c)), iUF = cab.indexOf('UF');
  const idx = Object.fromEntries(Object.entries(COLUNAS).map(([k, res]) => [k, res.map((re) => cab.findIndex((c) => re.test(c)))]));
  for (const [k, is] of Object.entries(idx)) if (is.some((i) => i < 0)) throw new Error(`${s}: não achei a coluna de "${k}".`);
  const somas = Object.fromEntries(Object.entries(SOMAS).map(([k, f]) => [k, cab.map((c, i) => (f(c) ? i : -1)).filter((i) => i >= 0)]));
  if (iTipo < 0 || iUF < 0) throw new Error(`${s}: não achei as colunas de tipo e de estado.`);
  if (linhas.some((l) => l.length !== cab.length)) throw new Error(`${s}: linhas com número errado de colunas.`);
  estabelecimentos[s] = 0;
  for (const l of linhas) {
    const uf = l[iUF]; if (!valores[uf]) continue;
    const tipo = l[iTipo];
    if (/^Domiciliar/i.test(tipo)) {
      const d = (domiciliar[uf][s] ??= { comTornozeleira: 0, semTornozeleira: 0 });
      d[/sem monit/i.test(tipo) ? 'semTornozeleira' : 'comTornozeleira'] += num(l[idx.presos[0]]) ?? 0;
      continue;
    }
    if (!/^Cela f/i.test(tipo)) continue;
    estabelecimentos[s]++;
    const v = (valores[uf][s] ??= { estabelecimentos: 0, presos: 0, provisorios: 0, fechado: 0, semiaberto: 0, aberto: 0, vagas: 0, trabalham: somas.trabalham.length ? 0 : null, estudam: somas.estudam.length ? 0 : null });
    v.estabelecimentos++;
    for (const [k, is] of Object.entries(idx)) v[k] += is.reduce((t, i) => t + (num(l[i]) ?? 0), 0);
    for (const [k, is] of Object.entries(somas)) if (is.length) v[k] += is.reduce((t, i) => t + (num(l[i]) ?? 0), 0);
  }
  const tot = Object.values(valores).reduce((t, u) => t + (u[s]?.presos ?? 0), 0);
  console.log(`${s}: ${estabelecimentos[s]} estabelecimentos, ${tot} presos em celas físicas`);
}

// Conferência: o 1º semestre de 2025 publicado pela Senappen tem 701.637 presos nos estados + 555 no sistema federal.
const conf = Object.values(valores).reduce((t, u) => t + (u['2025-1']?.presos ?? 0), 0);
if (semestres.includes('2025-1') && Math.abs(conf - 702192) > 2000) throw new Error(`Conferência falhou: 1º semestre de 2025 deu ${conf} presos (esperado ≈ 702.192).`);

const saida = {
  _explicacao: 'Pessoas presas e vagas nas prisões de cada estado, no último dia de cada semestre ("2025-2" = dezembro de 2025). Só estabelecimentos com celas físicas (inclui as penitenciárias federais, no estado onde ficam); prisão domiciliar com e sem tornozeleira em "domiciliar", fora da conta de vagas. "trabalham" soma as pessoas em todas as vagas de trabalho; "estudam" soma alfabetização, ensino fundamental, médio e superior, curso técnico e capacitação profissional (a mesma pessoa pode estar em mais de um). null = sem dado.',
  baixadoEm: new Date().toISOString().slice(0, 10),
  fonte: { nome: 'Secretaria Nacional de Políticas Penais (Senappen), SISDEPEN, bases de dados', url: PAGINA },
  semestres,
  estabelecimentos,
  valores,
  domiciliar,
};
await writeFile(SAIDA, JSON.stringify(saida) + '\n');
console.log(`Pronto: ${semestres[0]} a ${semestres.at(-1)} → dados/seguranca/brasil-prisoes.json`);
