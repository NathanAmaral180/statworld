// Gases de efeito estufa do Brasil, de cada estado e de cada cidade (SEEG, Observatório do Clima), em CO₂ equivalente (GWP-AR5).
// Gera: dados/ambiente/brasil-emissoes.json (Brasil e estados: setores, fontes e remoções ano a ano)
//       dados/ambiente/brasil-emissoes-municipios.json (cada cidade no último ano: setores, remoções e fonte que mais emite)
// Como rodar (na pasta statworld):  node scripts/ambiente-emissoes/seeg.mjs [planilha.xlsx]
//   Sem caminho, baixa a planilha (229 MB). Versão nova: trocar VERSAO, FIM e URL e conferir se aparece categoria nova.
import { openSync, readSync, createReadStream, statSync, existsSync } from 'node:fs';
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { createInflateRaw, inflateRawSync } from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { StringDecoder } from 'node:string_decoder';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const VERSAO = 14, INI = 1990, FIM = 2025; // o uso da terra só é calculado desde 1990: antes disso o total não seria o total
const URL = 'https://seeg.obass.haus/wp-content/uploads/2026/11/Dados-municipais-resumido-CO2e-GWP-AR5-14.0.xlsx';
const SETORES = { 'Mudança de Uso da Terra e Floresta': 'ut', 'Agropecuária': 'ag', 'Energia': 'en', 'Processos Industriais': 'ip', 'Resíduos': 're' };
const S = Object.values(SETORES);
// Categoria (ou categoria|subcategoria) da planilha em fontes com nome simples. Categoria que não estiver aqui para o programa.
const FONTES = {
  desmate: ['ut', 'Alterações de uso da terra|Desmatamento', 'Carbono orgânico no solo|Desmatamento', 'Resíduos florestais|Desmatamento'],
  outraterra: ['ut', 'Alterações de uso da terra|Outras mudanças de uso da terra', 'Alterações de uso da terra|Regeneração'],
  gado: ['ag', 'Fermentação entérica'], esterco: ['ag', 'Manejo de dejetos animais'], solo: ['ag', 'Solos manejados'], arroz: ['ag', 'Cultivo de arroz'], palha: ['ag', 'Queima de resíduos agrícolas'],
  transporte: ['en', 'Transportes'], industria: ['en', 'Industrial'], combustivel: ['en', 'Produção de combustíveis'], luz: ['en', 'Geração de eletricidade (serviço público)'],
  casas: ['en', 'Residencial', 'Comercial', 'Público'], maquinas: ['en', 'Agropecuária'],
  metal: ['ip', 'Produção de metais'], cimento: ['ip', 'Produtos minerais'],
  outrosip: ['ip', 'Indústria química', 'Produção e uso de CFs', 'Produção e uso de HFCs', 'Uso de SF6 em equipamentos elétricos', 'Uso não-energético de combustíveis e solventes em outros setores'],
  lixo: ['re', 'Disposição final', 'Incineração ou queima a céu aberto', 'Tratamento biológico de resíduos sólidos'], esgoto: ['re', 'Efluentes domésticos', 'Efluentes líquidos industriais'],
};
const F = Object.keys(FONTES), deFonte = new Map(Object.entries(FONTES).flatMap(([id, [s, ...cs]]) => cs.map((c) => [`${s}|${c}`, F.indexOf(id)])));
const soma = (xs) => xs.reduce((a, b) => a + b, 0);

