// Tema Política: resultado das eleições gerais (TSE, dados abertos), por Brasil, estado e os municípios e zonas de UF (padrão SP).
//  - Presidente, governador e senador: votos de cada candidato (1º e 2º turno), comparecimento, abstenção, brancos e nulos.
//  - Deputados federais, estaduais e distritais: quem foi eleito (com os votos), bancadas por partido e por estado,
//    votos de cada partido (nominais + legenda) e, nos municípios de UF, os 5 mais votados.
//  - Candidatos: só dados públicos de candidatura (nome de urna, número, partido, federação, gênero, cor ou raça, idade,
//    escolaridade, ocupação, situação). Nunca CPF, e-mail ou título de eleitor.
// Gera: dados/politica/brasil-eleicoes-<ano>.json e dados/politica/brasil-<uf>-eleicoes-<ano>.json
// Como rodar (na pasta statworld):  node scripts/eleicoes/baixar.mjs   (baixa ~500 MB; demora uns 10 minutos)
// Ano: ANO=2026 (padrão). Estado dos municípios: UF=SP. Baixar de novo mesmo com os arquivos guardados: NOVO=1.

import { writeFile, mkdir, stat, rm } from 'node:fs/promises';
import { existsSync, chmodSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ANO = Number(process.env.ANO) || 2026;
const UF = (process.env.UF ?? 'SP').toUpperCase(), uf2 = UF.toLowerCase();
const sete = createRequire(import.meta.url)('7zip-bin');
if (process.platform !== 'win32') chmodSync(sete.path7za, 0o755);
const PASTA = join(tmpdir(), 'statworld-eleicoes');
await mkdir(PASTA, { recursive: true });
const BASE = 'https://cdn.tse.jus.br/estatistica/sead/odsele';
const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

// Cargos do TSE (CD_CARGO). Vices e suplentes não entram.
const CARGOS = { 1: 'presidente', 3: 'governador', 5: 'senador', 6: 'deputadoFederal', 7: 'deputadoEstadual', 8: 'deputadoDistrital' };
const MAJ = new Set([1, 3, 5]);

async function baixar(pasta) {
  const nome = `${pasta}_${ANO}.zip`, zip = join(PASTA, nome);
  if (!process.env.NOVO && existsSync(zip) && (await stat(zip)).size > 1e5) return zip;
  console.log(`Baixando ${BASE}/${pasta}/${nome} ...`);
  execFileSync('curl', ['-sf', '--retry', '3', '-m', '3600', '-o', zip, `${BASE}/${pasta}/${nome}`]);
  return zip;
}

// Lê um CSV de dentro do .zip sem descompactar no disco (";", aspas, latin1).
async function* linhas(zip, arquivo) {
  const p = spawn(sete.path7za, ['x', '-so', zip, arquivo], { stdio: ['ignore', 'pipe', 'ignore'] });
  p.stdout.setEncoding('latin1');
  const rl = createInterface({ input: p.stdout, crlfDelay: Infinity });
  let cab = null;
  for await (const l of rl) {
    if (!l) continue;
    const c = l.split(';').map((s) => (s.startsWith('"') ? s.slice(1, -1) : s));
    if (!cab) { cab = Object.fromEntries(c.map((n, i) => [n, i])); continue; }
    yield (k) => c[cab[k]];
  }
}
const num = (x) => { const v = Number(x); return Number.isFinite(v) ? v : 0; };
const vazio = (x) => (x == null || x === '' || x.startsWith('#') ? null : x);

// Códigos de município: o TSE usa os seus (5 dígitos). Ligamos aos do IBGE pelo nome dentro do estado.
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
// Nomes que o TSE escreve diferente do IBGE (achados ao rodar; acrescente aqui se aparecer "sem código do IBGE").
const APELIDOS = { 'SP|MOJI MIRIM': 'MOGI MIRIM', 'SP|EMBU': 'EMBU DAS ARTES', 'SP|SAO LUIS DO PARAITINGA': 'SAO LUIZ DO PARAITINGA', 'SP|FLORINIA': 'FLORINEA', 'SP|BIRITIBA MIRIM': 'BIRITIBA MIRIM' };
const ibge = {};
{
  const r = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios');
  if (!r.ok) throw new Error('O IBGE não respondeu (lista de municípios).');
  for (const m of await r.json()) {
    const uf = m.microrregiao?.mesorregiao?.UF?.sigla ?? m['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla;
    ibge[`${uf}|${norm(m.nome)}`] = String(m.id);
  }
}
const tseIbge = {}, semCodigo = new Set();
function codIbge(uf, cod, nome) {
  if (tseIbge[cod] !== undefined) return tseIbge[cod];
  const n = norm(nome), k = `${uf}|${APELIDOS[`${uf}|${n}`] ?? n}`;
  const id = ibge[k] ?? null;
  if (!id && uf !== 'ZZ') semCodigo.add(`${uf} ${nome} (TSE ${cod})`);
  return (tseIbge[cod] = id);
}

// ---------- 1) Candidatos ----------
const zCand = await baixar('consulta_cand');
const cand = {};
const idade = (nasc) => {
  const m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(nasc ?? ''); if (!m) return null;
  const d = new Date(`${m[3]}-${m[2]}-${m[1]}`), e = new Date(`${ANO}-10-01`);
  let a = e.getFullYear() - d.getFullYear(); if (e < new Date(e.getFullYear(), d.getMonth(), d.getDate())) a--; return a;
};
for (const arq of ['BR', ...UFS]) {
  for await (const g of linhas(zCand, `consulta_cand_${ANO}_${arq}.csv`)) {
    const cargo = num(g('CD_CARGO')); if (!CARGOS[cargo]) continue;
    const sq = g('SQ_CANDIDATO'), turno = num(g('NR_TURNO')), sit = vazio(g('DS_SIT_TOT_TURNO'));
    const velho = cand[sq];
    if (velho && velho._turno >= turno) continue; // fica a situação do último turno
    cand[sq] = {
      _turno: turno, cargo: CARGOS[cargo], uf: g('SG_UF') === 'BR' ? null : g('SG_UF'),
      nome: g('NM_URNA_CANDIDATO'), numero: g('NR_CANDIDATO'),
      partido: g('SG_PARTIDO'), nomePartido: g('NM_PARTIDO'), numeroPartido: g('NR_PARTIDO'),
      federacao: vazio(g('SG_FEDERACAO')), coligacao: vazio(g('NM_COLIGACAO')) === 'PARTIDO ISOLADO' ? null : vazio(g('NM_COLIGACAO')),
      genero: vazio(g('DS_GENERO')), corRaca: vazio(g('DS_COR_RACA')), idade: idade(g('DT_NASCIMENTO')),
      escolaridade: vazio(g('DS_GRAU_INSTRUCAO')), ocupacao: vazio(g('DS_OCUPACAO')), situacao: sit,
    };
  }
}
const eleito = (c) => /^ELEITO/.test(c?.situacao ?? '');
// Estado em que o TSE ainda não fechou os deputados (situação em branco para todos): fica "pendente", nunca zero.
// Ex.: em 10 dez 2026, os deputados do Amapá estavam assim nos dados abertos.
const pendentes = {};
{
  const tem = {}, temEleito = {};
  for (const c of Object.values(cand)) {
    if (!/^deputado/.test(c.cargo) || !c.uf) continue;
    tem[`${c.cargo}|${c.uf}`] = true; if (eleito(c)) temEleito[`${c.cargo}|${c.uf}`] = true;
  }
  for (const k of Object.keys(tem)) if (!temEleito[k]) { const [cargo, uf] = k.split('|'); (pendentes[cargo] ??= []).push(uf); }
}

// ---------- 2) Comparecimento, brancos e nulos ----------
// Lugares: "BR", sigla do estado, "ZZ" (exterior), código do IBGE (municípios de UF) e "<código>-<zona>" (zonas de UF).
const zDet = await baixar('detalhe_votacao_munzona');
const comp = {}; // comp[cargo][turno][lugar] = { aptos, comparecimento, abstencoes, validos, brancos, nulos, secoes }
let geradoEm = null, datas = {};
function somaComp(cargo, turno, lugar, g) {
  const o = (((comp[cargo] ??= {})[turno] ??= {})[lugar] ??= { aptos: 0, comparecimento: 0, abstencoes: 0, validos: 0, brancos: 0, nulos: 0, secoes: 0 });
  o.aptos += num(g('QT_APTOS')); o.comparecimento += num(g('QT_COMPARECIMENTO')); o.abstencoes += num(g('QT_ABSTENCOES'));
  o.validos += num(g('QT_TOTAL_VOTOS_VALIDOS')); o.brancos += num(g('QT_VOTOS_BRANCOS')); o.nulos += num(g('QT_TOTAL_VOTOS_NULOS'));
  o.secoes += num(g('QT_TOTAL_SECOES'));
}
const lugaresDe = (g, comMun) => {
  const uf = g('SG_UF'), L = ['BR', uf];
  if (comMun && uf === UF) { const m = codIbge(uf, g('CD_MUNICIPIO'), g('NM_MUNICIPIO')); if (m) L.push(m, `${m}-${g('NR_ZONA')}`); }
  return L;
};
for (const arq of ['BR', ...UFS]) {
  for await (const g of linhas(zDet, `detalhe_votacao_munzona_${ANO}_${arq}.csv`)) {
    const cargo = CARGOS[num(g('CD_CARGO'))]; if (!cargo) continue;
    const turno = num(g('NR_TURNO'));
    geradoEm ??= g('DT_GERACAO'); datas[turno] = g('DT_ELEICAO');
    for (const l of lugaresDe(g, true)) somaComp(cargo, turno, l, g);
  }
}

// ---------- 3) Votos de cada candidato ----------
const zVot = await baixar('votacao_candidato_munzona');
const votos = {}; // votos[cargo][turno][lugar][sq] (majoritários)
const votosDep = {}; // votosDep[cargo][sq] = total no estado (deputados)
const maisVotadosMun = {}; // [cargo][município][sq] = votos (deputados, municípios de UF)
for (const arq of ['BR', ...UFS]) {
  let n = 0;
  for await (const g of linhas(zVot, `votacao_candidato_munzona_${ANO}_${arq}.csv`)) {
    const cc = num(g('CD_CARGO')), cargo = CARGOS[cc]; if (!cargo) continue;
    const sq = g('SQ_CANDIDATO'), v = num(g('QT_VOTOS_NOMINAIS_VALIDOS')); if (!v) continue;
    if (MAJ.has(cc)) {
      const turno = num(g('NR_TURNO'));
      for (const l of lugaresDe(g, true)) { const o = (((votos[cargo] ??= {})[turno] ??= {})[l] ??= {}); o[sq] = (o[sq] ?? 0) + v; }
    } else {
      (votosDep[cargo] ??= {})[sq] = (votosDep[cargo][sq] ?? 0) + v;
      if (g('SG_UF') === UF) { const m = codIbge(UF, g('CD_MUNICIPIO'), g('NM_MUNICIPIO')); if (m) { const o = ((maisVotadosMun[cargo] ??= {})[m] ??= {}); o[sq] = (o[sq] ?? 0) + v; } }
    }
    if (++n % 2e6 === 0) console.log(`  ${arq}: ${n / 1e6} milhões de linhas`);
  }
  console.log(`Votos por candidato: ${arq} lido.`);
}

// ---------- 4) Votos de cada partido nos deputados (nominais + legenda) ----------
const zPar = await baixar('votacao_partido_munzona');
const votosPartido = {}; // [cargo][lugar][partido] = [nominais, legenda]
for (const arq of UFS) {
  for await (const g of linhas(zPar, `votacao_partido_munzona_${ANO}_${arq}.csv`)) {
    const cc = num(g('CD_CARGO')), cargo = CARGOS[cc]; if (!cargo || MAJ.has(cc)) continue;
    if (pendentes[cargo]?.includes(g('SG_UF'))) continue;
    const p = g('SG_PARTIDO'), nom = num(g('QT_VOTOS_NOMINAIS_VALIDOS')), leg = num(g('QT_TOTAL_VOTOS_LEG_VALIDOS'));
    for (const l of lugaresDe(g, true).filter((l) => !l.includes('-'))) {
      const o = (((votosPartido[cargo] ??= {})[l] ??= {})[p] ??= [0, 0]); o[0] += nom; o[1] += leg;
    }
  }
}

// ---------- 5) Conferência: a soma dos candidatos tem que dar os votos válidos ----------
const avisos = [];
for (const cargo of Object.keys(votos)) for (const t of Object.keys(votos[cargo])) for (const l of ['BR', ...UFS]) {
  const s = Object.values(votos[cargo][t][l] ?? {}).reduce((a, b) => a + b, 0), d = comp[cargo]?.[t]?.[l]?.validos ?? 0;
  if (s && s !== d) avisos.push(`${cargo} ${t}º turno ${l}: candidatos somam ${s}, válidos ${d}`);
}
for (const cargo of Object.keys(votosPartido)) for (const l of UFS) {
  const vp = votosPartido[cargo][l]; if (!vp || pendentes[cargo]?.includes(l)) continue;
  const s = Object.values(vp).reduce((a, [n, g]) => a + n + g, 0), d = comp[cargo]?.[1]?.[l]?.validos ?? 0;
  if (s !== d) avisos.push(`${cargo} ${l}: partidos somam ${s}, válidos ${d}`);
}

// ---------- 6) Montar os arquivos ----------
const usados = new Set();
const ordena = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]));
const fonte = {
  nome: 'TSE', publicacao: `Resultados das Eleições ${ANO} (Portal de Dados Abertos do TSE)`,
  url: 'https://dadosabertos.tse.jus.br/', arquivosGeradosEm: geradoEm, datasDosTurnos: datas,
};
const pegaLugares = (obj, filtro) => Object.fromEntries(Object.entries(obj ?? {}).filter(([l]) => filtro(l)));
const nacional = (l) => l === 'BR' || l === 'ZZ' || UFS.includes(l);
const doEstado = (l) => /^\d{7}(-\d+)?$/.test(l);

