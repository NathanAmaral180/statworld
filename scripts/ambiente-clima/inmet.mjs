// Chuva e calor (INMET): cada estação automática mês a mês, o normal de 30 anos na mesma estação e a estação mais perto de cada cidade.
// Gera: dados/ambiente/brasil-clima.json (estações e normais) e dados/ambiente/brasil-clima-cidades.json (cidade -> estação mais perto)
// Como rodar (na pasta statworld):  node scripts/ambiente-clima/inmet.mjs [pasta com os arquivos já baixados]
//   Sem pasta, baixa tudo (perto de 300 MB). Regras e cuidados: LEIA-ME.md desta pasta.
import { createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { arquivosDoZip, planilha } from './planilha.mjs';

const ANOS = [2024, 2025, 2026], ATUAL = ANOS.at(-1);
// Chuva do mês só vale com 95% das horas medidas; a temperatura, com no máximo 5 dias perdidos (dia medido = 22 horas ou mais).
const HORAS = 0.95, DIAS_PERDIDOS = 5, HORAS_DIA = 22, SEM_CHUVA = 1, MESES_MIN = 6;
// Normal: medido a até 10 km e com até 100 m de diferença de altitude.
const KM_NORMAL = 10, M_NORMAL = 100;
const N = 'https://portal.inmet.gov.br/uploads/normais/', H = 'https://portal.inmet.gov.br/uploads/dadoshistoricos/';
const ARQ = {
  'estT.json': 'https://apitempo.inmet.gov.br/estacoes/T', 'est9120.xlsx': `${N}Normal-Climatologica-ESTAÇÕES.xlsx`,
  'tmax9120.xlsx': `${N}Normal-Climatologica-TMAX.xlsx`, 'prec9120.xlsx': `${N}Normal-Climatologica-PREC.xlsx`,
  'tmax8110.xls': `${N}02-Temperatura-Máxima-NCB_1981-2010.xls`, 'tmax6190.xls': `${N}Temperatura-Maxima_NCB_1961-1990.xls`,
  'loc.zip': 'https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/localidades/Localidades_do_Brasil/2022/Localidades_Brasil_shp.zip',
  'malha.json': 'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=UF&formato=application/vnd.geo%2Bjson&qualidade=minima',
  ...Object.fromEntries(ANOS.map((a) => [`${a}.zip`, `${H}${a}.zip`])),
};
// Nome da estação com acento, quando ela não leva só o nome da cidade.
const NOMES = {
  'AGUAS EMENDADAS': 'Águas Emendadas', 'ALEGRETE (MARONNA)': 'Alegrete (Maronna)', 'BAGE - CENTRO': 'Bagé (Centro)', 'BOM JARDIM DA SERRA - MORRO DA IGREJA': 'Morro da Igreja', 'BOM JESUS (INMET)': 'Bom Jesus', 'BOM JESUS - SANTO INACIO': 'Bom Jesus (Santo Inácio)',
  'BRASNORTE (NOVO MUNDO)': 'Brasnorte (Novo Mundo)', BRAZLANDIA: 'Brazlândia', CAMARATUBA: 'Camaratuba', 'CAMPO NOVO DOS PARECIS': 'Campo Novo do Parecis', 'CAMPOS DOS GOYTACAZES - SAO TOME': 'Campos dos Goytacazes (São Tomé)', 'CAPAO DO LEAO (PELOTAS)': 'Capão do Leão',
  'CAXIAS DO SUL - CRIUVA': 'Caxias do Sul (Criúva)', 'CRISTALINA (FAZENDA SANTA MONICA)': 'Cristalina (Fazenda Santa Mônica)', 'CRUZ ALTA ( CENTRO)': 'Cruz Alta (Centro)', 'DUQUE DE CAXIAS - XEREM': 'Duque de Caxias (Xerém)', 'ESPIGAO DO LESTE': 'Espigão do Leste', 'GAMA (PONTE ALTA)': 'Gama (Ponte Alta)',
  'IBIRITE (ROLA MOCA)': 'Ibirité (Rola Moça)', 'MAL. CANDIDO RONDON': 'Marechal Cândido Rondon', 'MARIANOPOLIS DO TO': 'Marianópolis do Tocantins', 'MINA DO PALITO': 'Mina do Palito', 'NOVA PORTEIRINHA (JANAUBA)': 'Nova Porteirinha', 'PARANOA (COOPA-DF)': 'Paranoá (Coopa-DF)', 'PARQUE ESTADUAL CHANDLESS': 'Parque Estadual Chandless',
  'PATY DO ALFERES - AVELAR': 'Paty do Alferes (Avelar)', 'PORTO ALEGRE - BELEM NOVO': 'Porto Alegre (Belém Novo)', 'PORTO ALEGRE - JARDIM BOTANICO': 'Porto Alegre (Jardim Botânico)', 'RIO DE JANEIRO - JACAREPAGUA': 'Rio de Janeiro (Jacarepaguá)', 'RIO DE JANEIRO-MARAMBAIA': 'Rio de Janeiro (Marambaia)',
  'RIO URUBU': 'Rio Urubu', 'S. G. DA CACHOEIRA': 'São Gabriel da Cachoeira', 'S.J. DO RIO CLARO': 'São José do Rio Claro', 'SALVADOR-RADIO FAROL': 'Salvador (Rádio Farol)', 'SANTA VITORIA DO PALMAR - BARRA DO CHUI': 'Barra do Chuí', 'SANTO ANTONIO DO LEVERGER': 'Santo Antônio de Leverger', 'SAO GONCALO': 'São Gonçalo',
  'SAO LUIZ DO PARAITINGA': 'São Luiz do Paraitinga', 'SEROPEDICA-ECOLOGIA AGRICOLA': 'Seropédica (Ecologia Agrícola)', 'SERRA DOS CARAJAS': 'Serra dos Carajás', 'TAVARES - FAROL DE MOSTARDAS': 'Farol de Mostardas', 'TERESOPOLIS-PARQUE NACIONAL': 'Teresópolis (Parque Nacional)', 'TORRES-AEROPORTO': 'Torres (Aeroporto)', 'ALVORADA DO GURGUEIA': 'Alvorada do Gurgueia', 'BOM JESUS DO PIAUI': 'Bom Jesus',
};

// ---------- Arquivos ----------
const pasta = process.argv[2] ?? join(tmpdir(), 'statworld-clima'); mkdirSync(pasta, { recursive: true });
for (const [n, url] of Object.entries(ARQ)) {
  const f = join(pasta, n), velho = existsSync(f) && !process.argv[2] && n === `${ATUAL}.zip` && Date.now() - statSync(f).mtimeMs > 864e5;
  if (existsSync(f) && !velho) continue;
  console.log(`Baixando ${n}`); const r = await fetch(url, { signal: AbortSignal.timeout(900000) });
  if (!r.ok) throw new Error(`Erro ${r.status} em ${url}`);
  await pipeline(Readable.fromWeb(r.body), createWriteStream(`${f}.parte`)); renameSync(`${f}.parte`, f);
}
const em = (n) => join(pasta, n), nf = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
const km = (a, b) => { const r = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const perto = (p, xs) => { let m = null, d = Infinity; for (const x of xs) { const k = km(p, x); if (k < d) { d = k; m = x; } } return [m, d]; };
const r1 = (v) => Math.round(v * 10) / 10, dois = (v) => String(v).padStart(2, '0'), mediana = (xs) => { const o = [...xs].sort((a, b) => a - b); return o.length ? o[o.length >> 1] : null; };

// ---------- Cidades: onde fica a sede (IBGE, Localidades 2022) ----------
const sobra = new Map(), dbf = arquivosDoZip(readFileSync(em('loc.zip'))).get('BR_localidades_2022.dbf')(), campos = {};
for (let p = 32, o = 1; dbf[p] !== 13; p += 32) { campos[dbf.toString('latin1', p, p + 11).replace(/\0.*/, '')] = [o, dbf[p + 16]]; o += dbf[p + 16]; }
const cidades = [], ini = dbf.readUInt16LE(8), larg = dbf.readUInt16LE(10);
for (let i = 0; i < dbf.readUInt32LE(4); i++) {
  const v = (c) => dbf.toString('utf8', ini + i * larg + campos[c][0], ini + i * larg + campos[c][0] + campos[c][1]).trim();
  const sede = v('SCT_LOCALI') === 'Sede Municipal' || (v('CD_MUN') === '5300108' && v('CT_LOCALID') === 'Cidade'); if (!sede && sobra.has(v('CD_MUN'))) continue;
  (sede ? (x) => cidades.push(x) : (x) => sobra.set(x.c, x))({ c: v('CD_MUN'), n: v('NM_MUN'), uf: v('SIGLA_UF'), lat: Number(v('LAT_LOCALI')), lon: Number(v('LONG_LOCAL')) });
}
for (const c of sobra.values()) if (!cidades.some((x) => x.c === c.c)) cidades.push(c); // sem sede no arquivo (Fernando de Noronha): vale a primeira localidade
const porCod = new Map(cidades.map((c) => [c.c, c]));
if (porCod.size < 5560) throw new Error(`Só ${porCod.size} sedes de município`);

// ---------- Normais ----------
const tabela = (f) => new Map(planilha(em(f)).filter((l) => /^\d{5}$/.test(String(l[0]))).map((l) => [String(l[0]), Array.from({ length: 12 }, (_, m) => (typeof l[3 + m] === 'number' ? r1(l[3 + m]) : null))]));
const tx = { 9120: tabela('tmax9120.xlsx'), 8110: tabela('tmax8110.xls'), 6190: tabela('tmax6190.xls') }, pr = tabela('prec9120.xlsx');
for (const [k, t] of Object.entries(tx)) if (t.size < 150) throw new Error(`Normal de temperatura ${k}: só ${t.size} estações`);
const deNormal = planilha(em('est9120.xlsx')).filter((l) => /^\d{5}$/.test(String(l[1]))).map((l) => ({ c: String(l[1]), lat: l[4], lon: l[5], alt: l[6] })).filter((e) => tx[9120].has(e.c) && pr.has(e.c));

// ---------- Estações ----------
const est = new Map();
for (const e of JSON.parse(readFileSync(em('estT.json'), 'utf8'))) {
  const p = { lat: Number(e.VL_LATITUDE), lon: Number(e.VL_LONGITUDE) }, partes = e.DC_NOME.split(/\s*[-(]\s*/), base = nf(partes[0]), doWsi = porCod.get((e.CD_WSI ?? '').split('-')[3]?.slice(0, 7));
  // O código da cidade no cadastro às vezes está errado (Lençóis aparece como Alagoinhas): vale primeiro o nome, depois o código se a sede for perto, depois a sede mais perto.
  const igual = cidades.filter((c) => c.uf === e.SG_ESTADO && nf(c.n) === base && km(p, c) < 80)[0], cid = igual ?? (doWsi && doWsi.uf === e.SG_ESTADO && km(p, doWsi) < 120 ? doWsi : perto(p, cidades.filter((c) => c.uf === e.SG_ESTADO))[0]);
  const t = (s) => s.toLowerCase().replace(/(^|[\s(])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/ (D[aeo]s?|E) /g, (x) => x.toLowerCase());
  const nome = NOMES[e.DC_NOME] ?? (igual ? igual.n + (partes[1] ? ` (${t(partes[1].replace(/\)$/, ''))})` : '') : t(e.DC_NOME));
  est.set(e.CD_ESTACAO, { c: e.CD_ESTACAO, nome, uf: e.SG_ESTADO, cidade: cid.c, ...p, alt: Number(e.VL_ALTITUDE), desde: Number(e.DT_INICIO_OPERACAO.slice(0, 4)), anos: {}, meses: {} });
}

// ---------- Medições ----------
const numero = (s) => { if (s === undefined || s === '') return null; const v = Number(s.replace(',', '.')); return Number.isNaN(v) || v <= -999 ? null : v; };
let ate = ''; const fora = { salto: 0, queda: 0, friorento: 0, pico: 0, travada: [] };
for (const ano of ANOS) for (const [arq, ler] of arquivosDoZip(readFileSync(em(`${ano}.zip`)))) {
  if (!/\.csv$/i.test(arq)) continue;
  const l = ler().toString('latin1').split(/\r?\n/), e = est.get(l[3].split(';')[1].trim()), cab = l[8].split(';'); if (!e) continue;
  if (!/^PRECIPITA/.test(cab[2]) || !/^TEMPERATURA M.XIMA/.test(cab[9]) || !/^TEMPERATURA M.NIMA/.test(cab[10])) throw new Error(`Colunas mudaram em ${arq}`);
  const fuso = e.uf === 'AC' ? 5 : ['AM', 'RO', 'RR', 'MT', 'MS'].includes(e.uf) ? 4 : 3, D = new Map(); let antes = null, antes2 = null;
  for (let i = 9; i < l.length; i++) {
    const x = l[i].split(';'); if (x.length < 11) continue;
    const [a, m, d] = x[0].split(/[/-]/).map(Number), t = new Date(Date.UTC(a, m - 1, d, parseInt(x[1].slice(0, 2)) - fuso - 1)); // a leitura da hora h conta o que houve na hora anterior
    const p = numero(x[2]), agora = numero(x[7]); let mx = numero(x[9]), mn = numero(x[10]);
    // Termômetro que pula mais de 10 °C para cima em uma hora está com defeito: o dia perde a temperatura.
    // Só vale se as duas horas anteriores concordam; se não, a leitura errada era a de antes.
    const salto = mx != null && antes != null && antes2 != null && Math.abs(antes - antes2) < 4 && mx - antes > 10; if (mn != null && antes != null && antes - mn > 12) { mn = null; fora.queda++; } antes2 = antes; antes = agora; // hora sem leitura: não dá para comparar com a seguinte
    if (t.getUTCFullYear() !== ano) continue;
    const k = `${dois(t.getUTCMonth() + 1)}-${dois(t.getUTCDate())}`; let o = D.get(k); if (!o) D.set(k, (o = { p: 0, np: 0, x: null, i: null, nx: 0, ruim: false }));
    if (salto) { o.ruim = true; fora.salto++; }
    if (p != null && p >= 0) { o.p += p; o.np++; } if (mx != null) { o.nx++; o.x = Math.max(o.x ?? -99, mx); } if (mn != null) o.i = Math.min(o.i ?? 99, mn);
    if (p != null || mx != null) { const s = `${ano}-${k}`; if (s > ate) ate = s; }
  }
  for (const o of D.values()) if (o.ruim) { o.x = o.i = null; o.nx = 0; }
  // Quanto cada dia fugiu do costume da própria estação (30 dias em volta).
  const ks = [...D.keys()].sort(), xs = ks.map((k) => D.get(k).x), is = ks.map((k) => D.get(k).i), costume = (v, i) => mediana(v.slice(Math.max(0, i - 15), i + 16).filter((x) => x != null));
  ks.forEach((k, i) => { const o = D.get(k); if (o.x != null) o.dx = o.x - costume(xs, i); if (o.i != null) o.di = o.i - costume(is, i); });
  e.D ??= {}; e.D[ano] = D;
}
const [aAte, mAte, dAte] = ate.split('-').map(Number), completo = dAte === new Date(Date.UTC(aAte, mAte, 0)).getUTCDate();
if (aAte !== ATUAL) throw new Error(`Os arquivos vão só até ${ate}`);
const nMeses = (a) => (a === ATUAL ? mAte - (completo ? 0 : 1) : 12), nd = (a, m) => new Date(Date.UTC(a, m + 1, 0)).getUTCDate(), dias = (e, a, m) => Array.from({ length: nd(a, m) }, (_, i) => e.D?.[a]?.get(`${dois(m + 1)}-${dois(i + 1)}`));
const lista = [...est.values()].filter((e) => e.D);
for (const e of lista) { const [n, d] = perto(e, deNormal.filter((x) => Math.abs(x.alt - e.alt) <= M_NORMAL)); if (n && d <= KM_NORMAL) e.normal = n.c; e.viz = lista.map((o) => ({ o, d: km(e, o) })).filter((v) => v.o !== e && v.d <= (e.uf === 'AM' || e.uf === 'PA' ? 400 : 150)).sort((a, b) => a.d - b.d).map((v) => v.o); }
// Calor ou frio que só uma estação viu: 8 °C além da vizinha que mais sentiu, entre as três mais perto, no mesmo dia. Onda de calor e friagem de verdade aparecem em todas.
const ruins = [];
for (const e of lista) for (const a of ANOS) for (const [k, o] of e.D[a] ?? []) for (const [c, s] of [['dx', 1], ['di', -1]]) {
  if (!(o[c] * s > 6)) continue; const vs = []; for (const v of e.viz) { const x = v.D?.[a]?.get(k)?.[c]; if (x != null) vs.push(x); if (vs.length === 3) break; }
  if (vs.length && o[c] * s - Math.max(...vs.map((x) => x * s)) > 8) ruins.push([o, c]);
}
for (const [o, c] of ruins) if (c === 'dx') { o.x = null; o.nx = 0; fora.pico++; } else { o.i = null; fora.friorento++; }

for (const e of lista) for (const a of ANOS) {
  const p = [], x = [];
  for (let m = 0; m < 12; m++) {
    const ds = m < nMeses(a) ? dias(e, a, m) : [], h = ds.reduce((s, d) => s + (d?.np ?? 0), 0), q = ds.filter((d) => d && d.nx >= HORAS_DIA);
    p.push(ds.length && h >= ds.length * 24 * HORAS ? r1(ds.reduce((s, d) => s + (d?.p ?? 0), 0)) : null);
    x.push(ds.length && q.length >= ds.length - DIAS_PERDIDOS ? r1(q.reduce((s, d) => s + d.x, 0) / q.length) : null);
  }
  e.anos[a] = { p, x };
}
// Medidor de chuva travado: quase nada num mês em que as três estações vizinhas mediram muito (até 150 km; 400 km no Amazonas e no Pará, onde há poucas), ou em que o normal da própria estação é alto.
const travar = [];
for (const e of lista) for (const a of ANOS) e.anos[a].p.forEach((v, m) => {
  if (v == null) return; const vs = e.viz.map((o) => o.anos[a].p[m]).filter((x) => x != null).slice(0, 3), md = vs.length === 3 ? mediana(vs) : null, n = e.normal ? pr.get(e.normal)[m] : null;
  if (md != null ? md > 60 && v < md * 0.05 && vs.every((x) => x > 30) : n != null && n > 80 && v < n * 0.05) travar.push([e, a, m, v, md ?? n]);
});
for (const [e, a, m, v, r] of travar) { e.anos[a].p[m] = null; (e.travou ??= new Set()).add(`${a}-${m}`); fora.travada.push(`${e.nome} ${m + 1}/${a}: ${v} mm (perto: ${r})`); }

// Extremos do ano: dia mais quente, mais frio, mais chuvoso e a maior sequência de dias sem chuva (menos de 1 mm; dia sem medida interrompe).
for (const e of lista) for (const a of ANOS) {
  let q = null, f = null, c = null, seq = 0, de = '', s = null, medidos = 0;
  for (let m = 0; m < nMeses(a); m++) dias(e, a, m).forEach((d, i) => {
    const k = `${dois(m + 1)}-${dois(i + 1)}`, chuva = d && d.np >= HORAS_DIA && !e.travou?.has(`${a}-${m}`) ? d.p : null;
    if (d?.nx >= HORAS_DIA) medidos++;
    if (d?.x != null && (!q || d.x > q[0])) q = [r1(d.x), k]; if (d?.i != null && (!f || d.i < f[0])) f = [r1(d.i), k]; if (chuva != null && (!c || chuva > c[0])) c = [r1(chuva), k];
    if (chuva != null && chuva < SEM_CHUVA) { if (!seq) de = k; seq++; if (!s || seq > s[0]) s = [seq, de, k]; } else seq = 0;
  });
  const total = Array.from({ length: nMeses(a) }, (_, m) => nd(a, m)).reduce((x, y) => x + y, 0);
  Object.assign(e.anos[a], { q, f, c, s, d: Math.round((medidos / total) * 100) });
}
const validos = (e, a) => Math.max(e.anos[a].p.filter((x) => x != null).length, e.anos[a].x.filter((x) => x != null).length);
const fica = lista.filter((e) => validos(e, ATUAL) >= MESES_MIN).sort((a, b) => a.uf.localeCompare(b.uf) || a.nome.localeCompare(b.nome));
for (const e of fica) for (const a of ANOS) if (!validos(e, a)) delete e.anos[a];
const comNormal = fica.filter((e) => e.normal), hoje = new Date().toISOString().slice(0, 10);

// Posição no desenho do mapa dos estados: a mesma conta de scripts/mapa-estados/baixar.mjs, com a mesma malha do IBGE.
const malha = JSON.parse(readFileSync(em('malha.json'), 'utf8')), pts = malha.features.flatMap((f) => f.geometry.coordinates.flat(f.geometry.type === 'Polygon' ? 1 : 2)), lo = pts.map((p) => p[0]), la = pts.map((p) => p[1]);
const [x0, x9, y0, y9] = [lo.reduce((a, b) => Math.min(a, b)), lo.reduce((a, b) => Math.max(a, b)), la.reduce((a, b) => Math.min(a, b)), la.reduce((a, b) => Math.max(a, b))], kx = Math.cos((((y0 + y9) / 2) * Math.PI) / 180), esc = 1000 / ((x9 - x0) * kx);
if (Math.round((y9 - y0) * esc) !== JSON.parse(readFileSync('dados/geo/brasil-estados.json', 'utf8')).altura) throw new Error('O desenho do mapa mudou: conferir a projeção');
const noMapa = (e) => [r1((e.lon - x0) * kx * esc), r1((y9 - e.lat) * esc)];

const normais = Object.fromEntries([...new Set(comNormal.map((e) => e.normal))].map((c) => [c, { p: pr.get(c), x: tx[9120].get(c), ...(tx[8110].has(c) ? { x2: tx[8110].get(c) } : {}), ...(tx[6190].has(c) ? { x1: tx[6190].get(c) } : {}) }]));
const saida = { _explicacao: 'Chuva (mm) e máxima média (°C) por mês em cada estação automática, com o normal. Gerado por scripts/ambiente-clima/inmet.mjs. Não edite à mão.', baixadoEm: hoje, anos: ANOS, meses: nMeses(ATUAL), ate, total: lista.length, normais,
  estacoes: fica.map((e) => ({ c: e.c, nome: e.nome, uf: e.uf, cidade: e.cidade, alt: Math.round(e.alt), desde: e.desde, ...(e.normal ? { normal: e.normal, xy: noMapa(e) } : {}), anos: e.anos })) };
const idx = new Map(fica.map((e, i) => [e, i]));
const saidaCid = { _explicacao: 'Para cada cidade: [estação mais perto, km, estação mais perto que tem normal, km]; a posição é a da lista de brasil-clima.json. Distância em linha reta da sede. Gerado por scripts/ambiente-clima/inmet.mjs.', baixadoEm: hoje,
  cidades: Object.fromEntries(cidades.sort((a, b) => a.c.localeCompare(b.c)).map((c) => { const da = fica.filter((e) => e.cidade === c.c), [a, d] = perto(c, da.length ? da : fica), dn = da.filter((e) => e.normal), [b, f] = perto(c, dn.length ? dn : comNormal); return [c.c, [idx.get(a), Math.round(d), idx.get(b), Math.round(f)]]; })) };
writeFileSync('dados/ambiente/brasil-clima.json', JSON.stringify(saida)); writeFileSync('dados/ambiente/brasil-clima-cidades.json', JSON.stringify(saidaCid));
console.log(`Até ${ate}. ${lista.length} estações, ${fica.length} com ${MESES_MIN}+ meses em ${ATUAL}, ${comNormal.length} com normal em ${new Set(comNormal.map((e) => e.uf)).size} estados. ${cidades.length} cidades, ${new Set(fica.map((e) => e.cidade)).size} com estação.`);
console.log(`Descartado: ${fora.salto} saltos, ${fora.pico} picos, ${fora.queda} quedas e ${fora.friorento} frios impossíveis; ${fora.travada.length} meses de chuva com medidor travado:\n  ${fora.travada.join('\n  ')}`);
