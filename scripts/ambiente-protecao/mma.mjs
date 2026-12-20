// Áreas protegidas (CNUC, Ministério do Meio Ambiente) e bichos ameaçados (as duas listas oficiais, no site do ICMBio).
// Saída: dados/ambiente/brasil-areas-protegidas.json e dados/ambiente/brasil-especies-ameacadas.json.
// Como rodar (no Git Bash, que traz o programa pdftotext): node scripts/ambiente-protecao/mma.mjs (LEIA-ME ao lado).
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PASTA = join(tmpdir(), 'statworld-protecao');
const hoje = new Date().toLocaleDateString('sv-SE');
await mkdir(PASTA, { recursive: true });
async function baixar(url, nome) {
  const f = join(PASTA, nome);
  try { if ((await stat(f)).size > 5e4) return f; } catch {}
  execFileSync('curl', ['-sfL', '--max-time', '300', '-A', 'Mozilla/5.0', '-o', f, url]); return f;
}
const gravar = (nome, o) => writeFile(new URL(`../../dados/ambiente/${nome}.json`, import.meta.url), JSON.stringify(o) + '\n');

// ---------- Unidades de conservação ----------
const api = 'https://dados.mma.gov.br/api/3/action/package_show?id=unidadesdeconservacao';
const pacote = JSON.parse(execFileSync('curl', ['-sfL', '--max-time', '60', '-A', 'Mozilla/5.0', api], { maxBuffer: 1e8 })).result;
const csvs = pacote.resources.map((r) => ({ url: r.url, ref: r.url.match(/cnuc_(\d{4})_(\d\d)[^/]*\.csv$/i) })).filter((r) => r.ref).sort((a, b) => (a.ref[1] + a.ref[2]).localeCompare(b.ref[1] + b.ref[2]));
const ult = csvs.at(-1); if (!ult) throw new Error('Não achei o CSV do CNUC.');
const texto = new TextDecoder('latin1').decode(await readFile(await baixar(ult.url, ult.url.split('/').at(-1))));
function csv(t) {
  const out = []; let campo = '', linha = [], aspas = false;
  for (let k = 0; k < t.length; k++) {
    const c = t[k];
    if (aspas) { if (c !== '"') campo += c; else if (t[k + 1] === '"') { campo += '"'; k++; } else aspas = false; }
    else if (c === '"') aspas = true;
    else if (c === ';') { linha.push(campo); campo = ''; }
    else if (c === '\n') { linha.push(campo.replace(/\r$/, '')); campo = ''; if (linha.length > 1) out.push(linha); linha = []; }
    else campo += c;
  }
  if (campo) { linha.push(campo); out.push(linha); }
  return out;
}
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const geo = JSON.parse(await readFile(new URL('../../dados/geo/brasil-estados.json', import.meta.url), 'utf8'));
const ufDe = new Map(geo.unidades.map((u) => [String(u.codigo), u.sigla]));
const nomes = JSON.parse(await readFile(new URL('../../dados/geo/brasil-municipios-nomes.json', import.meta.url), 'utf8')).nomes;
const codDe = new Map(Object.entries(nomes).map(([c, n]) => [`${ufDe.get(c.slice(0, 2))}|${norm(n)}`, c]));
// Nomes que o CNUC escreve diferente do IBGE.
const TROCAS = { 'MG|SAOTHOMEDASLETRAS': 'MG|SAOTOMEDASLETRAS', 'RN|ARES': 'RN|AREZ', 'RN|ACU': 'RN|ASSU', 'MT|SANTOANTONIODOLEVERGER': 'MT|SANTOANTONIODELEVERGER' };
const [cab, ...dados] = csv(texto), i = Object.fromEntries(cab.map((c, k) => [c.trim(), k]));
for (const c of ['Nome da UC', 'Esfera Administrativa', 'Categoria de Manejo', 'UF', 'Ano de Criação', 'Municípios Abrangidos', 'Grupo', 'Área soma biomas', 'Área Marinha']) if (i[c] == null) throw new Error(`CNUC: não achei a coluna ${c}.`);
const ha = (s) => { const v = Number(s.trim().replace(/\./g, '').replace(',', '.')); if (!isFinite(v)) throw new Error(`Área estranha: ${s}`); return v; };
const categorias = [], semCodigo = new Set(), porMunicipio = {};
const unidades = dados.map((l, k) => {
  const cat = l[i['Categoria de Manejo']]; let c = categorias.findIndex((x) => x.nome === cat);
  if (c < 0) c = categorias.push({ nome: cat, grupo: l[i.Grupo] === 'Proteção Integral' ? 'integral' : 'uso' }) - 1;
  for (const m of l[i['Municípios Abrangidos']].split(/(?<=\([A-Z]{2}\))\s*-\s*/)) {
    const p = m.trim().match(/^(.+?)\s*\(([A-Z]{2})\)$/); if (!p) { if (m.trim()) semCodigo.add(m.trim()); continue; }
    const ch = `${p[2]}|${norm(p[1])}`, cod = codDe.get(TROCAS[ch] ?? ch);
    if (cod) { const v = (porMunicipio[cod] ??= []); if (!v.includes(k)) v.push(k); } else semCodigo.add(ch);
  }
  return [l[i['Nome da UC']].trim().replace(/\s+/g, ' '), c, l[i['Esfera Administrativa']], +l[i['Ano de Criação']], ha(l[i['Área soma biomas']]), ha(l[i['Área Marinha']]), l[i.UF].split(',').map((u) => u.trim())];
});
if (semCodigo.size) console.log(`Aviso: ${semCodigo.size} municípios sem código: ${[...semCodigo].join(', ')}`);
if (ult.ref[1] + ult.ref[2] === '202607' && (unidades.length !== 3576 || porMunicipio['3509502'].length !== 9 || porMunicipio['3507209'])) throw new Error('Conferência do CNUC falhou.');
await gravar('brasil-areas-protegidas', {
  _explicacao: 'Unidades de conservação do Brasil. unidades: [nome, posição em "categorias", esfera, ano de criação, área em hectares, parte no mar em hectares, estados]. As áreas se sobrepõem: nunca some hectares. Só entram as que existem hoje no cadastro (as extintas não aparecem). porMunicipio (código do IBGE): posições em "unidades"; ausente = nenhuma unidade. Gerado por scripts/ambiente-protecao/mma.mjs. Não edite à mão.',
  baixadoEm: hoje, referencia: `${ult.ref[1]}-${ult.ref[2]}`, licenca: pacote.license_title,
  fonte: { nome: 'Ministério do Meio Ambiente', publicacao: 'Cadastro Nacional de Unidades de Conservação (CNUC)', url: 'https://dados.mma.gov.br/dataset/unidadesdeconservacao' },
  categorias, unidades, porMunicipio,
});
console.log(`Áreas protegidas: ${unidades.length} (${ult.ref[1]}-${ult.ref[2]}), em ${Object.keys(porMunicipio).length} municípios`);

