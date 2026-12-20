// Desastres registrados no Brasil, 1991 a 2025: Atlas Digital de Desastres no Brasil (Defesa Civil Nacional).
// Cada linha do arquivo é um registro feito por uma prefeitura. Nem todo desastre é registrado, e o registro melhorou com o tempo.
// Saída: dados/ambiente/brasil-desastres.json. Como rodar: node scripts/ambiente-desastres/atlas.mjs (LEIA-ME ao lado).
import { execFileSync } from 'node:child_process';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PAGINA = 'https://atlasdigital.mdr.gov.br/paginas/downloads.xhtml';
const SAIDA = new URL('../../dados/ambiente/brasil-desastres.json', import.meta.url);
const PASTA = join(tmpdir(), 'statworld-desastres');
const curl = (...a) => execFileSync('curl', ['-sfL', '-A', 'Mozilla/5.0', ...a], { maxBuffer: 1e8 });

// O nome do arquivo muda a cada versão: vem da página de downloads.
await mkdir(PASTA, { recursive: true });
const caminho = curl('--max-time', '60', PAGINA).toString('utf8').match(/\/arquivos\/[^"']*Consolidado\.csv/)?.[0];
if (!caminho) throw new Error('Não achei o arquivo CSV consolidado na página do Atlas.');
const url = new URL(caminho, PAGINA).href, arq = join(PASTA, caminho.split('/').at(-1));
try { if ((await stat(arq)).size < 1e6) throw 0; } catch { console.log(`Baixando ${url}`); curl('--max-time', '900', '-o', arq, url); }

// CSV com ";" e textos entre aspas que podem ter quebras de linha.
async function* linhas(f) {
  let campo = '', linha = [], aspas = false, talvez = false;
  for await (const parte of createReadStream(f, 'latin1')) for (const c of parte) {
    if (talvez) { talvez = false; if (c === '"') { campo += '"'; continue; } aspas = false; }
    if (aspas) { if (c === '"') talvez = true; else campo += c; continue; }
    if (c === '"') aspas = true;
    else if (c === ';') { linha.push(campo); campo = ''; }
    else if (c === '\n') { linha.push(campo.replace(/\r$/, '')); campo = ''; yield linha; linha = []; }
    else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); yield linha; }
}

const geo = JSON.parse(await readFile(new URL('../../dados/geo/brasil-estados.json', import.meta.url), 'utf8'));
const ufDe = new Map(geo.unidades.map((u) => [String(u.codigo), u.sigla]));
const nomes = JSON.parse(await readFile(new URL('../../dados/geo/brasil-municipios-nomes.json', import.meta.url), 'utf8')).nomes;
const DANOS = { mortos: 'DH_MORTOS', desabrigados: 'DH_DESABRIGADOS', desalojados: 'DH_DESALOJADOS', casasDanificadas: 'DM_Uni Habita Danificadas', casasDestruidas: 'DM_Uni Habita Destruidas' };
const tipos = [], danos = {}, porUF = {}, porAno = {}, porMes = {}, mun = {};
let i = null, n = 0, ini = Infinity, fim = 0;
for await (const l of linhas(arq)) {
  if (!i) {
    i = Object.fromEntries(l.map((x, k) => [x.trim(), k]));
    for (const c of ['Cod_IBGE_Mun', 'Data_Evento', 'descricao_tipologia', ...Object.values(DANOS)]) if (i[c] == null) throw new Error(`Não achei a coluna ${c}.`);
    continue;
  }
  const cod = l[i.Cod_IBGE_Mun], uf = ufDe.get(cod?.slice(0, 2)), dt = l[i.Data_Evento]?.match(/^(\d\d)\/(\d\d)\/(\d{4})$/), tipo = l[i.descricao_tipologia]?.trim();
  if (!uf || !nomes[cod] || !dt || !tipo) throw new Error(`Linha ${n + 2} fora do padrão: ${l.slice(0, 11).join(' | ')}`);
  const ano = +dt[3], mes = +dt[2];
  let t = tipos.indexOf(tipo); if (t < 0) t = tipos.push(tipo) - 1;
  n++; ini = Math.min(ini, ano); fim = Math.max(fim, ano);
  (porUF[uf] ??= {})[tipo] = (porUF[uf][tipo] ?? 0) + 1;
  (porAno[ano] ??= {})[tipo] = (porAno[ano][tipo] ?? 0) + 1;
  (porMes[tipo] ??= Array(12).fill(0))[mes - 1]++;
  const d = (danos[tipo] ??= Object.fromEntries(Object.keys(DANOS).map((k) => [k, 0])));
  for (const [k, c] of Object.entries(DANOS)) { const v = Number(l[i[c]] || 0); if (!isFinite(v)) throw new Error(`Valor estranho em ${c}: ${l[i[c]]}`); d[k] += v; }
  (mun[cod] ??= []).push([ano, mes, +dt[1], t]);
}
for (const v of Object.values(mun)) v.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);

// Conferência: o que foi contado à mão em 19 dez 2026 na versão 1.1 de agosto de 2026.
if (caminho.includes('1991_2025_v1.1') && (n !== 76190 || mun['3509502'].length !== 25 || mun['3507209'].length !== 2)) throw new Error(`Conferência falhou: ${n} registros.`);

await writeFile(SAIDA, JSON.stringify({
  _explicacao: 'Desastres registrados pelas prefeituras. tipos: nomes do Atlas. porUF, porAno e porMes: número de registros por tipo. danos: soma do que foi informado nos registros de cada tipo (desabrigados e desalojados são contagens por evento: a mesma pessoa pode aparecer em vários). porMunicipio (código do IBGE): lista de [ano, mês, dia, posição em "tipos"]; município ausente = nenhum registro no período. Nem todo desastre é registrado. Gerado por scripts/ambiente-desastres/atlas.mjs. Não edite à mão.',
  baixadoEm: new Date().toLocaleDateString('sv-SE'),
  fonte: { nome: 'Defesa Civil Nacional', publicacao: 'Atlas Digital de Desastres no Brasil', arquivo: caminho.split('/').at(-1), url: PAGINA },
  periodo: [ini, fim], total: n, tipos, danos, porUF, porAno, porMes, porMunicipio: mun,
}) + '\n');
console.log(`Pronto: ${n} registros, ${ini}–${fim}, ${Object.keys(mun).length} municípios → dados/ambiente/brasil-desastres.json`);
