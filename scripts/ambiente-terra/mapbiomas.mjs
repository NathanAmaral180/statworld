// O que ocupa a terra do Brasil, de 1985 até hoje (MapBiomas, cobertura e uso da terra, mapas de 30 metros).
// Gera: dados/ambiente/brasil-terra.json (Brasil e estados, ano a ano, e o que virou o quê)
//       dados/ambiente/brasil-terra-municipios.json (100 quadrados de cada cidade, ano a ano)
// Como rodar (na pasta statworld):  node scripts/ambiente-terra/mapbiomas.mjs   (baixa ~95 MB na 1ª vez; depois ~20 segundos)
// Coleção nova: trocar COLECAO, os dois endereços e conferir a lista CLASSES com a aba LEGEND_CODE da planilha.
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { inflateRawSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const COLECAO = 11;
const URL_UF = 'https://brasil.mapbiomas.org/wp-content/uploads/sites/3/2026/08/MAPBIOMAS_BRAZIL-COL.11-BIOME_STATE.xlsx';
const URL_MUN = 'https://drive.usercontent.google.com/download?id=1otOqymHuixvkRGVl65zTTNyfaHo46Gqk&export=download&confirm=t';
// Códigos da legenda do MapBiomas em dez grupos. Código que não estiver aqui para o programa.
const CLASSES = {
  flo: [3, 6, 5, 49],                 // formação florestal, floresta alagável, mangue, restinga com árvores
  sav: [4, 7],                        // savana e savana alagada
  cam: [12, 13, 77, 11, 84, 50, 32, 29],  // campo, vegetação rasteira (13 nas planilhas, 77 na legenda), brejo, marisma, restinga rasteira, apicum, afloramento de rocha
  pas: [15], lav: [39, 20, 40, 62, 41, 46, 47, 35, 48],
  mis: [21],                          // "mosaico de usos": pasto ou lavoura que o satélite não separa
  pla: [9],                           // silvicultura (eucalipto, pinus)
  cid: [24], agu: [33, 31],
  out: [23, 25, 30, 75, 91, 0],       // praia e duna, outras áreas sem vegetação, mineração, usina solar, parque eólico, não observado
};
const CULTURAS = { soja: [39], cana: [20], arroz: [40], algodao: [62], cafe: [46], laranja: [47], dende: [35], outras: [41, 48] };
const IDS = Object.keys(CLASSES), N = IDS.length;
const inverter = (o) => Object.fromEntries(Object.entries(o).flatMap(([id, xs]) => xs.map((x) => [x, id])));
const grupo = inverter(CLASSES), cultura = inverter(CULTURAS);
const idx = (cod) => { const k = IDS.indexOf(grupo[cod]); if (k < 0) throw new Error(`Classe ${cod} não está em CLASSES`); return k; };

const PASTA = join(tmpdir(), 'statworld-terra'); await mkdir(PASTA, { recursive: true });
async function baixar(url, nome, minimo) {
  const arq = join(PASTA, nome);
  if (!existsSync(arq) || statSync(arq).size < minimo) { console.log(`Baixando ${nome}`); execFileSync('curl', ['-sfL', '--retry', '3', '-m', '900', '-o', arq, url]); }
  if (statSync(arq).size < minimo) throw new Error(`${nome} veio incompleto`);
  return readFile(arq);
}
// Arquivos de dentro de um .zip ou .xlsx.
function abrir(b) {
  let f = b.length - 22; while (b.readUInt32LE(f) !== 0x06054b50) f--;
  const r = new Map(); let p = b.readUInt32LE(f + 16);
  for (let n = b.readUInt16LE(f + 10); n > 0; n--) {
    const met = b.readUInt16LE(p + 10), tam = b.readUInt32LE(p + 20), ln = b.readUInt16LE(p + 28), le = b.readUInt16LE(p + 30), lc = b.readUInt16LE(p + 32), o = b.readUInt32LE(p + 42);
    r.set(b.toString('utf8', p + 46, p + 46 + ln), () => { const i = o + 30 + b.readUInt16LE(o + 26) + b.readUInt16LE(o + 28), d = b.subarray(i, i + tam); return met ? inflateRawSync(d) : d; });
    p += 46 + ln + le + lc;
  }
  return r;
}
const limpo = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&quot;/g, '"');
// Linhas de uma aba: devolve só as colunas pedidas, pelo nome do cabeçalho.
function* linhas(zip, aba, cols, anos = []) {
  const textos = [...zip.get('xl/sharedStrings.xml')().toString('utf8').matchAll(/<si>(.*?)<\/si>/gs)].map((m) => limpo(m[1]));
  const s = zip.get(aba)().toString('utf8'); let cab = null;
  for (const m of s.matchAll(/<row [^>]*>(.*?)<\/row>/gs)) {
    const r = {};
    for (const c of m[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) { const v = c[3] && /<v>([^<]*)<\/v>/.exec(c[3]); if (v) r[c[1]] = /t="s"/.test(c[2]) ? textos[+v[1]] : v[1]; }
    if (!cab) { cab = Object.fromEntries(Object.entries(r).map(([k, v]) => [v, k])); for (const c of [...cols, ...anos]) if (!cab[c]) throw new Error(`Coluna ${c} não existe em ${aba}`); continue; }
    if (r[cab[cols[0]]] == null) continue;
    yield { ...Object.fromEntries(cols.map((c) => [c, r[cab[c]]])), v: anos.map((a) => Number(r[cab[a]] ?? 0)) };
  }
}
const INI = 1985, FIM = 2025, ANOS = Array.from({ length: FIM - INI + 1 }, (_, i) => INI + i), COLS = ANOS.map((a) => `y${a}`);
const zeros = (a, b) => Array.from({ length: a }, () => new Float64Array(b));
const nomes = JSON.parse(await readFile('dados/geo/brasil-municipios-nomes.json', 'utf8')).nomes;
const lista = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const sigla = Object.fromEntries(lista.map((e) => [e.nome, e.sigla])); if (lista.length !== 27) throw new Error('Lista de estados incompleta');

// ---------- Brasil e estados ----------
const zu = abrir(await baixar(URL_UF, `col${COLECAO}-uf.xlsx`, 1e7));
const T = {}, C = {}; // T[lugar][ano][classe] e C[lugar][cultura] = [1985, hoje], em hectares
for (const l of linhas(zu, 'xl/worksheets/sheet2.xml', ['state', 'class'], COLS)) {
  const uf = sigla[l.state]; if (!uf) throw new Error(`Estado ${l.state}`);
  const cod = Math.round(l.class), k = idx(cod), cu = cultura[cod];
  for (const p of ['BR', uf]) {
    T[p] ??= zeros(ANOS.length, N); l.v.forEach((v, a) => { T[p][a][k] += v; });
    if (cu) { C[p] ??= {}; C[p][cu] ??= [0, 0]; C[p][cu][0] += l.v[0]; C[p][cu][1] += l.v.at(-1); }
  }
}
// O que virou o quê: só o primeiro e o último ano comparados (o MapBiomas avisa que somar os anos não dá o mesmo).
const M = {}, OR = {};
for (const l of linhas(zu, 'xl/worksheets/sheet3.xml', ['state', 'class_from', 'class_to'], [`p${INI}_${FIM}`])) {
  const uf = sigla[l.state], de = idx(Math.round(l.class_from)), cod = Math.round(l.class_to), para = idx(cod), cu = cultura[cod];
  for (const p of ['BR', uf]) {
    M[p] ??= zeros(N, N); M[p][de][para] += l.v[0];
    if (cu) { OR[p] ??= {}; OR[p][cu] ??= new Float64Array(N); OR[p][cu][de] += l.v[0]; }
  }
}
// ---------- municípios ----------
const externo = abrir(await baixar(URL_MUN, `col${COLECAO}-municipios.zip`, 5e7));
const zm = abrir([...externo].find(([n]) => n.endsWith('.xlsx'))[1]());
const Q = {}, apelido = {};
for (const l of linhas(zm, 'xl/worksheets/sheet2.xml', ['geocode', 'class', 'municipality'], COLS)) {
  const c = String(Math.round(l.geocode)), k = idx(Math.round(l.class));
  apelido[c] = l.municipality; Q[c] ??= zeros(ANOS.length, N); l.v.forEach((v, a) => { Q[c][a][k] += v; });
}
const soma = (xs) => xs.reduce((s, v) => s + v, 0);
// 100 quadrados pelos maiores restos: cada um é 1% da área e a soma dá sempre 100.
function quadrados(v) {
  const t = soma(v), q = Array.from(v, (x) => (x / t) * 100), f = q.map(Math.floor);
  q.map((x, i) => [x - f[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 100 - soma(f)).forEach(([, i]) => f[i]++);
  return f;
}
const ha = (xs) => Array.from(xs, (x) => Math.round(x));
const semNome = Object.keys(Q).filter((c) => !nomes[c]), faltam = Object.keys(nomes).filter((c) => !Q[c]);
console.log(`Municípios: ${Object.keys(Q).length}; fora da lista do IBGE: ${semNome.join(', ') || 'nenhum'}; sem dado: ${faltam.map((c) => nomes[c]).join(', ') || 'nenhum'}`);
// As lagoas do Rio Grande do Sul têm código próprio: contam no estado, mas não são cidades.
const difs = lista.map((e) => { const s = new Float64Array(N); for (const [c, t] of Object.entries(Q)) if (c.startsWith(String(e.id))) t.at(-1).forEach((v, k) => { s[k] += v; }); return Math.max(...IDS.map((_, k) => Math.abs(s[k] - T[e.sigla].at(-1)[k]))) / soma(T[e.sigla][0]); });
const difU = Math.max(...difs);
console.log('Sem cidade:', semNome.map((c) => `${c} ${apelido[c]}, ${Math.round(soma(Q[c].at(-1)))} ha`).join('; '), '| maior diferença:', lista[difs.indexOf(difU)].sigla);
for (const c of semNome) delete Q[c];
const municipios = Object.fromEntries(Object.entries(Q).sort(([a], [b]) => a.localeCompare(b)).map(([c, t]) => {
  const passos = []; let antes = '';
  t.forEach((v, a) => { const q = quadrados(v), s = q.join(); if (s !== antes) { passos.push([a, ...q]); antes = s; } });
  return [c, { ha: Math.round(soma(t.at(-1))), hoje: ha(t.at(-1)), q: passos }];
}));

// ---------- conferências ----------
const ok = (nome, c) => { console.log(`${c ? 'ok  ' : 'ERRO'} ${nome}`); if (!c) process.exitCode = 1; };
const totBR = soma(T.BR[0]);
ok(`Brasil soma ${Math.round(totBR)} ha em todos os anos`, T.BR.every((v) => Math.abs(soma(v) - totBR) < 1000));
ok('27 estados', Object.keys(T).length === 28);
const difM = Math.max(...Object.keys(T).map((p) => Math.max(...IDS.map((_, k) => Math.abs(soma(M[p].map((l) => l[k])) - T[p].at(-1)[k]) / soma(T[p][0])))));
ok(`mudanças fecham com ${FIM} (maior diferença ${(difM * 100).toFixed(3)}% da área)`, difM < 0.001);
ok(`cidades somam os estados em ${FIM} (maior diferença ${(difU * 100).toFixed(3)}% da área)`, difU < 0.005);
ok('100 quadrados em toda cidade e todo ano', Object.values(municipios).every((m) => m.q.every((p) => soma(p.slice(1)) === 100)));
for (const c of ['3509502', '3507209']) console.log(nomes[c], municipios[c].ha, 'ha', IDS.map((id, k) => `${id} ${municipios[c].q[0][k + 1]}→${municipios[c].q.at(-1)[k + 1]}`).join(' '));
console.log('Brasil', IDS.map((id, k) => `${id} ${((T.BR[0][k] / totBR) * 100).toFixed(1)}→${((T.BR.at(-1)[k] / totBR) * 100).toFixed(1)}`).join(' '));

const cabeca = { fonte: `MapBiomas, Coleção ${COLECAO}`, colecao: COLECAO, licenca: 'CC BY 4.0', baixadoEm: new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }), periodo: [INI, FIM], unidade: 'hectares', classes: IDS };
const ordem = ['BR', ...lista.map((e) => e.sigla).sort()];
await writeFile('dados/ambiente/brasil-terra.json', JSON.stringify({ ...cabeca, lugares: Object.fromEntries(ordem.map((p) => [p, { anos: T[p].map(ha), virou: M[p].map(ha), culturas: Object.fromEntries(Object.entries(C[p] ?? {}).map(([k, v]) => [k, ha(v)])), origem: Object.fromEntries(Object.entries(OR[p] ?? {}).map(([k, v]) => [k, ha(v)])) }])) }));
await writeFile('dados/ambiente/brasil-terra-municipios.json', JSON.stringify({ ...cabeca, nota: 'q = [ano desde 1985, quadrados de cada classe], só nos anos em que algo muda', municipios }));
