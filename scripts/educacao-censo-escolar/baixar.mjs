// Tema Educação: Censo Escolar da Educação Básica (INEP), pelos microdados por escola.
//  - Matrículas por etapa (creche, pré-escola, anos iniciais, anos finais, ensino médio, EJA, educação profissional,
//    educação especial) e por rede (federal, estadual, municipal, privada); matrículas por série (1º ano à 3ª série);
//    matrículas em tempo integral.
//  - Escolas em funcionamento com alunos, por rede, e o que elas têm: internet para os alunos, biblioteca ou sala de
//    leitura, laboratório de ciências, quadra, água potável, esgoto na rede pública, algum recurso de acessibilidade,
//    número de salas de aula usadas. Contamos as escolas e também os alunos dessas escolas.
// Brasil, estados e os municípios de UF (padrão SP). O lugar é o município da escola.
// Gera: dados/educacao/brasil-escolas.json e dados/educacao/brasil-<uf>-escolas.json
// Como rodar (na pasta statworld):  node scripts/educacao-censo-escolar/baixar.mjs   (baixa ~540 MB; demora uns 5 minutos)
// Ano: ANO=2025 (padrão: o mais recente publicado).

import { writeFile, readFile, mkdir, readdir, stat } from 'node:fs/promises';
import { createReadStream, chmodSync, existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const UF = (process.env.UF ?? 'SP').toUpperCase(), uf2 = UF.toLowerCase();
const sete = createRequire(import.meta.url)('7zip-bin');
const PASTA = join(tmpdir(), 'statworld-censo-escolar');
await mkdir(PASTA, { recursive: true });

// O INEP às vezes põe "_" no fim do nome do arquivo novo (microdados_censo_escolar_2025_.zip).
async function baixar(ano) {
  for (const nome of [`microdados_censo_escolar_${ano}.zip`, `microdados_censo_escolar_${ano}_.zip`]) {
    const zip = join(PASTA, nome);
    if (existsSync(zip) && (await stat(zip)).size > 1e8) return zip;
    const url = `https://download.inep.gov.br/dados_abertos/${nome}`;
    let cod = '';
    try { cod = execFileSync('curl', ['-sk', '-r', '0-0', '-o', process.platform === 'win32' ? 'NUL' : '/dev/null', '-w', '%{http_code}', '-m', '60', url], { encoding: 'utf8' }); } catch { /* sem resposta: tenta o outro nome ou o ano anterior */ }
    if (cod !== '206' && cod !== '200') continue;
    console.log(`Baixando ${url} ...`);
    execFileSync('curl', ['-sk', '--retry', '3', '-m', '1800', '-o', zip, url]);
    return zip;
  }
  return null;
}
let ANO = Number(process.env.ANO) || new Date().getFullYear(), zip = null;
for (; ANO > 2020 && !(zip = await baixar(ANO)); ANO--);
if (!zip) throw new Error('Não achei os microdados do Censo Escolar no site do INEP.');
const destino = join(PASTA, String(ANO));
if (process.platform !== 'win32') chmodSync(sete.path7za, 0o755);
if (!existsSync(destino)) execFileSync(sete.path7za, ['x', '-y', `-o${destino}`, zip, '*Tabela_Escola*', '*Tabela_Matricula*', '-r'], { stdio: 'ignore' });
async function achar(dir, re) { for (const e of await readdir(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) { const r = await achar(p, re); if (r) return r; } else if (re.test(e.name)) return p; } return null; }
const ARQ_ESC = await achar(destino, /^Tabela_Escola_.*\.csv$/i), ARQ_MAT = await achar(destino, /^Tabela_Matricula_.*\.csv$/i);
if (!ARQ_ESC || !ARQ_MAT) throw new Error('Os microdados mudaram de formato: não achei Tabela_Escola ou Tabela_Matricula.');
console.log(`Censo Escolar ${ANO}: ${ARQ_ESC}`);

// Lê um CSV do INEP (";" e latin1), linha a linha.
async function* linhas(arq) {
  const rl = createInterface({ input: createReadStream(arq, { encoding: 'latin1' }), crlfDelay: Infinity });
  let cab = null;
  for await (const l of rl) { const c = l.split(';'); if (!cab) { cab = Object.fromEntries(c.map((n, i) => [n.trim(), i])); continue; } yield { c, cab }; }
}
const REDES = ['federal', 'estadual', 'municipal', 'privada']; // TP_DEPENDENCIA 1..4
const ETAPAS = { creche: 'QT_MAT_INF_CRE', pre: 'QT_MAT_INF_PRE', ef1: 'QT_MAT_FUND_AI', ef2: 'QT_MAT_FUND_AF', em: 'QT_MAT_MED', eja: 'QT_MAT_EJA', prof: 'QT_MAT_PROF', esp: 'QT_MAT_ESP' };
const SERIES = ['QT_MAT_FUND_AI_1', 'QT_MAT_FUND_AI_2', 'QT_MAT_FUND_AI_3', 'QT_MAT_FUND_AI_4', 'QT_MAT_FUND_AI_5', 'QT_MAT_FUND_AF_6', 'QT_MAT_FUND_AF_7', 'QT_MAT_FUND_AF_8', 'QT_MAT_FUND_AF_9', 'QT_MAT_MED_1', 'QT_MAT_MED_2', 'QT_MAT_MED_3'];
const INFRA = { net: (g) => g('IN_INTERNET_ALUNOS'), bib: (g) => g('IN_BIBLIOTECA_SALA_LEITURA'), lab: (g) => g('IN_LABORATORIO_CIENCIAS'), quadra: (g) => g('IN_QUADRA_ESPORTES'),
  agua: (g) => g('IN_AGUA_POTAVEL'), esgoto: (g) => g('IN_ESGOTO_REDE_PUBLICA'), acess: (g) => { const v = g('IN_ACESSIBILIDADE_INEXISTENTE'); return v == null ? null : 1 - v; } };

// Acumuladores por lugar: "BR", sigla do estado ou código do município (7 dígitos).
const L = {};
const novo = () => ({ mat: Object.fromEntries(Object.keys(ETAPAS).map((e) => [e, [0, 0, 0, 0]])), total: [0, 0, 0, 0], serie: SERIES.map(() => 0), integral: 0, integralBase: 0,
  esc: [0, 0, 0, 0], infra: Object.fromEntries(Object.keys(INFRA).map((k) => [k, { pub: [0, 0, 0, 0], pri: [0, 0, 0, 0] }])), salas: { pub: [], pri: [] } });
const lugares = (uf, mun) => ['BR', uf, ...(uf === UF ? [mun] : [])];
const num = (x) => { const v = Number(x); return Number.isFinite(v) ? v : 0; };

// 1) Matrículas por escola.
const matEsc = new Map();
// Alunos da rede municipal em cada município do Brasil (para o gasto por aluno do estado: tira as prefeituras sem declaração).
const redeMun = {};
let n = 0;
for await (const { c, cab } of linhas(ARQ_MAT)) {
  const g = (k) => num(c[cab[k]]), r = g('TP_DEPENDENCIA') - 1; if (r < 0 || r > 3) continue;
  const uf = c[cab.SG_UF], mun = c[cab.CO_MUNICIPIO], bas = g('QT_MAT_BAS');
  matEsc.set(c[cab.CO_ENTIDADE], bas);
  if (r === 2) redeMun[mun] = (redeMun[mun] ?? 0) + bas;
  for (const k of lugares(uf, mun)) {
    const x = (L[k] ??= novo());
    for (const [e, col] of Object.entries(ETAPAS)) x.mat[e][r] += g(col);
    x.total[r] += bas;
    SERIES.forEach((col, i) => { x.serie[i] += g(col); });
    x.integral += g('QT_MAT_BAS_INT'); x.integralBase += bas;
  }
  if (++n % 50000 === 0) console.log(`  ${n} escolas com matrícula`);
}
// 2) Escolas em funcionamento com alunos e o que elas têm.
for await (const { c, cab } of linhas(ARQ_ESC)) {
  if (c[cab.TP_SITUACAO_FUNCIONAMENTO] !== '1') continue;
  const id = c[cab.CO_ENTIDADE], bas = matEsc.get(id); if (!bas) continue;
  const r = num(c[cab.TP_DEPENDENCIA]) - 1; if (r < 0 || r > 3) continue;
  const g = (k) => { const v = c[cab[k]]; return v === '' || v == null ? null : Number(v); };
  const lado = r === 3 ? 'pri' : 'pub';
  const salas = g('QT_SALAS_UTILIZADAS');
  for (const k of lugares(c[cab.SG_UF], c[cab.CO_MUNICIPIO])) {
    const x = L[k]; if (!x) continue;
    x.esc[r]++;
    for (const [it, f] of Object.entries(INFRA)) { const v = f(g); if (v == null) continue; const a = x.infra[it][lado]; a[0]++; a[2] += bas; if (v === 1) { a[1]++; a[3] += bas; } }
    if (salas != null && salas > 0) x.salas[lado].push(salas);
  }
}
const r1 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10) / 10);
const pct = (a, b) => (b ? r1((a / b) * 100) : null);
const mediana = (a) => { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
// Saída de um lugar: contagens (para somar e para as partes) e porcentagens de infraestrutura.
// "prof" do INEP inclui o técnico integrado ao ensino médio (que já está em "em"): para as partes que somam 100%,
// "profFora" = total − as outras etapas = educação profissional fora do ensino médio (concomitante, subsequente, FIC).
const fora = (x) => [0, 1, 2, 3].map((r) => Math.max(0, x.total[r] - ['creche', 'pre', 'ef1', 'ef2', 'em', 'eja'].reduce((s, e) => s + x.mat[e][r], 0)));
const saida = (x) => x && {
  matriculas: { ...x.mat, profFora: fora(x) }, total: x.total, porSerie: x.serie, integralPct: pct(x.integral, x.integralBase),
  escolas: x.esc,
  // infra[item] = { pub: [escolas com resposta, com o item, alunos com resposta, alunos com o item] , pri: [...] }
  infra: Object.fromEntries(Object.entries(x.infra).map(([k, v]) => [k, { pub: { escolas: pct(v.pub[1], v.pub[0]), alunos: pct(v.pub[3], v.pub[2]) }, pri: { escolas: pct(v.pri[1], v.pri[0]), alunos: pct(v.pri[3], v.pri[2]) } }])),
  salasMediana: { pub: mediana(x.salas.pub), pri: mediana(x.salas.pri) },
};
const estados = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const pMun = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-municipios.json', import.meta.url), 'utf8')).indicadores.estimativa;
const est = estados.find((e) => e.sigla === UF);
const cod7 = Object.keys(pMun.valores).filter((c) => c.startsWith(String(est.id)));

const fontes = {
  censoEscolar: { nome: 'INEP', publicacao: `Censo Escolar da Educação Básica ${ANO}, microdados (tabelas de escolas e de matrículas)`, url: 'https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/microdados/censo-escolar' },
};
const comum = {
  periodo: String(ANO), frequencia: 'anual', baixadoEm: new Date().toISOString().slice(0, 10), fontes, redes: REDES, etapas: Object.keys(ETAPAS),
  calculo: `Matrículas e escolas do Censo Escolar ${ANO} (data de referência: a última quarta-feira de maio), somadas pelo município da escola. Redes: federal, estadual, municipal e privada. A educação especial conta os alunos com deficiência em classes comuns e em classes exclusivas e também aparece dentro das outras etapas. Educação profissional: "prof" inclui o técnico integrado ao ensino médio; "profFora" só a que não está dentro do médio (as partes somam o total). Infraestrutura: escolas em funcionamento com pelo menos um aluno; a parte é das escolas que responderam o item.`,
};
const dir = new URL('../../dados/educacao/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('brasil-escolas.json', dir), JSON.stringify({ _explicacao: 'Educação: Censo Escolar, Brasil (BR) e estados. Listas por rede na ordem de "redes". Gerado por scripts/educacao-censo-escolar/baixar.mjs. Não edite à mão.', ...comum,
  valores: Object.fromEntries(['BR', ...estados.map((e) => e.sigla)].map((k) => [k, saida(L[k]) ?? null])), alunosRedeMunicipal: redeMun }));
await writeFile(new URL(`brasil-${uf2}-escolas.json`, dir), JSON.stringify({ _explicacao: `Educação: Censo Escolar, municípios de ${UF} (código do IBGE). Gerado por scripts/educacao-censo-escolar/baixar.mjs. Não edite à mão. null = nenhuma escola com aluno no município.`, ...comum,
  valores: Object.fromEntries(cod7.map((c) => [c, saida(L[c]) ?? null])) }));
const b = L.BR;
console.log(`Pronto. Brasil ${ANO}: ${b.total.reduce((s, x) => s + x, 0)} matrículas, ${b.esc.reduce((s, x) => s + x, 0)} escolas. ${UF}: ${cod7.filter((c) => L[c]).length} de ${cod7.length} municípios com escola.`);
