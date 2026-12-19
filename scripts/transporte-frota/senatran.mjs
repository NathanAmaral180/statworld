// Frota de veículos de cada município do Brasil, por tipo (carros, motos, caminhões, ônibus…) e por combustível
// (Secretaria Nacional de Trânsito, Senatran, Ministério dos Transportes: planilhas mensais do Renavam).
// Pega o último mês publicado e, para comparar, dezembro dos anos em que a Senatran publicou a mesma planilha
// "frota por município e tipo" em xlsx (hoje 2014, 2016, 2024, 2025…).
// Saída: dados/transporte/brasil-frota.json. Como rodar: node scripts/transporte-frota/senatran.mjs (LEIA-ME ao lado).
import { mkdir, writeFile } from 'node:fs/promises';
import XLSX from 'xlsx';

const BASE = 'https://www.gov.br';
const PAGINA = (a) => [`${BASE}/transportes/pt-br/assuntos/transito/conteudo-Senatran/frota-de-veiculos-${a}`, `${BASE}/transportes/pt-br/assuntos/transito/conteudo-Senatran/frota-de-veiculos-${a}-2`];
const SAIDA = new URL('../../dados/transporte/brasil-frota.json', import.meta.url);
const UA = { 'User-Agent': 'Mozilla/5.0' };
const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
// Grupos de tipo (colunas da Senatran → grupo do site).
const GRUPOS = {
  carros: ['AUTOMOVEL', 'CAMINHONETE', 'CAMIONETA', 'UTILITARIO'],
  motos: ['MOTOCICLETA', 'MOTONETA', 'CICLOMOTOR', 'TRICICLO', 'QUADRICICLO', 'SIDE-CAR'],
  caminhoes: ['CAMINHAO', 'CAMINHAO TRATOR'],
  onibus: ['ONIBUS', 'MICRO-ONIBUS'],
  reboques: ['REBOQUE', 'SEMI-REBOQUE'],
};
// Combustível → grupo. Elétrico puro = só bateria; híbrido = elétrico junto com outro combustível.
const combustivel = (c) => {
  const s = c.toUpperCase();
  if (/^ELETRICO(\/FONTE (EXTERNA|INTERNA))?$/.test(s)) return 'eletrico';
  if (/ELETRIC|HIBRIDO/.test(s)) return 'hibrido';
  if (/ALCOOL\/GASOLINA|GASOLINA\/ALCOOL/.test(s)) return 'flex';
  if (/^GASOLINA$/.test(s)) return 'gasolina';
  if (/^ALCOOL$|^ETANOL$/.test(s)) return 'etanol';
  if (/^DIESEL$/.test(s)) return 'diesel';
  if (/GAS/.test(s)) return 'gas';
  if (/SEM INFORM|NAO IDENT|NÃO IDENT|NAO SE APLICA|NÃO SE APLICA|VIDE/.test(s)) return 'semInformacao';
  return 'outros';
};
const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
// Nomes da Senatran que não batem com o IBGE (UF|nome Senatran → nome IBGE). Completar se o script avisar.
const APELIDOS = {
  'SP|SAO LUIS DO PARAITINGA': 'SAO LUIZ DO PARAITINGA', 'RN|ASSU': 'ACU', 'RJ|PARATI': 'PARATY', 'MS|BATAIPORA': 'BATAYPORA',
  'PB|SAO DOMINGOS DE POMBAL': 'SAO DOMINGOS', 'TO|SAO VALERIO DA NATIVIDADE': 'SAO VALERIO', 'PE|BELEM DE SAO FRANCISCO': 'BELEM DO SAO FRANCISCO',
  'PE|LAGOA DO ITAENGA': 'LAGOA DE ITAENGA', 'SE|AMPARO DE SAO FRANCISCO': 'AMPARO DO SAO FRANCISCO', 'SC|PRESIDENTE CASTELO BRANCO': 'PRESIDENTE CASTELLO BRANCO',
  'RS|SANTANA DO LIVRAMENTO': 'SANT ANA DO LIVRAMENTO', 'PA|ELDORADO DOS CARAJAS': 'ELDORADO DO CARAJAS', 'MG|SAO TOME DAS LETRAS': 'SAO THOME DAS LETRAS',
  'PR|MUNHOZ DE MELLO': 'MUNHOZ DE MELO', 'MT|POXOREO': 'POXOREU', 'TO|COUTO DE MAGALHAES': 'COUTO MAGALHAES', 'PB|SANTAREM': 'JOCA CLAUDINO',
  'TO|FORTALEZA DO TABOCAO': 'TABOCAO', 'SP|EMBU': 'EMBU DAS ARTES', 'SC|BALNEARIO DE PICARRAS': 'BALNEARIO PICARRAS', 'RO|NOVA DO MAMORE': 'NOVA MAMORE', 'GO|BOM JESUS': 'BOM JESUS DE GOIAS', 'BA|SANTA TERESINHA': 'SANTA TERESINHA', 'RN|BOA SAUDE': 'JANUARIO CICCO', 'MA|PINDARE MIRIM': 'PINDARE MIRIM',
};

