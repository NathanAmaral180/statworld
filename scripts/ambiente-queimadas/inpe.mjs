// Focos de calor do Programa Queimadas (INPE), só do satélite de referência (AQUA, passagem da tarde), de 2003 até hoje.
// Anos fechados: arquivos anuais "focos_br_ref_AAAA.zip". Ano atual: arquivos mensais, que misturam vários satélites:
// aqui só entra o AQUA_M-T, o mesmo do arquivo anual (conferido em dez/2025: 10.669 nos dois).
// Foco = um ponto quente visto pelo satélite. Não é um incêndio nem área queimada.
// Saída: dados/ambiente/brasil-queimadas.json. Como rodar: node scripts/ambiente-queimadas/inpe.mjs (LEIA-ME ao lado).
import { execFileSync } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sevenBin from '7zip-bin';

const BASE = 'https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv';
const PRIMEIRO = 2003; // primeiro ano completo do satélite de referência
const PASTA = join(tmpdir(), 'statworld-queimadas');
const SAIDA = new URL('../../dados/ambiente/brasil-queimadas.json', import.meta.url);
const REFERENCIA = 'AQUA_M-T';
const ANOS_MUN = 5; // municípios: últimos anos completos + ano atual
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

// O certificado do servidor do INPE não é aceito pelo Node: o download é feito pelo curl, como no INEP.
async function baixar(url, destino, dias) {
  try { const s = await stat(destino); if (s.size > 500 && Date.now() - s.mtimeMs < dias * 864e5) return; } catch {}
  for (let t = 1; ; t++) {
    try { execFileSync('curl', ['-skf', '--max-time', '600', '-o', destino, url], { stdio: 'ignore' }); return; }
    catch { if (t >= 4) throw new Error(`Não consegui baixar ${url}`); await new Promise((r) => setTimeout(r, 4000 * t)); }
  }
}
async function* linhasCsv(arquivo) {
  let cab = null;
  for await (const l of createInterface({ input: createReadStream(arquivo, 'utf8'), crlfDelay: Infinity })) {
    if (!l) continue;
    const c = l.split(',');
    if (!cab) { cab = c.map((x) => x.replace(/^\uFEFF/, '').replace(/"/g, '').trim()); yield cab; continue; }
    yield c;
  }
}

await mkdir(PASTA, { recursive: true });
// Estados e municípios: dos arquivos que já temos (código do IBGE).
const geo = JSON.parse(await readFile(new URL('../../dados/geo/brasil-estados.json', import.meta.url), 'utf8'));
const unidades = geo.unidades ?? geo.estados;
const ufPorNome = new Map(unidades.map((u) => [norm(u.nome), u.sigla]));
const ufPorCodigo = new Map(unidades.map((u) => [String(u.codigo), u.sigla]));

const anoAtual = new Date().getFullYear();
const porUF = {}, porBioma = {}, porMunicipio = {};
let ultimaData = null, fora = 0;
const codPorNome = new Map(); // UF|nome → código, aprendido nos arquivos mensais (que trazem o código do IBGE)
const nomes = {};
// Cidades sem foco no ano atual não aparecem nos mensais: os nomes delas vêm da lista do IBGE.
for (let k = 1; ; k++) {
  try {
    const r = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios'); if (!r.ok) throw new Error(`HTTP ${r.status}`);
    for (const x of await r.json()) { nomes[x.id] = x.nome; const uf = ufPorCodigo.get(String(x.id).slice(0, 2)); if (uf) codPorNome.set(`${uf}|${norm(x.nome)}`, String(x.id)); }
    break;
  } catch (e) { if (k >= 5) throw new Error(`Não consegui a lista de municípios do IBGE: ${e.message}`); await new Promise((r) => setTimeout(r, 5000 * k)); }
}
const pendentes = []; // [uf|nome, ano] dos arquivos anuais, resolvidos no fim
const add = (o, k, ano, m) => { ((o[k] ??= {})[ano] ??= Array(12).fill(0))[m - 1]++; };

// 1) Ano atual, mês a mês.
let mesesAtual = 0;
for (let m = 1; m <= 12; m++) {
  if (anoAtual === new Date().getFullYear() && m > new Date().getMonth() + 1) break;
  const mm = String(m).padStart(2, '0'), arq = join(PASTA, `mensal-${anoAtual}${mm}.csv`);
  await baixar(`${BASE}/mensal/Brasil/focos_mensal_br_${anoAtual}${mm}.csv`, arq, m >= new Date().getMonth() ? 0.5 : 60);
  let i = null, n = 0;
  for await (const c of linhasCsv(arq)) {
    if (!i) { i = Object.fromEntries(c.map((x, k) => [x, k])); for (const k of ['data_hora_gmt', 'satelite', 'municipio', 'estado', 'municipio_id', 'bioma']) if (i[k] == null) throw new Error(`Mensal ${mm}: não achei a coluna ${k}.`); continue; }
    const cod = c[i.municipio_id], uf = ufPorCodigo.get(cod?.slice(0, 2)) ?? ufPorNome.get(norm(c[i.estado] ?? ''));
    if (uf && /^\d{7}$/.test(cod)) codPorNome.set(`${uf}|${norm(c[i.municipio])}`, cod);
    if (c[i.satelite] !== REFERENCIA) continue;
    if (!uf) { fora++; continue; }
    n++; add(porUF, uf, anoAtual, m); add(porBioma, c[i.bioma] || 'Sem bioma', anoAtual, m);
    (porMunicipio[cod] ??= {})[anoAtual] = (porMunicipio[cod][anoAtual] ?? 0) + 1;
    const d = c[i.data_hora_gmt].slice(0, 10); if (!ultimaData || d > ultimaData) ultimaData = d;
  }
  if (n) mesesAtual = m;
  console.log(`${anoAtual}-${mm}: ${n} focos de referência`);
}

// 2) Anos fechados.
const anos = [];
for (let ano = PRIMEIRO; ano < anoAtual; ano++) {
  const pasta = join(PASTA, String(ano)), zip = join(PASTA, `ref-${ano}.zip`);
  await baixar(`${BASE}/anual/Brasil_sat_ref/focos_br_ref_${ano}.zip`, zip, ano >= anoAtual - 2 ? 7 : 365);
  await mkdir(pasta, { recursive: true });
  execFileSync(sevenBin.path7za, ['x', '-y', `-o${pasta}`, zip], { stdio: 'ignore' });
  // O nome e a pasta dentro do zip mudam de ano para ano.
  const csv = (await readdir(pasta, { recursive: true })).find((f) => /\.csv$/i.test(f));
  if (!csv) throw new Error(`O arquivo de ${ano} não tem CSV dentro.`);
  let i = null, n = 0;
  for await (const c of linhasCsv(join(pasta, csv))) {
    if (!i) { i = Object.fromEntries(c.map((x, k) => [x, k])); for (const k of ['data_pas', 'estado', 'municipio', 'bioma']) if (i[k] == null) throw new Error(`${ano}: não achei a coluna ${k}.`); continue; }
    const uf = ufPorNome.get(norm(c[i.estado] ?? '')), m = Number(c[i.data_pas]?.slice(5, 7));
    if (!uf || !(m >= 1 && m <= 12)) { fora++; continue; }
    n++; add(porUF, uf, ano, m); add(porBioma, c[i.bioma] || 'Sem bioma', ano, m);
    if (ano >= anoAtual - ANOS_MUN) pendentes.push([`${uf}|${norm(c[i.municipio])}`, ano]);
  }
  anos.push(ano);
  console.log(`${ano}: ${n} focos`);
}
const semCodigo = {};
for (const [k, ano] of pendentes) {
  const cod = codPorNome.get(k);
  if (!cod) { semCodigo[k] = (semCodigo[k] ?? 0) + 1; continue; }
  (porMunicipio[cod] ??= {})[ano] = (porMunicipio[cod][ano] ?? 0) + 1;
}

// Conferência: totais que o INPE publica e que foram conferidos à mão em 18 dez 2026.
const total = (ano) => Object.values(porUF).reduce((s, u) => s + (u[ano]?.reduce((a, b) => a + b, 0) ?? 0), 0);
if (total(2025) !== 136393) throw new Error(`Conferência falhou: 2025 deu ${total(2025)} focos, esperado 136.393.`);
const perdidos = Object.values(semCodigo).reduce((a, b) => a + b, 0);
if (perdidos > pendentes.length * 0.01) throw new Error(`${perdidos} focos sem município: ${Object.keys(semCodigo).slice(0, 20).join(', ')}`);
if (fora) console.log(`Aviso: ${fora} linhas sem estado reconhecido ficaram de fora.`);
if (perdidos) console.log(`Aviso: ${perdidos} focos sem código do IBGE (ficam só no estado): ${Object.entries(semCodigo).map(([k, v]) => `${k} (${v})`).join(', ')}`);

if (Object.keys(nomes).length < 5570) throw new Error(`A lista do IBGE veio com ${Object.keys(nomes).length} municípios.`);
await writeFile(new URL('../../dados/geo/brasil-municipios-nomes.json', import.meta.url), JSON.stringify({
  _explicacao: 'Nome de cada município do Brasil pelo código do IBGE. Gerado por scripts/ambiente-queimadas/inpe.mjs. Não edite à mão.',
  baixadoEm: new Date().toLocaleDateString('sv-SE'),
  fonte: { nome: 'IBGE', publicacao: 'API de localidades', url: 'https://servicodados.ibge.gov.br/api/docs/localidades' }, nomes,
}) + '\n');
await mkdir(new URL('../../dados/ambiente/', import.meta.url), { recursive: true });
await writeFile(SAIDA, JSON.stringify({
  _explicacao: 'Focos de calor do satélite de referência (AQUA, passagem da tarde). porUF e porBioma: 12 meses por ano. O ano atual vai até "ultimaData"; meses depois disso aparecem como 0 e não devem ser lidos como zero: use "mesesAtual". porMunicipio: total por ano (código do IBGE); município ausente num ano = nenhum foco (zero de verdade). Foco não é incêndio nem área queimada. Gerado por scripts/ambiente-queimadas/inpe.mjs. Não edite à mão.',
  baixadoEm: new Date().toLocaleDateString('sv-SE'),
  fonte: { nome: 'INPE, Programa Queimadas', publicacao: 'Focos de calor, satélite de referência (AQUA, passagem da tarde)', url: 'https://terrabrasilis.dpi.inpe.br/queimadas/portal/' },
  anos, anoAtual, mesesAtual, ultimaData,
  anosMunicipio: [...anos.filter((a) => a >= anoAtual - ANOS_MUN), anoAtual],
  porUF, porBioma, porMunicipio,
}) + '\n');
console.log(`Pronto: ${anos[0]}–${anos.at(-1)} + ${anoAtual} até ${ultimaData} (${total(anoAtual)} focos) → dados/ambiente/brasil-queimadas.json`);