function majoritario(cargo, filtro) {
  const out = {};
  for (const t of Object.keys(comp[cargo] ?? {})) {
    out[t] = {};
    for (const [l, c] of Object.entries(pegaLugares(comp[cargo][t], filtro))) {
      const v = ordena(votos[cargo]?.[t]?.[l] ?? {}); Object.keys(v).forEach((s) => usados.add(s));
      out[t][l] = { ...c, votos: v };
    }
  }
  return out;
}
const bancadas = {}, eleitos = {};
for (const [sq, c] of Object.entries(cand)) {
  if (!eleito(c)) continue;
  if (['deputadoFederal', 'deputadoEstadual', 'deputadoDistrital', 'senador', 'governador', 'presidente'].includes(c.cargo)) {
    usados.add(sq); (eleitos[c.cargo] ??= []).push(sq);
    if (!MAJ.has(Number(Object.keys(CARGOS).find((k) => CARGOS[k] === c.cargo)))) {
      const b = ((bancadas[c.cargo] ??= {})[c.uf] ??= {}); b[c.partido] = (b[c.partido] ?? 0) + 1;
      const bb = ((bancadas[c.cargo].BR ??= {})); if (c.cargo === 'deputadoFederal') bb[c.partido] = (bb[c.partido] ?? 0) + 1;
    }
  }
}
for (const k of Object.keys(eleitos)) eleitos[k].sort((a, b) => (votosDep[k]?.[b] ?? 0) - (votosDep[k]?.[a] ?? 0));
const candidatos = (filtro) => Object.fromEntries([...usados].filter((s) => cand[s] && filtro(cand[s])).map((s) => {
  const { _turno, ...c } = cand[s]; return [s, { ...c, votos: votosDep[c.cargo]?.[s] ?? null }];
}));