// ---------- Bichos ameaçados ----------
const DOC = 'https://www.gov.br/icmbio/pt-br/assuntos/biodiversidade/pan/saiba-mais/documentos-e-downloads/';
const LISTAS = [
  { id: 'terrestres', nome: 'Portaria MMA nº 1.704, de 16 de junho de 2026', pdf: '10-portaria-mma-no-1-704-de-16-de-junho-de-2026.pdf', total: 790, inicio: /1 Anfíbios/ },
  { id: 'aquaticos', nome: 'Portaria GM/MMA nº 1.667, de 27 de abril de 2026', pdf: '9-portaria-gm_mma-no-1-667-de-27-de-abril-de-2026.pdf', total: 490, inicio: /1 Peixes Continentais/ },
];
const GRUPOS = ['Anfíbios', 'Aves', 'Mamíferos', 'Répteis', 'Invertebrados Terrestres', 'Peixes Continentais', 'Peixes Marinhos', 'Tubarões e Raias', 'Invertebrados de Água Doce', 'Invertebrados Marinhos'];
const G = new RegExp(`^(?:${GRUPOS.join('|')}|Terrestres Invertebrados)`), RISCO = /(?<![\wÀ-ÿ])(CR \(PE\)|CR|EN|VU|EW)(?![\wÀ-ÿ])/g;
const limpo = (pdf) => execFileSync('pdftotext', ['-raw', '-enc', 'UTF-8', pdf, '-'], { maxBuffer: 1e8 }).toString('utf8').replace(/\f/g, '\n').split(/\r?\n/).map((x) => x.trim())
  .filter((x) => x && !/^https?:\/\/|^\d\d\/\d\d\/\d{4}, /.test(x)).join(' ');