const pedir = async (url, tipo = 'text') => {
  for (let t = 1; ; t++) {
    try { const r = await fetch(url, { headers: UA }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return tipo === 'buf' ? Buffer.from(await r.arrayBuffer()) : await r.text(); }
    catch (e) { if (t >= 4) throw new Error(`Não consegui abrir ${url}: ${e.message}`); await new Promise((r) => setTimeout(r, 3000 * t)); }
  }
};
const paginaDoAno = async (a) => { for (const u of PAGINA(a)) { try { const h = await pedir(u); if (/\.xlsx/i.test(h)) return h; } catch {} } return ''; };
const links = (html) => [...html.matchAll(/href="([^"]+\.xlsx)\/@@download\/file"/gi)].map((m) => m[1]);

const ibge = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios', { headers: UA })).json();
const ufDe = (m) => m.microrregiao?.mesorregiao?.UF ?? m['regiao-imediata']?.['regiao-intermediaria']?.UF;
const codigo = new Map(ibge.map((m) => [`${ufDe(m).sigla}|${norm(m.nome)}`, String(m.id)]));
const siglaDoNome = new Map(ibge.map((m) => [norm(ufDe(m).nome), ufDe(m).sigla]));
const semCodigo = new Set();
// Nome que não bate: tenta nome cortado (a Senatran corta em 30 letras) e erro de digitação pequeno (até 2 letras),
// só quando há um único candidato no estado.
const porUF = new Map(); for (const [k, c] of codigo) { const [u, n] = k.split("|"); (porUF.get(u) ?? porUF.set(u, []).get(u)).push([n, c]); }
const distancia = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const aproximado = (sigla, n) => { const l = porUF.get(sigla) ?? []; let c = l.filter(([x]) => n.length >= 25 && x.startsWith(n)); if (c.length === 1) return c[0][1]; c = l.filter(([x]) => distancia(x, n.replace(/0/g, "O")) <= 2); return c.length === 1 ? c[0][1] : undefined; };
const cache = new Map();
const cod = (uf, nome) => { const sigla = uf.length === 2 ? uf : siglaDoNome.get(norm(uf)); const k = `${sigla}|${norm(nome)}`; if (cache.has(k)) return cache.get(k); const c = codigo.get(k) ?? (APELIDOS[k] ? codigo.get(`${sigla}|${APELIDOS[k]}`) : undefined) ?? aproximado(sigla, norm(nome)); cache.set(k, c); if (!c) semCodigo.add(k); return c; };

// Planilha "frota por município e tipo": acha a linha de cabeçalho (UF, MUNICIPIO, TOTAL…) e soma os grupos.
function lerTipo(buf) {
  const w = XLSX.read(buf); const linhas = XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]], { header: 1 });
  const ic = linhas.findIndex((l) => l?.some((c) => norm(c ?? '') === 'MUNICIPIO') && l.some((c) => norm(c ?? '') === 'TOTAL'));
  if (ic < 0) throw new Error('planilha de tipo sem cabeçalho');
  const cab = linhas[ic].map((c) => norm(c ?? '').replace(/ /g, ' '));
  const col = (n) => cab.indexOf(norm(n));
  const out = {};
  for (const l of linhas.slice(ic + 1)) {
    const uf = l[col('UF')], nome = l[col('MUNICIPIO')]; if (!uf || !nome || norm(uf) === 'UF') continue;
    const c = cod(String(uf).trim(), nome); if (!c) continue;
    const v = { total: Number(l[col('TOTAL')]) || 0 };
    for (const [g, tipos] of Object.entries(GRUPOS)) v[g] = tipos.reduce((t, k) => t + (col(k) >= 0 ? Number(l[col(k)]) || 0 : 0), 0);
    out[c] = v;
  }
  return out;
}
function lerCombustivel(buf) {
  const w = XLSX.read(buf); const linhas = XLSX.utils.sheet_to_json(w.Sheets[w.SheetNames[0]], { header: 1 });
  const out = {};
  for (const l of linhas.slice(1)) {
    if (!l?.[0] || !l[1]) continue; const c = cod(String(l[0]).trim(), l[1]); if (!c) continue;
    const g = combustivel(String(l[2] ?? '')); const o = (out[c] ??= {}); o[g] = (o[g] ?? 0) + (Number(l[3]) || 0);
  }
  return out;
}