const geral = {
  _explicacao: `Eleições gerais de ${ANO} (TSE). Lugares: BR = Brasil com o exterior, ZZ = só o exterior, siglas = estados. deputados.<cargo>.pendentes = estados em que o TSE ainda não publicou quem foi eleito (votosPartido = null ali; bancadas e a soma do Brasil ficam sem esses estados). votos = votos nominais válidos de cada candidato (chave = SQ_CANDIDATO do TSE). validos/brancos/nulos/abstencoes como o TSE publica; no Senado cada eleitor pode ter 2 votos. Gerado por scripts/eleicoes/baixar.mjs. Não edite à mão.`,
  ano: ANO, frequencia: 'eleicao', baixadoEm: new Date().toISOString().slice(0, 10), fonte,
  presidente: majoritario('presidente', nacional), governador: majoritario('governador', nacional), senador: majoritario('senador', nacional),
  deputados: Object.fromEntries(['deputadoFederal', 'deputadoEstadual', 'deputadoDistrital'].map((c) => [c, {
    comparecimento: pegaLugares(comp[c]?.[1], nacional), bancadas: bancadas[c] ?? {}, eleitos: eleitos[c] ?? [],
    pendentes: pendentes[c] ?? [],
    votosPartido: {
      ...Object.fromEntries(Object.entries(pegaLugares(votosPartido[c], nacional)).map(([l, o]) => [l, Object.fromEntries(Object.entries(o).sort((a, b) => b[1][0] + b[1][1] - a[1][0] - a[1][1]))])),
      ...Object.fromEntries((pendentes[c] ?? []).map((u) => [u, null])),
    },
  }])),
};
geral.candidatos = candidatos(() => true);