let arq = process.argv[2];
if (!arq) {
  const pasta = join(tmpdir(), 'statworld-seeg'); await mkdir(pasta, { recursive: true }); arq = join(pasta, `seeg-${VERSAO}.xlsx`);
  if (!existsSync(arq) || statSync(arq).size < 2e8) { console.log('Baixando a planilha do SEEG (229 MB)'); execFileSync('curl', ['-sfL', '--retry', '3', '-m', '1800', '-o', arq, URL]); }
}
// A aba de dados tem ~870 MB por dentro: é lida aos pedaços, linha por linha.
const T = statSync(arq).size, fd = openSync(arq, 'r');
const ler = (p, n) => { const b = Buffer.alloc(n); readSync(fd, b, 0, n, p); return b; };
const fim = ler(T - 22, 22); if (fim.readUInt32LE(0) !== 0x06054b50) throw new Error('A planilha veio incompleta');
const dir = ler(fim.readUInt32LE(16), fim.readUInt32LE(12)), dentro = {};
for (let n = fim.readUInt16LE(10), p = 0; n > 0; n--) {
  const ln = dir.readUInt16LE(p + 28), o = dir.readUInt32LE(p + 42), h = ler(o, 30);
  dentro[dir.toString('utf8', p + 46, p + 46 + ln)] = { i: o + 30 + h.readUInt16LE(26) + h.readUInt16LE(28), t: dir.readUInt32LE(p + 20) };
  p += 46 + ln + dir.readUInt16LE(p + 30) + dir.readUInt16LE(p + 32);
}
const abrir = (n) => { const e = dentro[n]; return inflateRawSync(ler(e.i, e.t)).toString('utf8'); };
const limpo = (s) => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const textos = [...abrir('xl/sharedStrings.xml').matchAll(/<si>(.*?)<\/si>/gs)].map((m) => limpo(m[1]));
const abas = [...abrir('xl/workbook.xml').matchAll(/<sheet name="([^"]+)"/g)].map((m) => m[1]);
async function* linhas() {
  const e = dentro[`xl/worksheets/sheet${abas.indexOf('Dados') + 1}.xml`], d = new StringDecoder('utf8'); let resto = '';
  for await (const c of createReadStream(arq, { start: e.i, end: e.i + e.t - 1, highWaterMark: 1 << 20 }).pipe(createInflateRaw({ chunkSize: 1 << 20 }))) {
    const t = resto + d.write(c), ate = t.lastIndexOf('</row>') + 6; if (ate < 6) { resto = t; continue; }
    for (const m of t.slice(0, ate).matchAll(/<row [^>]*>(.*?)<\/row>/gs)) {
      const r = [];
      for (const x of m[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
        const v = x[3] && /<v>([^<]*)<\/v>/.exec(x[3]); if (!v) continue;
        let k = 0; for (const l of x[1]) k = k * 26 + l.charCodeAt(0) - 64;
        r[k - 1] = /t="s"/.test(x[2]) ? textos[+v[1]] : v[1];
      }
      if (r.length) yield r;
    }
    resto = t.slice(ate);
  }
}

const geo = JSON.parse(await readFile('dados/geo/brasil-estados.json', 'utf8')).unidades, nomes = JSON.parse(await readFile('dados/geo/brasil-municipios-nomes.json', 'utf8')).nomes;
const sigla = Object.fromEntries(geo.map((u) => [u.nome, u.sigla]));
const N = FIM - INI + 1, novo = () => ({ s: S.map(() => new Float64Array(N)), r: new Float64Array(N), f: F.map(() => new Float64Array(N)) });
const L = Object.fromEntries(['BR', 'NA', ...geo.map((u) => u.sigla)].map((s) => [s, novo()])), M = {};
const fora = { 'Emissão NCI': 0, 'Remoção NCI': 0, Bunker: 0 }; let cab = null, col0, negativos = 0, semCidade = 0, lidas = 0;
for await (const r of linhas()) {
  if (!cab) { cab = r; col0 = r.indexOf(String(INI)); if (r[0] !== 'Emissão/Remoção/Bunker' || r[6] !== 'Estado' || r[8] !== 'ID Território' || r[col0 + N - 1] !== String(FIM) || r.length !== col0 + N) throw new Error('As colunas da planilha mudaram'); continue; }
  lidas++;
  const [tipo, setor, cat, sub, , , estado, cidade, id] = r, v = Array.from({ length: N }, (_, i) => Number(r[col0 + i] ?? 0)), ult = v[N - 1];
  if (v.some((x) => !isFinite(x))) throw new Error(`Valor que não é número: ${r.slice(0, 9)}`);
  if (tipo in fora) { fora[tipo] += ult; continue; }       // não entram no inventário oficial nem no total do SEEG
  if (tipo !== 'Emissão' && tipo !== 'Remoção') throw new Error(`Tipo desconhecido: ${tipo}`);
  const s = S.indexOf(SETORES[setor]); if (s < 0) throw new Error(`Setor desconhecido: ${setor}`);
  const uf = estado === 'Não Alocado' ? 'NA' : sigla[estado]; if (!uf) throw new Error(`Estado desconhecido: ${estado}`);
  const f = tipo === 'Emissão' ? deFonte.get(`${S[s]}|${cat}`) ?? deFonte.get(`${S[s]}|${cat}|${sub}`) : 0; if (f === undefined) throw new Error(`Categoria desconhecida: ${setor} | ${cat} | ${sub}`);
  // Código da cidade: 1 + código do IBGE. "NA" = a fonte não soube dizer a cidade.
  const cod = String(id).slice(1), alvos = [L.BR, L[uf]];
  if (!cidade.startsWith('NA (') && cidade !== 'BR (NA)') { if (!nomes[cod]) throw new Error(`Cidade sem nome: ${id} ${cidade}`); alvos.push(M[cod] ??= { s: S.map(() => 0), r: 0, f: new Float64Array(F.length) }); }
  else if (tipo === 'Emissão') semCidade += ult;
  for (const a of alvos) {
    const cid = !a.r.length;
    if (tipo === 'Remoção') { if (cid) a.r += ult; else v.forEach((x, i) => { a.r[i] += x; }); continue; }
    if (cid) a.s[s] += ult; else v.forEach((x, i) => { a.s[s][i] += x; });
    if (cid) a.f[f] += ult; else v.forEach((x, i) => { a.f[f][i] += x; });
  }
  if (tipo === 'Emissão') negativos += soma(v.filter((x) => x < 0));
}

// ---------- conferências ----------
const ok = (n, c) => { console.log(`${c ? 'ok  ' : 'ERRO'} ${n}`); if (!c) process.exitCode = 1; };
const bruta = (l, i = N - 1) => soma(l.s.map((x) => x[i])), mi = (v) => (v / 1e6).toFixed(1), ufs = geo.map((u) => u.sigla).sort();
ok(`${lidas} linhas lidas`, lidas > 3e5);
ok(`estados + não alocado = Brasil em todos os anos`, Array.from({ length: N }, (_, i) => Math.abs(soma([...ufs, 'NA'].map((u) => bruta(L[u], i))) - bruta(L.BR, i))).every((d) => d < 1));
ok(`fontes somam os setores`, Object.values(L).every((l) => S.every((s, k) => Math.abs(soma(F.map((f, j) => (FONTES[f][0] === s ? l.f[j][N - 1] : 0))) - l.s[k][N - 1]) < 1)));
ok(`cidades + sem cidade = Brasil`, Math.abs(soma(Object.values(M).map((m) => soma(m.s))) + semCidade - bruta(L.BR)) < 10);
ok(`${Object.keys(M).length} cidades`, Object.keys(M).length >= 5570);
ok('remoções nunca positivas', [...Object.values(L)].every((l) => l.r.every((x) => x <= 0)) && Object.values(M).every((m) => m.r <= 0));
ok('nenhum setor negativo em estado', Object.values(L).every((l) => l.s.every((x) => x.every((y) => y >= 0))));
console.log('Cidades com setor negativo:', Object.entries(M).filter(([, m]) => m.s.some((x) => x < 0)).map(([c, m]) => `${nomes[c]} ${m.s.map(Math.round)}`).join('; ') || 'nenhuma', '| soma dos negativos de todos os anos:', mi(negativos), 'mi t');
console.log(`Brasil ${FIM}: bruta ${mi(bruta(L.BR))}, remoções ${mi(L.BR.r[N - 1])}, líquida ${mi(bruta(L.BR) + L.BR.r[N - 1])} | sem estado ${mi(bruta(L.NA))}, sem cidade ${mi(semCidade)} | fora da conta: ${Object.entries(fora).map(([k, v]) => `${k} ${mi(v)}`).join(', ')}`);
console.log('Quem mais emite:', ufs.map((u) => { const t = bruta(L[u]), o = S.map((s, k) => [s, (L[u].s[k][N - 1] / t) * 100]).sort((a, b) => b[1] - a[1]); return `${u} ${o[0][0]} ${o[0][1].toFixed(0)} (${o[1][0]} ${o[1][1].toFixed(0)})`; }).join(', '));

const cabeca = { _explicacao: 'Gases de efeito estufa em toneladas de CO₂ equivalente (GWP-AR5), estimativas do SEEG. Gerado por scripts/ambiente-emissoes/seeg.mjs. Não edite à mão.', fonte: `SEEG ${VERSAO} (Observatório do Clima)`, versao: VERSAO, licenca: 'CC BY 4.0',
  baixadoEm: statSync(arq).mtime.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }), periodo: [INI, FIM], unidade: 't CO₂e', setores: S, fontes: F.map((f) => [f, FONTES[f][0]]) };