// 1) Último mês publicado (ano atual, senão o anterior).
const anoAtual = new Date().getFullYear();
let ultimo = null;
for (const a of [anoAtual, anoAtual - 1]) {
  const ls = links(await paginaDoAno(a));
  for (let m = 11; m >= 0 && !ultimo; m--) {
    const re = new RegExp(`munic[^/]*tipo[^/]*${MESES[m].slice(0, 3)}[^/]*${a}\\.xlsx$`, 'i');
    const tipo = ls.find((u) => re.test(u.split('/').at(-1)) && !/especie|eixos|ano_fab|cep|cor|potencia|restricao|combust/i.test(u));
    const comb = ls.find((u) => new RegExp(`combust[^/]*${MESES[m].slice(0, 3)}[^/]*${a}\\.xlsx$`, 'i').test(u.split('/').at(-1)));
    if (tipo && comb) ultimo = { ano: a, mes: m + 1, tipo, comb };
  }
  if (ultimo) break;
}
if (!ultimo) throw new Error('Não achei a planilha do último mês na página da Senatran: o formato mudou.');
console.log(`Último mês: ${ultimo.mes}/${ultimo.ano}`);
const bufTipo = await pedir(BASE + ultimo.tipo + '/@@download/file', 'buf'); console.log('tipo baixado', bufTipo.length);
const atual = lerTipo(bufTipo); console.log('tipo lido', Object.keys(atual).length);
const comb = lerCombustivel(await pedir(BASE + ultimo.comb + '/@@download/file', 'buf'));

// 2) Dezembro dos anos anteriores com a mesma planilha em xlsx.
const dezembros = {};
for (let a = 2016; a < ultimo.ano; a++) {
  if (a === ultimo.ano) break;
  const u = links(await paginaDoAno(a)).find((x) => /munic[^/]*e[_-]?tipo[^/]*dez[^/]*\.xlsx$/i.test(x.split('/').at(-1)) || /frotapormunicipioetipodezembro/i.test(x.split('/').at(-1)));
  if (!u) continue;
  try { dezembros[a] = lerTipo(await pedir(BASE + u + '/@@download/file', 'buf')); console.log(`Dezembro de ${a}: ${Object.keys(dezembros[a]).length} municípios`); }
  catch (e) { console.log(`Dezembro de ${a}: não li (${e.message})`); }
}

const nAtual = Object.keys(atual).length;
if (nAtual < 5500) throw new Error(`Só ${nAtual} municípios com código do IBGE no último mês. Nomes sem código: ${[...semCodigo].slice(0, 20).join(', ')}`);
const total = Object.values(atual).reduce((t, v) => t + v.total, 0);
// Conferência: a frota do Brasil passa de 120 milhões desde 2024.
if (total < 1.2e8 || total > 1.6e8) throw new Error(`Conferência falhou: frota total ${total}.`);
if (semCodigo.size) console.log(`Aviso: ${semCodigo.size} nomes sem código do IBGE (fora do arquivo): ${[...semCodigo].slice(0, 20).join(', ')}`);

const saida = {
  _explicacao: 'Frota de veículos registrados (com placa) em cada município, pelo código do IBGE. "atual" = último mês publicado (ver "mes"); "dezembros" = dezembro dos anos em que a Senatran publicou a mesma planilha. Grupos: carros (automóvel, caminhonete, camioneta, utilitário), motos (motocicleta, motoneta, ciclomotor, triciclo, quadriciclo, side-car), caminhões (caminhão e caminhão trator), ônibus (ônibus e micro-ônibus), reboques; total inclui todos os tipos. "combustivel" do mesmo mês: flex, gasolina, etanol, diesel, gás, elétrico (só bateria), híbrido (elétrico + outro), semInformacao, outros. Frota registrada não é frota que circula: carro que saiu de uso e não foi baixado continua contando.',
  baixadoEm: new Date().toISOString().slice(0, 10),
  fonte: { nome: 'Secretaria Nacional de Trânsito (Senatran), Ministério dos Transportes, frota de veículos (Renavam)', url: PAGINA(ultimo.ano)[0] },
  mes: `${ultimo.ano}-${String(ultimo.mes).padStart(2, '0')}`,
  grupos: GRUPOS,
  atual, combustivel: comb, dezembros,
};
await mkdir(new URL('../../dados/transporte/', import.meta.url), { recursive: true });
await writeFile(SAIDA, JSON.stringify(saida) + '\n');
console.log(`Pronto: ${nAtual} municípios, frota total ${total}, dezembros: ${Object.keys(dezembros).join(', ')} → dados/transporte/brasil-frota.json`);