// Municípios e zonas de UF (os candidatos ficam no arquivo do Brasil).
const top5 = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5));
const estado = {
  _explicacao: `Eleições de ${ANO} nos municípios (código do IBGE) e nas zonas eleitorais ("<município>-<zona>") de ${UF}. Os dados dos candidatos (nome, partido…) estão em brasil-eleicoes-${ANO}.json, pela mesma chave. Gerado por scripts/eleicoes/baixar.mjs. Não edite à mão.`,
  ano: ANO, uf: UF, frequencia: 'eleicao', baixadoEm: geral.baixadoEm, fonte, tseParaIbge: null,
  presidente: majoritario('presidente', doEstado), governador: majoritario('governador', doEstado), senador: majoritario('senador', doEstado),
  deputados: Object.fromEntries(['deputadoFederal', 'deputadoEstadual'].map((c) => [c, {
    comparecimento: pegaLugares(comp[c]?.[1], doEstado),
    votosPartido: pegaLugares(votosPartido[c], doEstado),
    maisVotados: Object.fromEntries(Object.entries(maisVotadosMun[c] ?? {}).map(([m, o]) => [m, top5(o)])),
  }])),
};
// Os 5 mais votados de cada município também precisam estar na lista de candidatos.
for (const c of Object.values(estado.deputados)) for (const o of Object.values(c.maisVotados)) for (const s of Object.keys(o)) usados.add(s);
geral.candidatos = candidatos(() => true);
estado.tseParaIbge = Object.fromEntries(Object.entries(tseIbge).filter(([, v]) => v));

