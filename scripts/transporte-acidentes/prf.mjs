// Acidentes nas rodovias federais, da Polícia Rodoviária Federal (PRF, dados abertos "agrupados por ocorrência",
// um arquivo por ano, publicados no Google Drive a partir da página da PRF). Soma por estado, município (código do IBGE),
// BR, trecho de 10 km, causa, tipo, hora e dia da semana, e mês a mês (para o ano atual se desenhar).
// Só rodovias federais e só o que a PRF atendeu. Mortos = no local, como a PRF registra.
// Saída: dados/transporte/brasil-acidentes-brs.json. Como rodar: node scripts/transporte-acidentes/prf.mjs (LEIA-ME ao lado).
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sevenBin from '7zip-bin';

const PAGINA = 'https://www.gov.br/prf/pt-br/acesso-a-informacao/dados-abertos/dados-abertos-da-prf';
const PRIMEIRO = Number(process.env.PRIMEIRO || 2017);
const PASTA = join(tmpdir(), 'statworld-prf');
const SAIDA = new URL('../../dados/transporte/brasil-acidentes-brs.json', import.meta.url);
const ANOS_TRECHOS = 5; // trechos de 10 km: soma dos últimos 5 anos completos
const UA = { 'User-Agent': 'Mozilla/5.0' };

function lerCsv(s) {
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
  return linhas.filter((l) => l.length > 5);
}
const num = (v) => { if (v == null || v === '' || v === 'NA') return 0; const x = Number(String(v).replace(',', '.')); return Number.isFinite(x) ? x : 0; };
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
// Nomes da PRF que não batem com o IBGE (UF|nome PRF → nome IBGE). Completar se o script avisar.
const APELIDOS = {
  'SP|SAO LUIS DO PARAITINGA': 'SAO LUIZ DO PARAITINGA',
  'RN|ASSU': 'ACU',
  'PB|SAO DOMINGOS DE POMBAL': 'SAO DOMINGOS',
  'MG|SAO TOME DAS LETRAS': 'SAO THOME DAS LETRAS',
  'TO|SAO VALERIO DA NATIVIDADE': 'SAO VALERIO',
  'PE|BELEM DE SAO FRANCISCO': 'BELEM DO SAO FRANCISCO',
  'PE|LAGOA DO ITAENGA': 'LAGOA DE ITAENGA',
  'MS|BATAIPORA': 'BATAYPORA',
  'RJ|PARATI': 'PARATY',
  'BA|SANTA TERESINHA': 'SANTA TERESINHA',
  'PA|ELDORADO DOS CARAJAS': 'ELDORADO DO CARAJAS',
  'SE|AMPARO DE SAO FRANCISCO': 'AMPARO DO SAO FRANCISCO',
  'SC|PRESIDENTE CASTELO BRANCO': 'PRESIDENTE CASTELLO BRANCO',
  'RS|SANTANA DO LIVRAMENTO': 'SANT ANA DO LIVRAMENTO',
  'MG|SAO JOAO DEL REI': 'SAO JOAO DEL REI',
  'PR|MUNHOZ DE MELLO': 'MUNHOZ DE MELO',
};

