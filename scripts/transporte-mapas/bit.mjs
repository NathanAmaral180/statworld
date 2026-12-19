// Traçados e pontos oficiais do transporte (Ministério dos Transportes, Base de Informações de Transportes, "Base-GEO"):
// rodovias federais do SNV (trechos do DNIT), aeródromos públicos, portos e terminais, hidrovias.
// Lê os shapefiles (desenho .shp + tabela .dbf), simplifica as linhas para o mapa do país e grava em GeoJSON.
// Saída em dados/infraestrutura/: brasil-rodovias.json, brasil-aerodromos.json, brasil-portos.json, brasil-hidrovias.json.
// As ferrovias têm script próprio (scripts/ferrovias/). Como rodar: node scripts/transporte-mapas/bit.mjs (LEIA-ME ao lado).
import { execFileSync } from 'node:child_process';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const sete = createRequire(import.meta.url)('7zip-bin');

const PASTA_API = 'https://www.gov.br/transportes/++api++/pt-br/assuntos/dados-de-transportes/bit/Base-GEO?b_size=200&metadata_fields=modified';
const PAGINA = 'https://www.gov.br/transportes/pt-br/assuntos/dados-de-transportes/bit/bit-mapas';
const ARQ = (n) => `https://www.gov.br/transportes/pt-br/assuntos/dados-de-transportes/bit/Base-GEO/${n}/@@download/file`;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130 Safari/537.36'; // o gov.br recusa pedidos sem nome de navegador
const TOLERANCIA = 0.002; // graus (~200 m)
// Arquivo de cada base: o mais novo da pasta cujo título começa assim (a pasta tem versões de 2023 e de 2024).
const BASES = { rodovias: /^Rodovi/i, aerodromos: /^Aeroporto/i, portos: /^Portu/i, hidrovias: /^Hidrovi/i };
const UFS = { Acre: 'AC', Alagoas: 'AL', Amapá: 'AP', Amazonas: 'AM', Bahia: 'BA', Ceará: 'CE', 'Distrito Federal': 'DF', 'Espírito Santo': 'ES', Goiás: 'GO', Maranhão: 'MA', 'Mato Grosso': 'MT', 'Mato Grosso do Sul': 'MS', 'Minas Gerais': 'MG', Pará: 'PA', Paraíba: 'PB', Paraná: 'PR', Pernambuco: 'PE', Piauí: 'PI', 'Rio de Janeiro': 'RJ', 'Rio Grande do Norte': 'RN', 'Rio Grande do Sul': 'RS', Rondônia: 'RO', Roraima: 'RR', 'Santa Catarina': 'SC', 'São Paulo': 'SP', Sergipe: 'SE', Tocantins: 'TO' };

// ---------- leitura de shapefile ----------
function lerDbf(buf) {
  const n = buf.readUInt32LE(4), tamCab = buf.readUInt16LE(8), tamReg = buf.readUInt16LE(10);
  const campos = []; for (let o = 32; buf[o] !== 0x0d; o += 32) campos.push({ nome: buf.subarray(o, o + 11).toString('utf8').replace(/\0.*$/, ''), tam: buf[o + 16] });
  const regs = [];
  for (let i = 0; i < n; i++) { let p = tamCab + i * tamReg + 1; const r = {}; for (const c of campos) { r[c.nome] = buf.subarray(p, p + c.tam).toString('utf8').trim(); p += c.tam; } regs.push(r); }
  return regs;
}
function lerShp(buf) {
  const geo = [];
  for (let o = 100; o < buf.length; ) {
    const tam = buf.readInt32BE(o + 4) * 2, c = o + 8, tipo = buf.readInt32LE(c);
    if (tipo === 1 || tipo === 11 || tipo === 21) geo.push({ ponto: [buf.readDoubleLE(c + 4), buf.readDoubleLE(c + 12)] });
    else if (tipo === 3 || tipo === 13 || tipo === 23) {
      const np = buf.readInt32LE(c + 36), npt = buf.readInt32LE(c + 40);
      const partes = []; for (let k = 0; k < np; k++) partes.push(buf.readInt32LE(c + 44 + 4 * k));
      const p0 = c + 44 + 4 * np, pts = []; for (let k = 0; k < npt; k++) pts.push([buf.readDoubleLE(p0 + 16 * k), buf.readDoubleLE(p0 + 16 * k + 8)]);
      geo.push({ linhas: partes.map((ini, k) => pts.slice(ini, partes[k + 1] ?? npt)) });
    } else geo.push(null);
    o = c + tam;
  }
  return geo;
}
function simplificar(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)]; let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
    const d = dx || dy ? Math.abs(dy * x - dx * y + b[0] * a[1] - b[1] * a[0]) / Math.hypot(dx, dy) : Math.hypot(x - a[0], y - a[1]);
    if (d > max) { max = d; idx = i; }
  }
  return max > tol ? [...simplificar(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplificar(pts.slice(idx), tol)] : [a, b];
}
const r4 = (n) => Math.round(n * 1e4) / 1e4;
const n = (v) => { const x = Number(v); return v === '' || !Number.isFinite(x) ? null : x; };
const linhaGeo = (g) => { const partes = g.linhas.map((p) => simplificar(p, TOLERANCIA).map(([x, y]) => [r4(x), r4(y)])).filter((p) => p.length > 1); return partes.length === 1 ? { type: 'LineString', coordinates: partes[0] } : { type: 'MultiLineString', coordinates: partes }; };