await mkdir('dados/politica', { recursive: true });
await writeFile(`dados/politica/brasil-eleicoes-${ANO}.json`, JSON.stringify(geral));
await writeFile(`dados/politica/brasil-${uf2}-eleicoes-${ANO}.json`, JSON.stringify(estado));

// ---------- Resumo ----------
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(2).replace('.', ',') + '%' : '—');
for (const t of Object.keys(geral.presidente)) {
  const b = geral.presidente[t].BR; if (!b) continue;
  console.log(`\nPresidente, ${t}º turno (Brasil com exterior): aptos ${b.aptos}, comparecimento ${pct(b.comparecimento, b.aptos)}, válidos ${b.validos}`);
  for (const [s, v] of Object.entries(b.votos)) console.log(`  ${geral.candidatos[s]?.nome} (${geral.candidatos[s]?.partido}): ${v} = ${pct(v, b.validos)}`);
}
const df = geral.deputados.deputadoFederal;
for (const [c, u] of Object.entries(pendentes)) console.log(`\nPENDENTE no TSE: ${c} em ${u.join(', ')} (sem eleitos publicados; fica "pendente", não zero).`);
console.log(`\nDeputados federais eleitos: ${df.eleitos.length}; bancadas: ${JSON.stringify(ordena(df.bancadas.BR ?? {}))}`);
console.log(`Municípios de ${UF}: ${Object.keys(estado.presidente[1] ?? {}).filter((l) => !l.includes('-')).length}`);
if (semCodigo.size) console.log(`\nSem código do IBGE (acrescente em APELIDOS): ${[...semCodigo].join('; ')}`);
console.log(avisos.length ? `\nAVISOS:\n${avisos.join('\n')}` : '\nConferência: a soma dos candidatos e dos partidos bate com os votos válidos em todos os estados.');
