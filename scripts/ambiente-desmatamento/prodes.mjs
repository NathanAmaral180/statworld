// Desmatamento do PRODES (INPE). Duas partes que nunca se somam:
// 1) Amazônia Legal: a taxa oficial por estado, 1988 até o último ano (o mais recente pode ser estimativa);
// 2) outros biomas: soma da área dos polígonos por estado e ano, do servidor de mapas do TerraBrasilis.
// O ano do PRODES vai de agosto do ano anterior a julho. Antes de 2013, os biomas vêm em blocos de vários anos.
// Saída: dados/ambiente/brasil-desmatamento.json. Como rodar: node scripts/ambiente-desmatamento/prodes.mjs (LEIA-ME ao lado).
import { execFile } from 'node:child_process';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const rodar = promisify(execFile);
const ANO = Number(process.env.ANO || 2026); // último ano do arquivo de taxas (rates<ANO>.json)
// Anos da taxa que ainda são estimativa (nota técnica do INPE). Tirar quando sair o valor consolidado.
const ESTIMATIVA = [2026];
const TAXAS = `https://terrabrasilis.dpi.inpe.br/app/prodes/dashboard/deforestation/files/rates${ANO}.json`;
const WFS = 'https://terrabrasilis.dpi.inpe.br/geoserver/ows';
const PASTA = join(tmpdir(), 'statworld-prodes');
const SAIDA = new URL('../../dados/ambiente/brasil-desmatamento.json', import.meta.url);
const PAGINA = 50000; // o servidor não manda mais que isto por resposta
const BIOMAS = { cerrado: 'Cerrado', caatinga: 'Caatinga', 'mata-atlantica': 'Mata Atlântica', pampa: 'Pampa', pantanal: 'Pantanal' };
// Código interno do arquivo de taxas → estado. Conferido com a tabela oficial de 1988 (AC 620, AM 1.510, … TO 1.650).
const LOI = { 18278: 'AC', 18279: 'AM', 18282: 'AP', 18288: 'MA', 18285: 'MT', 18281: 'PA', 18277: 'RO', 18280: 'RR', 18283: 'TO' };
const CONFERE_1988 = { AC: 620, AM: 1510, AP: 60, MA: 2450, MT: 5140, PA: 6990, RO: 2340, RR: 290, TO: 1650 };
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