// ---------- quais arquivos ----------
const pasta = join(tmpdir(), 'statworld-bit');
await rm(pasta, { recursive: true, force: true }); await mkdir(pasta, { recursive: true });
const lista = await (await fetch(PASTA_API, { headers: { 'User-Agent': UA, Accept: 'application/json' } })).json();
const itens = (lista.items ?? []).map((i) => ({ arquivo: i['@id'].split('/').pop(), titulo: i.title ?? '', data: i.modified ?? "" }));
async function abrir(chave) {
  const cand = itens.filter((i) => BASES[chave].test(i.titulo) && /\.zip$/i.test(i.arquivo)).sort((a, b) => (a.data < b.data ? 1 : -1));
  if (!cand.length) throw new Error(`Não achei a base de ${chave} na pasta Base-GEO do Ministério.`);
  const { arquivo, data, titulo } = cand[0];
  const dir = join(pasta, chave); await mkdir(dir, { recursive: true });
  const zip = join(dir, arquivo);
  execFileSync('curl', ['-s', '-f', '-L', '-m', '900', '-A', UA, '-o', zip, ARQ(arquivo)]);
  execFileSync(sete.path7za, ['x', zip, `-o${dir}`, '-y'], { stdio: 'ignore' });
  const achar = async (d) => { for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) { const r = await achar(p); if (r) return r; } else if (/\.shp$/i.test(e.name)) return p.slice(0, -4); } return null; };
  const base = await achar(dir); if (!base) throw new Error(`O arquivo ${arquivo} não tem shapefile.`);
  const regs = lerDbf(await readFile(base + '.dbf')), geo = lerShp(await readFile(base + '.shp'));
  if (regs.length !== geo.length) throw new Error(`${chave}: desenho (${geo.length}) e tabela (${regs.length}) não batem.`);
  console.log(`${chave}: ${arquivo} (${titulo}, ${data.slice(0, 10)}), ${regs.length} registros`);
  return { regs, geo, fonte: { nome: 'Ministério dos Transportes, Base de Informações de Transportes (BIT), Base-GEO', publicacao: titulo, arquivo: ARQ(arquivo), url: PAGINA, publicadoEm: data.slice(0, 10), baixadoEm: new Date().toISOString().slice(0, 10) } };
}
const dir = new URL('../../dados/infraestrutura/', import.meta.url); await mkdir(dir, { recursive: true });
const gravar = (nome, o) => writeFile(new URL(nome, dir), JSON.stringify(o));

// ---------- rodovias federais (SNV) ----------
{
  const { regs, geo, fonte } = await abrir('rodovias');
  for (const k of ['vl_br', 'sg_uf', 'sg_legenda', 'ds_legenda', 'vl_extensa', 'ds_jurisdi', 'ds_tipo_ad']) if (!(k in regs[0])) throw new Error(`A tabela de rodovias mudou: falta "${k}".`);
  const feats = [], km = {};
  regs.forEach((r, i) => {
    if (!geo[i]?.linhas) return;
    const ext = n(r.vl_extensa); km[r.ds_legenda] = Math.round(((km[r.ds_legenda] ?? 0) + (ext ?? 0)) * 10) / 10;
    feats.push({ type: 'Feature', properties: { br: r.vl_br, uf: r.sg_uf, situacao: r.sg_legenda || null, situacaoNome: r.ds_legenda || null, administracao: r.ds_tipo_ad || null, jurisdicao: r.ds_jurisdi || null, tipoTrecho: r.nm_tipo_tr || null, de: r.ds_local_i || null, ate: r.ds_local_f || null, kmInicial: n(r.vl_km_inic), kmFinal: n(r.vl_km_fina), km: ext == null ? null : Math.round(ext * 100) / 100, codigo: r.vl_codigo || null, versaoSNV: r.versao_snv || null, estadualPorCima: r.sup_est_co || null }, geometry: linhaGeo(geo[i]) });
  });
  const total = Object.entries(km).filter(([k]) => !/planejad/i.test(k)).reduce((a, [, b]) => a + b, 0); // sem as planejadas
  if (total < 60000 || total > 110000) throw new Error(`Conferência falhou: ${Math.round(total)} km de rodovias federais existentes.`);
  await gravar('brasil-rodovias.json', { _explicacao: 'Rodovias federais (BRs) do Sistema Nacional de Viação, trecho por trecho (GeoJSON, graus, SIRGAS 2000). situacao = legenda do SNV (DUP duplicada, PAV pavimentada, EOD/EOP em obras, IMP implantada, LEN leito natural, PLA planejada…; ver situacaoNome). administracao diz se o trecho é federal, concedido ou delegado. estadualPorCima = superfície da estrada estadual que já existe no traçado da BR (PAV, DUP, IMP, LEN), comum nos trechos "planejados": a estrada existe, só não é federal. Traçado simplificado (~200 m).', fonte, resumoKmPorSituacao: km, type: 'FeatureCollection', features: feats });
  console.log(`  ${feats.length} trechos, ${Math.round(total)} km: ${JSON.stringify(km)}`);
}