// População estimada do IBGE no mesmo ano, guardada aqui: o arquivo da Demografia só tem os dois anos mais recentes.
const popDe = async (f) => Object.values(JSON.parse(await readFile(`dados/demografia/${f}.json`, 'utf8')).indicadores).find((i) => i.unidade === 'pessoas' && i.frequencia !== 'censo' && i.periodo === String(FIM))?.valores;
const popE = await popDe('brasil-estados'), popM = await popDe('brasil-municipios');
if (!popE || !popM) throw new Error(`Sem população estimada de ${FIM} em dados/demografia (tabela 6579 do IBGE)`);
ok('população em todos os estados', ['BR', ...ufs].every((u) => popE[u] > 0)); console.log('Cidades sem população:', Object.keys(M).filter((c) => !popM[c]).map((c) => nomes[c]).join(', ') || 'nenhuma');
const r0 = (x) => Math.round(x) || 0;
await writeFile('dados/ambiente/brasil-emissoes.json', JSON.stringify({ ...cabeca, nota: 'setores[setor][ano] e fontes[fonte][ano]; remocoes = o que a vegetação tirou do ar (negativo); NA = o que a fonte não liga a nenhum estado (entra no Brasil)', lugares: Object.fromEntries(['BR', 'NA', ...ufs].map((u) => [u, { setores: L[u].s.map((x) => [...x].map(r0)), remocoes: [...L[u].r].map(r0), fontes: L[u].f.map((x) => [...x].map(r0)), pop: popE[u] ?? null }])) }));
await writeFile('dados/ambiente/brasil-emissoes-municipios.json', JSON.stringify({ ...cabeca, nota: `Só ${FIM}. s = setores, r = remoções, f = [fonte que mais emite, quanto], p = população`, municipios: Object.fromEntries(Object.entries(M).sort(([a], [b]) => a.localeCompare(b)).map(([c, m]) => { const k = m.f.indexOf(Math.max(...m.f)); return [c, { s: m.s.map(r0), r: r0(m.r), f: [k, r0(m.f[k])], p: popM[c] ?? null }]; })) }));