async function pedirTexto(url) {
  for (let t = 1; ; t++) {
    try { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return await r.text(); }
    catch (e) { if (t >= 4) throw new Error(`Não consegui abrir ${url}: ${e.message}`); await new Promise((r) => setTimeout(r, 3000 * t)); }
  }
}
// Arquivo de um ano: zip no Google Drive → CSV (latin1) numa pasta temporária, guardado 2 dias (o ano atual muda).
async function csvDoAno(ano, id) {
  const pasta = join(PASTA, String(ano)); await mkdir(pasta, { recursive: true });
  const zip = join(pasta, 'arquivo.zip');
  let velho = true; try { const s = await stat(zip); velho = Date.now() - s.mtimeMs > 2 * 864e5 || s.size < 1e5; } catch {}
  if (velho) {
    for (let t = 1; ; t++) {
      try {
        const r = await fetch(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`, { headers: UA });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const b = Buffer.from(await r.arrayBuffer());
        if (b.subarray(0, 2).toString() !== 'PK') throw new Error('o Google Drive não devolveu um arquivo zip');
        await writeFile(zip, b); break;
      } catch (e) { if (t >= 4) throw new Error(`Não consegui baixar o arquivo de ${ano}: ${e.message}`); await new Promise((r) => setTimeout(r, 4000 * t)); }
    }
    execFileSync(sevenBin.path7za, ['x', '-y', `-o${pasta}`, zip], { stdio: 'ignore' });
  }
  const csv = (await readdir(pasta)).find((f) => /\.csv$/i.test(f));
  if (!csv) throw new Error(`O arquivo de ${ano} não tem CSV dentro.`);
  return readFile(join(pasta, csv), 'latin1');
}

await mkdir(PASTA, { recursive: true });
const html = await pedirTexto(PAGINA);
// Cada link "Baixar planilha" vem logo depois do nome do documento, ex.: "Documento CSV de Acidentes 2025 (Agrupados por ocorrência)".
const ids = {};
for (const m of html.matchAll(/<a [^>]*href="https:\/\/drive\.google\.com\/file\/d\/([^/"]+)[^"]*"[^>]*>\s*Baixar planilh/g)) {
  const antes = html.slice(Math.max(0, m.index - 600), m.index).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ');
  const r = antes.match(/Acidentes (\d{4}) \(Agrupados por ocorr[^)]*\)\s*$/);
  if (r && !ids[r[1]]) ids[r[1]] = m[1];
}
const anoAtual = new Date().getFullYear();
const anos = Object.keys(ids).map(Number).filter((a) => a >= PRIMEIRO && a <= anoAtual).sort();
if (anos.length < 5) throw new Error(`Achei só ${anos.length} anos na página da PRF: o formato da página mudou.`);

// Municípios do IBGE para trocar "UF + nome" pelo código.
const ibge = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios', { headers: UA })).json();
const codigo = new Map(ibge.map((m) => [`${m.microrregiao?.mesorregiao?.UF?.sigla ?? m['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla}|${norm(m.nome)}`, String(m.id)]));
const semCodigo = new Set();

const vazio = () => ({ acidentes: 0, comMortos: 0, mortos: 0, feridos: 0, feridosGraves: 0 });
const soma = (o, f, mortos, feridos, graves) => { o.acidentes++; if (mortos > 0) o.comMortos++; o.mortos += mortos; o.feridos += feridos; o.feridosGraves += graves; };
const porUF = {}, porMun = {}, porBR = {}, causas = {}, tipos = {}, mes = {}, horaDia = {}, trechos = {};
let ultimaData = null;
const anosCompletos = anos.filter((a) => a < anoAtual);
const anosTrechos = anosCompletos.slice(-ANOS_TRECHOS);

for (const ano of anos) {
  const [cab, ...linhas] = lerCsv(await csvDoAno(ano, ids[ano]));
  const i = Object.fromEntries(cab.map((c, k) => [c.trim(), k]));
  for (const k of ['data_inversa', 'horario', 'uf', 'br', 'km', 'municipio', 'causa_acidente', 'tipo_acidente', 'mortos', 'feridos_leves', 'feridos_graves', 'dia_semana']) if (i[k] == null) throw new Error(`${ano}: não achei a coluna "${k}".`);
  for (const l of linhas) {
    const uf = l[i.uf]; if (!/^[A-Z]{2}$/.test(uf)) continue;
    const data = l[i.data_inversa]; const d = /^\d{4}-\d{2}-\d{2}$/.test(data) ? data : data.split('/').reverse().join('-');
    const m = Number(d.slice(5, 7)); if (!(m >= 1 && m <= 12)) continue;
    if (!ultimaData || d > ultimaData) ultimaData = d;
    const mortos = num(l[i.mortos]), graves = num(l[i.feridos_graves]), feridos = num(l[i.feridos_leves]) + graves;
    const add = (obj, ...chaves) => { let o = obj; for (const c of chaves.slice(0, -1)) o = o[c] ??= {}; const last = chaves.at(-1); soma(o[last] ??= vazio(), 0, mortos, feridos, graves); };
    add(porUF, uf, ano);
    const chaveMun = `${uf}|${norm(l[i.municipio])}`;
    const cod = codigo.get(chaveMun) ?? (APELIDOS[chaveMun] ? codigo.get(`${uf}|${APELIDOS[chaveMun]}`) : undefined);
    if (cod) add(porMun, cod, ano); else semCodigo.add(chaveMun);
    const br = String(num(l[i.br])); if (br !== '0') add(porBR, br, ano);
    add(causas, l[i.causa_acidente].trim() || 'Não informada', ano);
    add(tipos, l[i.tipo_acidente].trim() || 'Não informado', ano);
    (mes[ano] ??= Array.from({ length: 12 }, vazio)); soma(mes[ano][m - 1], 0, mortos, feridos, graves);
    if (ano === anosCompletos.at(-1)) { const h = Number(l[i.horario].slice(0, 2)); const dia = l[i.dia_semana].toLowerCase().slice(0, 3); if (h >= 0 && h < 24) add(horaDia, dia, String(h)); }
    if (anosTrechos.includes(ano) && br !== '0') { const km = Math.floor(num(l[i.km]) / 10) * 10; add(trechos, `${br}|${uf}|${km}`, 'total'); }
  }
  console.log(`${ano}: ${linhas.length} acidentes`);
}

// Conferência: a PRF divulgou cerca de 6,1 mil mortos nas BRs em 2024 (anuário). Fora de 4 a 9 mil, algo mudou no arquivo.
const m24 = Object.values(porUF).reduce((t, u) => t + (u[2024]?.mortos ?? 0), 0);
if (anos.includes(2024) && (m24 < 4000 || m24 > 9000)) throw new Error(`Conferência falhou: ${m24} mortos em 2024.`);
if (semCodigo.size > 40) console.log(`Aviso: ${semCodigo.size} nomes de município sem código do IBGE (ficam só no estado): ${[...semCodigo].slice(0, 15).join(', ')}…`);

// Trechos de 10 km: guarda só os que tiveram morte, para o arquivo não ficar enorme.
const trechosLista = Object.entries(trechos).map(([k, v]) => { const [br, uf, km] = k.split('|'); return { br, uf, km: Number(km), ...v.total }; }).filter((t) => t.mortos > 0).sort((a, b) => b.mortos - a.mortos);

const saida = {
  _explicacao: 'Acidentes atendidos pela PRF nas rodovias federais, por ano (o ano atual vai até "ultimaData"). Cada item: acidentes, comMortos (acidentes com pelo menos um morto), mortos, feridos (leves + graves) e feridosGraves. porMunicipio usa o código do IBGE (município onde o acidente aconteceu). trechos = pedaços de 10 km de cada BR em cada estado, soma dos anos em "anosTrechos", só os que tiveram morte. horaDia = último ano completo, por dia da semana (dom, seg…) e hora. Mortos = os registrados pela PRF na ocorrência; não é o mesmo número da Saúde (SIM), que conta pela casa da vítima e todas as vias.',
  baixadoEm: new Date().toISOString().slice(0, 10),
  fonte: { nome: 'Polícia Rodoviária Federal (PRF), dados abertos de acidentes, agrupados por ocorrência', url: PAGINA },
  anos, ultimaData, anosTrechos,
  porUF, porMunicipio: porMun, porBR, causas, tipos, mes, horaDia, trechos: trechosLista,
};
await mkdir(new URL('../../dados/transporte/', import.meta.url), { recursive: true });
await writeFile(SAIDA, JSON.stringify(saida) + '\n');
console.log(`Pronto: ${anos[0]}–${anos.at(-1)} (até ${ultimaData}); mortos em 2024: ${m24} → dados/transporte/brasil-acidentes-brs.json`);