// ---------- aeródromos públicos ----------
{
  const { regs, geo, fonte } = await abrir('aerodromos');
  const campo = (r, re) => r[Object.keys(r).find((k) => re.test(k))] ?? '';
  const feats = regs.map((r, i) => geo[i]?.ponto && ({ type: 'Feature', properties: { codigo: campo(r, /^c.digooac/i) || null, nome: r.nome || null, municipio: campo(r, /^munic/i) || null, uf: UFS[r.uf] ?? r.uf ?? null, situacao: campo(r, /^situa/i) || null, pistaM: n(r.compriment), superficie: campo(r, /^superf/i) || null }, geometry: { type: 'Point', coordinates: geo[i].ponto.map(r4) } })).filter(Boolean);
  if (feats.length < 300) throw new Error(`Só ${feats.length} aeródromos.`);
  await gravar('brasil-aerodromos.json', { _explicacao: 'Aeródromos públicos (pontos), com o código ICAO (o mesmo dos dados de passageiros da ANAC, em dados/transporte/brasil-aeroportos.json), município, estado, situação no cadastro e comprimento da pista principal em metros.', fonte, type: 'FeatureCollection', features: feats });
  console.log(`  ${feats.length} aeródromos`);
}

// ---------- portos e terminais (só os do Brasil) ----------
{
  const { regs, geo, fonte } = await abrir('portos');
  const feats = regs.map((r, i) => geo[i]?.ponto && r.cdbigrama === 'BR' && ({ type: 'Feature', properties: { codigo: r.cdi_tuaria || null, nome: r.nome || null, tipo: r.tipo || null, situacao: r.situacao || null, companhia: r.companhia || null, municipio: r.cidade || null, codigoMunicipio: /^BR\d{6}$/.test(r.idcidade) ? r.idcidade.slice(2) : null, uf: r.estado || null, regiaoHidrografica: r.reg_rafica || null, localizacao: r.loc_izacao || null }, geometry: { type: 'Point', coordinates: geo[i].ponto.map(r4) } })).filter(Boolean);
  if (feats.length < 100) throw new Error(`Só ${feats.length} portos do Brasil.`);
  const tipos = {}; for (const f of feats) tipos[f.properties.tipo] = (tipos[f.properties.tipo] ?? 0) + 1;
  await gravar('brasil-portos.json', { _explicacao: 'Portos e terminais aquaviários do Brasil (pontos): tipo (Porto Organizado, Terminal de Uso Privado, Estação de Transbordo de Carga, Instalação Portuária de Turismo, pequeno porte…), situação, empresa, município (codigoMunicipio = 6 primeiros dígitos do código do IBGE).', fonte, contagemPorTipo: tipos, type: 'FeatureCollection', features: feats });
  console.log(`  ${feats.length} portos e terminais: ${JSON.stringify(tipos)}`);
}

// ---------- hidrovias ----------
{
  const { regs, geo, fonte } = await abrir('hidrovias');
  const km = {};
  const feats = regs.map((r, i) => { if (!geo[i]?.linhas) return null; const ext = n(r.extensao); km[r.cla_icacao] = Math.round(((km[r.cla_icacao] ?? 0) + (ext ?? 0)) * 10) / 10; return { type: 'Feature', properties: { nome: r.nome || null, rio: r.nome_rio || null, classificacao: r.cla_icacao || null, km: ext == null ? null : Math.round(ext * 100) / 100, regiaoHidrografica: r.reg_rafica || null }, geometry: linhaGeo(geo[i]) }; }).filter(Boolean);
  await gravar('brasil-hidrovias.json', { _explicacao: 'Hidrovias (linhas), com a classificação da ANTAQ (navegável, navegação inexpressiva…) e a extensão em km. Traçado simplificado (~200 m).', fonte, resumoKmPorClassificacao: km, type: 'FeatureCollection', features: feats });
  console.log(`  ${feats.length} trechos de hidrovia: ${JSON.stringify(km)}`);
}
await rm(pasta, { recursive: true, force: true });
console.log('Pronto → dados/infraestrutura/');