const especies = [], extintas = [];
for (const L of LISTAS) {
  const t = limpo(await baixar(DOC + L.pdf, `${L.id}.pdf`)), corpo = t.slice(t.search(L.inicio)).split(/Categoria de risco de amea|Este conteúdo não substitui/)[0];
  // Cada bicho começa pelo número da linha; os números são seguidos, de 1 ao total.
  const marcas = []; let pos = 0;
  for (let n = 1; n <= L.total; n++) {
    const re = new RegExp(`(?:^| )${n} (\\* ?)?(?=(?:Anf|Aves|Mam|R[ée]p|Inv|Pei|Tub|Terr))`, 'g'); re.lastIndex = pos;
    const m = re.exec(corpo); if (!m) throw new Error(`${L.nome}: não achei a linha ${n}.`);
    marcas.push([m.index, re.lastIndex]); pos = re.lastIndex;
  }
  marcas.forEach(([, a], k) => {
    const x = corpo.slice(a, marcas[k + 1]?.[0]).trim(), risco = [...x.matchAll(RISCO)], g = x.match(G)?.[0].replace('Terrestres Invertebrados', 'Invertebrados Terrestres');
    if (!g || risco.length !== 1) throw new Error(`${L.nome}, linha ${k + 1}: ${x}`);
    // Depois da família (…idae) vem o nome da espécie.
    const nome = x.replace(RISCO, ' ').replace(/\s+/g, ' ').trim().match(/^.*(?:\b\p{Lu}\p{L}+idae|Incertae Sedis)\s+(.+)$/u)?.[1] ?? null;
    especies.push([nome, GRUPOS.indexOf(g), risco[0][1]]);
  });
  const ii = t.split(/ESPÉCIES DA FAUNA EXTINTAS/)[1];
  if (ii) for (const m of ii.split('Categoria de extinção:')[0].matchAll(/\d+ (Anfíbios|Aves|Mamíferos|Répteis) .*?(?:idae) (\p{Lu}\p{L}+ \p{L}+) (EX|RE)/gu)) extintas.push([m[2], GRUPOS.indexOf(m[1]), m[3]]);
}
const semNome = especies.filter((e) => !e[0] || !/^\p{Lu}\p{Ll}+ (?:\(\p{Lu}\p{Ll}+\) )?\p{Ll}/u.test(e[0]));
if (semNome.length) console.log('Nomes a conferir:', JSON.stringify(semNome));
if (extintas.length !== 9) throw new Error(`Extintas: ${extintas.length}, esperado 9.`);
await gravar('brasil-especies-ameacadas', {
  _explicacao: 'Bichos ameaçados de extinção nas duas listas oficiais em vigor (terra e água). especies: [nome científico, posição em "grupos", risco]. Riscos: VU vulnerável, EN em perigo, CR criticamente em perigo, CR (PE) idem, possivelmente extinta, EW extinta na natureza. extintas: EX extinta, RE extinta no Brasil (só a lista de terra traz). As listas valem para o Brasil inteiro: não dizem estado nem bioma. Gerado por scripts/ambiente-protecao/mma.mjs. Não edite à mão.',
  baixadoEm: hoje, fonte: { nome: 'Ministério do Meio Ambiente', publicacao: LISTAS.map((l) => l.nome).join(' e '), url: DOC },
  listas: LISTAS.map(({ id, nome, total }) => ({ id, nome, total })), grupos: GRUPOS, especies, extintas,
});
const cont = (k) => Object.entries(especies.reduce((o, e) => ({ ...o, [k === 1 ? GRUPOS[e[1]] : e[k]]: (o[k === 1 ? GRUPOS[e[1]] : e[k]] ?? 0) + 1 }), {})).map((x) => x.join(' ')).join(', ');
console.log(`Bichos: ${especies.length}; ${cont(1)}; ${cont(2)}; extintas ${extintas.length}`);