// O certificado do INPE não é aceito pelo Node: download pelo curl. Guardado 7 dias (baixar tudo de novo demora).
async function baixar(url, destino, ok) {
  try { const s = await stat(destino); if (Date.now() - s.mtimeMs < 7 * 864e5) return readFile(destino, 'utf8'); } catch {}
  for (let t = 1; ; t++) {
    try {
      await rodar('curl', ['-skf', '--compressed', '--max-time', '240', '-o', destino + '.parte', url]);
      let txt = await readFile(destino + '.parte', 'utf8');
      // Às vezes (no Pampa, sempre) vem junto o contorno de cada polígono, entre aspas: não serve aqui e é jogado fora.
      if (destino.endsWith('.csv')) { txt = txt.replace(/"[^"]*"/g, ''); await writeFile(destino + '.parte', txt); }
      if (!ok(txt)) throw new Error('resposta inesperada');
      await rename(destino + '.parte', destino); return txt;
    } catch (e) { if (t >= 5) throw new Error(`Não consegui baixar ${url}: ${e.message}`); await new Promise((r) => setTimeout(r, 5000 * t)); }
  }
}

await mkdir(PASTA, { recursive: true });
// 1) Amazônia Legal.
const taxas = JSON.parse(await baixar(TAXAS, join(PASTA, `rates${ANO}.json`), (t) => t.includes('deforestation_rates')));
const anos = [], porUF = Object.fromEntries(Object.values(LOI).map((u) => [u, []])), total = [];
for (const p of taxas.periods) {
  anos.push(p.endDate.year);
  let s = 0; const visto = new Set();
  for (const f of p.features) {
    const uf = LOI[f.loiname]; if (!uf) throw new Error(`Estado desconhecido no arquivo de taxas: ${f.loiname}`);
    const a = f.areas.find((x) => x.type === 1)?.area ?? null;
    porUF[uf].push(a); visto.add(uf); s += a ?? 0;
  }
  for (const uf of Object.values(LOI)) if (!visto.has(uf)) porUF[uf].push(null);
  total.push(Math.round(s * 100) / 100);
}
for (const [uf, v] of Object.entries(CONFERE_1988)) if (porUF[uf][0] !== v) throw new Error(`Conferência falhou: ${uf} em 1988 deu ${porUF[uf][0]}, esperado ${v}.`);

// 2) Outros biomas.
const geo = JSON.parse(await readFile(new URL('../../dados/geo/brasil-estados.json', import.meta.url), 'utf8'));
const siglas = new Map(geo.unidades.flatMap((u) => [[norm(u.nome), u.sigla], [u.sigla, u.sigla]]));
// O servidor às vezes devolve uma página com outras colunas (pedidos ao mesmo tempo se misturam): só vale a que tem
// as três colunas e todas as linhas do ano pedido; a errada é pedida de novo.
function paginaCerta(txt, ano) {
  const linhas = txt.split(/\r?\n/).filter(Boolean), cab = linhas[0]?.split(',') ?? [], i = cab.indexOf('year');
  return cab[0] === 'FID' && i > 0 && cab.includes('state') && cab.includes('area_km') && linhas.slice(1).every((l) => { const c = l.split(','); return c.length === cab.length && c[i] === String(ano); });
}
async function bioma(id) {
  const porAno = {}; // ano → { uf: km² }, n
  const contas = {};
  for (let ano = 2000; ano <= ANO; ano++) {
    for (let ini = 0; ; ini += PAGINA) {
      const url = `${WFS}?service=WFS&version=1.0.0&request=GetFeature&outputFormat=csv&propertyName=state,year,area_km&typeName=prodes-${id}-nb:yearly_deforestation&CQL_FILTER=year=${ano}&maxFeatures=${PAGINA}&startIndex=${ini}`;
      const linhas = (await baixar(url, join(PASTA, `${id}-${ano}-${ini}.csv`), (t) => paginaCerta(t, ano))).split(/\r?\n/).filter(Boolean);
      const cab = linhas.shift().split(','); const iU = cab.indexOf('state'), iA = cab.indexOf('area_km'), iY = cab.indexOf('year');
      for (const l of linhas) {
        const c = l.split(','); if (Number(c[iY]) !== ano) throw new Error(`${id}: linha do ano ${c[iY]} no pedido de ${ano}`);
        // Alguns polígonos vêm sem estado no arquivo do INPE: contam no bioma, mas em nenhum estado.
        const uf = c[iU].trim() === '' ? 'SEM' : siglas.get(norm(c[iU])); if (!uf) throw new Error(`${id}: estado desconhecido "${c[iU]}"`);
        const a = Number(c[iA]); if (!Number.isFinite(a)) throw new Error(`${id}: área inválida em ${l}`);
        (porAno[ano] ??= {})[uf] = (porAno[ano][uf] ?? 0) + a;
      }
      contas[ano] = (contas[ano] ?? 0) + linhas.length;
      if (linhas.length < PAGINA) break;
    }
  }
  // O número de polígonos tem de ser o mesmo que o servidor informa (nenhuma página faltando ou repetida).
  const baixados = Object.values(contas).reduce((a, b) => a + b, 0);
  const aviso = await baixar(`${WFS}?service=WFS&version=2.0.0&request=GetFeature&typeNames=prodes-${id}-nb:yearly_deforestation&resultType=hits`, join(PASTA, `${id}-conta.xml`), (t) => t.includes('numberMatched'));
  const esperado = Number(aviso.match(/numberMatched="(\d+)"/)?.[1]);
  if (esperado !== baixados) throw new Error(`Conferência falhou: ${BIOMAS[id]} tem ${esperado} polígonos no INPE e baixei ${baixados}.`);
  // Blocos: ano sem imagem (nenhum ou quase nenhum polígono) entra no bloco que fecha no ano seguinte com imagem.
  const cheios = Object.values(contas).filter((n) => n > 0).sort((a, b) => a - b); const med = cheios[Math.floor(cheios.length / 2)];
  // A base do PRODES é o mapa do ano 2000: o primeiro bloco começa em 2001.
  // (no Pampa, um polígono solto vem com o ano 2000: ele entra no primeiro bloco, sem esticar o bloco).
  const inicio = contas[2000] >= med * 0.02 ? 2000 : 2001;
  const blocos = []; let de = null, ac = inicio === 2001 ? { ...(porAno[2000] ?? {}) } : {};
  const ultimo = Math.max(...Object.keys(contas).map(Number).filter((a) => contas[a] >= med * 0.02));
  for (let ano = inicio; ano <= ultimo; ano++) {
    de ??= ano; for (const [u, v] of Object.entries(porAno[ano] ?? {})) ac[u] = (ac[u] ?? 0) + v;
    if (contas[ano] >= med * 0.02) {
      const uf = Object.fromEntries(Object.entries(ac).map(([u, v]) => [u, Math.round(v * 100) / 100]));
      blocos.push({ de, ate: ano, km2: Math.round(Object.values(ac).reduce((a, b) => a + b, 0) * 100) / 100, poligonos: contas[ano], porUF: uf });
      de = null; ac = {};
    }
  }
  const sem = blocos.reduce((s, b) => s + (b.porUF.SEM ?? 0), 0), tudo = blocos.reduce((s, b) => s + b.km2, 0);
  if (sem > tudo * 0.01) throw new Error(`${BIOMAS[id]}: ${sem} km² sem estado, mais de 1% do total.`);
  console.log(`${BIOMAS[id]}: ${Object.values(contas).reduce((a, b) => a + b, 0)} polígonos; ${blocos.map((b) => `${b.de === b.ate ? b.ate : b.de + '–' + b.ate}: ${b.km2}`).join(' | ')}`);
  return { nome: BIOMAS[id], blocos };
}
// No máximo 2 biomas ao mesmo tempo, para não pesar no servidor do INPE.
const fila = (process.env.BIOMAS ?? Object.keys(BIOMAS).join(',')).split(','), biomas = {};
await Promise.all(Array.from({ length: 2 }, async () => { while (fila.length) { const id = fila.shift(); biomas[id] = await bioma(id); } }));
if (process.env.BIOMAS) { console.log('Só baixei os biomas pedidos; o arquivo de dados não foi gravado.'); process.exit(0); }

// Conferência: o INPE publica 5.516,69 km² para o Cerrado em 2026 (página de notas, vista em 18 dez 2026).
const c26 = biomas.cerrado.blocos.find((b) => b.ate === 2026)?.km2;
if (c26 == null || Math.abs(c26 - 5516.69) > 60) throw new Error(`Conferência falhou: Cerrado 2026 deu ${c26} km², o INPE publica 5.516,69.`);

await mkdir(new URL('../../dados/ambiente/', import.meta.url), { recursive: true });
await writeFile(SAIDA, JSON.stringify({
  _explicacao: 'PRODES, km². O ano vai de agosto do ano anterior a julho. amazoniaLegal: taxa oficial por estado (porUF segue a ordem de "anos"); anos em "estimativa" ainda não são o valor fechado. biomas: soma da área dos polígonos, em blocos (de–ate; antes de 2013 muitos juntam vários anos). As duas partes não se somam. porUF.SEM = polígonos que vieram sem estado. null = sem dado. Gerado por scripts/ambiente-desmatamento/prodes.mjs. Não edite à mão.',
  baixadoEm: new Date().toLocaleDateString('sv-SE'),
  fonte: { nome: 'INPE, PRODES', publicacao: 'Taxas anuais da Amazônia Legal e incrementos por bioma (TerraBrasilis)', url: 'https://terrabrasilis.dpi.inpe.br/', licenca: 'CC BY-SA 4.0' },
  amazoniaLegal: { anos, estimativa: ESTIMATIVA.filter((a) => anos.includes(a)), total, porUF },
  biomas: Object.fromEntries(Object.keys(BIOMAS).map((k) => [k, biomas[k]])),
}) + '\n');
console.log(`Pronto: Amazônia Legal ${anos[0]}–${anos.at(-1)} (${total.at(-1)} km²) e ${Object.keys(biomas).length} biomas → dados/ambiente/brasil-desmatamento.json`);
