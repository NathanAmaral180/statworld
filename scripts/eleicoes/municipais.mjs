// Tema Política: eleições municipais (TSE, dados abertos) — quem governa cada cidade e quem está na câmara de vereadores.
//  - Prefeito: quem foi eleito em cada município (eleição ordinária de 2024 ou, se houve, a suplementar mais recente),
//    com partido pelo qual foi eleito, votos, % dos válidos, turno e perfil público (gênero, cor ou raça, idade, escolaridade, ocupação).
//    "cassacaoComRecurso": o TSE marca a cassação, mas ainda há recurso. Sem eleito nos dados (eleição anulada ou
//    suplementar sem resultado): prefeito null com "semEleito", nunca some.
//  - Câmara: vagas (TSE), eleitos, bancadas por partido, mulheres, cor ou raça e idade dos vereadores.
//    Se o TSE ainda não fechou todas as vagas, a câmara fica com "pendentes" (nunca zero).
//  - No estado UF (padrão SP): a lista de vereadores eleitos e os candidatos a prefeito com votos por zona.
//  Nunca CPF, e-mail ou título de eleitor.
// Gera: dados/politica/brasil-municipais-<ano>.json e dados/politica/brasil-<uf>-municipais-<ano>.json
// Como rodar (na pasta statworld):  node scripts/eleicoes/municipais.mjs   (baixa ~130 MB)
// Ano: ANO=2024 (padrão). NOVO=1 baixa de novo.

import { writeFile } from 'node:fs/promises';
import { baixar, linhas, num, vazio, idadeEm, dataIso, ligadorIbge, UFS } from './comum.mjs';

const ANO = Number(process.env.ANO) || 2024;
const UF = (process.env.UF ?? 'SP').toUpperCase(), uf2 = UF.toLowerCase();
const PREF = 11, VER = 13;
const { cod: codIbge, semCodigo, nomes } = await ligadorIbge();
const eleito = (s) => /^ELEITO/.test(s ?? '');

// ---------- 1) Perfil dos candidatos (prefeito e vereador) ----------
const zCand = await baixar('consulta_cand', ANO);
const perfil = {};
for (const uf of UFS) {
  if (uf === 'DF') continue; // o DF não tem eleição municipal
  for await (const g of linhas(zCand, `consulta_cand_${ANO}_${uf}.csv`)) {
    const cargo = num(g('CD_CARGO')); if (cargo !== PREF && cargo !== VER) continue;
    perfil[g('SQ_CANDIDATO')] = {
      genero: vazio(g('DS_GENERO')), corRaca: vazio(g('DS_COR_RACA')),
      idade: idadeEm(g('DT_NASCIMENTO'), dataIso(g('DT_ELEICAO'))),
      escolaridade: vazio(g('DS_GRAU_INSTRUCAO')), ocupacao: vazio(g('DS_OCUPACAO')),
    };
  }
}

// ---------- 2) Vagas de vereador ----------
const zVagas = await baixar('consulta_vagas', ANO);
const vagas = {};
for (const uf of UFS) {
  if (uf === 'DF') continue;
  for await (const g of linhas(zVagas, `consulta_vagas_${ANO}_${uf}.csv`)) {
    if (num(g('CD_CARGO')) !== VER || num(g('CD_TIPO_ELEICAO')) !== 2) continue; // 2 = ordinária
    const m = codIbge(uf, g('SG_UE'), g('NM_UE')); if (m) vagas[m] = num(g('QT_VAGA'));
  }
}

// ---------- 3) Comparecimento da eleição de prefeito ----------
const zDet = await baixar('detalhe_votacao_munzona', ANO);
const comp = {}; // comp["<mun>|<eleição>|<turno>"]
for (const uf of UFS) {
  if (uf === 'DF') continue;
  for await (const g of linhas(zDet, `detalhe_votacao_munzona_${ANO}_${uf}.csv`)) {
    if (num(g('CD_CARGO')) !== PREF) continue;
    const m = codIbge(uf, g('CD_MUNICIPIO'), g('NM_MUNICIPIO')); if (!m) continue;
    const o = (comp[`${m}|${g('CD_ELEICAO')}|${g('NR_TURNO')}`] ??= { aptos: 0, comparecimento: 0, abstencoes: 0, validos: 0, brancos: 0, nulos: 0 });
    o.aptos += num(g('QT_APTOS')); o.comparecimento += num(g('QT_COMPARECIMENTO')); o.abstencoes += num(g('QT_ABSTENCOES'));
    o.validos += num(g('QT_TOTAL_VOTOS_VALIDOS')); o.brancos += num(g('QT_VOTOS_BRANCOS')); o.nulos += num(g('QT_TOTAL_VOTOS_NULOS'));
  }
}

// ---------- 4) Votos de cada candidato ----------
const zVot = await baixar('votacao_candidato_munzona', ANO);
const pref = {}; // pref[mun][eleição] = { data, tipo, turnos: { [turno]: { [sq]: cand } } }
const ver = {};  // ver[mun][sq] = vereador (só eleição ordinária)
const zonasPref = {}; // só UF: zonasPref["<mun>|<eleição>|<turno>|<sq>"][zona] = votos
let geradoEm = null;
const situacoes = {};
for (const uf of UFS) {
  if (uf === 'DF') continue;
  for await (const g of linhas(zVot, `votacao_candidato_munzona_${ANO}_${uf}.csv`)) {
    const cargo = num(g('CD_CARGO')); if (cargo !== PREF && cargo !== VER) continue;
    geradoEm ??= g('DT_GERACAO');
    const m = codIbge(uf, g('CD_MUNICIPIO'), g('NM_MUNICIPIO')); if (!m) continue;
    const sq = g('SQ_CANDIDATO'), sit = vazio(g('DS_SIT_TOT_TURNO')), votos = num(g('QT_VOTOS_NOMINAIS_VALIDOS'));
    const k = `${cargo}|${g('NM_TIPO_ELEICAO')}|${sit}`; situacoes[k] = (situacoes[k] ?? 0) + 1;
    const base = {
      nome: g('NM_URNA_CANDIDATO'), numero: g('NR_CANDIDATO'), partido: g('SG_PARTIDO'), nomePartido: g('NM_PARTIDO'),
      numeroPartido: g('NR_PARTIDO'), federacao: vazio(g('SG_FEDERACAO')), situacao: sit,
      cassacao: vazio(g('DS_SITUACAO_CASSACAO')), diploma: vazio(g('DS_SITUACAO_DCONST_DIPLOMA')),
    };
    if (cargo === PREF) {
      const el = g('CD_ELEICAO'), t = num(g('NR_TURNO'));
      const e = ((pref[m] ??= {})[el] ??= { data: dataIso(g('DT_ELEICAO')), tipo: num(g('CD_TIPO_ELEICAO')) === 2 ? 'ordinaria' : 'suplementar', turnos: {} });
      const d = dataIso(g('DT_ELEICAO')); if (d < e.data) e.data = d; // data do 1º turno
      (e.datas ??= {})[t] = d;
      const c = ((e.turnos[t] ??= {})[sq] ??= { ...base, votos: 0 });
      c.votos += votos;
      if (uf === UF) { const z = (zonasPref[`${m}|${el}|${t}|${sq}`] ??= {}); z[g('NR_ZONA')] = (z[g('NR_ZONA')] ?? 0) + votos; }
    } else {
      // Vereadores: guardados por eleição; vale a mais recente que tem eleitos (eleição da câmara refeita, se houve).
      const e = ((ver[m] ??= {})[g('CD_ELEICAO')] ??= { data: dataIso(g('DT_ELEICAO')), cands: {} });
      const c = (e.cands[sq] ??= { ...base, votos: 0 });
      c.votos += votos;
    }
  }
}
console.log('Situações encontradas (cargo|tipo|situação: linhas):', situacoes);

// ---------- 5) Monta cada município ----------
const faixaIdade = (i) => (i == null ? null : i < 30 ? '18 a 29' : i < 40 ? '30 a 39' : i < 50 ? '40 a 49' : i < 60 ? '50 a 59' : i < 70 ? '60 a 69' : '70 ou mais');
const conta = (lista, f) => { const o = {}; for (const x of lista) { const v = f(x); if (v != null) o[v] = (o[v] ?? 0) + 1; } return o; };
const municipios = {}, detalheUf = {};
const semPrefeito = [], cassados = [], camarasPendentes = [];
for (const m of Object.keys({ ...pref, ...ver, ...vagas }).sort()) {
  const info = nomes[m];
  const o = { uf: info.uf, nome: info.nome, prefeito: null, eleicaoPrefeito: null, camara: null };
  // Prefeito: a eleição mais recente com alguém eleito.
  const eleicoes = Object.entries(pref[m] ?? {}).sort((a, b) => (a[1].data < b[1].data ? 1 : -1));
  let escolhida = null;
  for (const [el, e] of eleicoes) {
    const turnos = Object.keys(e.turnos).map(Number).sort((a, b) => b - a);
    for (const t of turnos) {
      const ganhador = Object.entries(e.turnos[t]).find(([, c]) => eleito(c.situacao));
      if (ganhador) { escolhida = { el, e, t, sq: ganhador[0], c: ganhador[1] }; break; }
    }
    if (escolhida) break;
  }
  if (escolhida) {
    const { el, e, t, sq, c } = escolhida, cp = comp[`${m}|${el}|${t}`] ?? null;
    const cassado = /CASSAD|DESCONST/i.test(`${c.cassacao ?? ''} ${c.diploma ?? ''}`);
    o.prefeito = {
      nome: c.nome, numero: c.numero, partido: c.partido, nomePartido: c.nomePartido, numeroPartido: c.numeroPartido,
      federacao: c.federacao, ...perfil[sq], votos: c.votos, pctValidos: cp?.validos ? +(100 * c.votos / cp.validos).toFixed(2) : null,
      turno: t, eleicao: e.tipo, data: e.datas[t], cassacaoComRecurso: cassado || undefined,
    };
    o.eleicaoPrefeito = cp && { turno: t, ...cp };
    if (cassado) cassados.push(`${info.uf} ${info.nome}`);
    if (info.uf === UF) {
      const turnos = {};
      for (const [tt, cands] of Object.entries(e.turnos)) {
        turnos[tt] = { ...(comp[`${m}|${el}|${tt}`] ?? {}), candidatos: Object.entries(cands).sort((a, b) => b[1].votos - a[1].votos).map(([s, x]) => ({
          nome: x.nome, numero: x.numero, partido: x.partido, numeroPartido: x.numeroPartido, federacao: x.federacao, situacao: x.situacao,
          votos: x.votos, genero: perfil[s]?.genero ?? null, porZona: zonasPref[`${m}|${el}|${tt}|${s}`] ?? {},
        })) };
      }
      (detalheUf[m] ??= {}).prefeito = { eleicao: e.tipo, data: e.data, turnos };
    }
  } else { semPrefeito.push(`${info.uf} ${info.nome}`); o.semEleito = 'Sem prefeito eleito nos dados do TSE (eleição anulada, candidatura barrada ou suplementar sem resultado).'; }
  // Câmara
  const camaras = Object.values(ver[m] ?? {}).sort((a, b) => (a.data < b.data ? 1 : -1));
  const daCamara = camaras.find((e) => Object.values(e.cands).some((c) => eleito(c.situacao))) ?? camaras[0];
  const eleitos = Object.entries(daCamara?.cands ?? {}).filter(([, c]) => eleito(c.situacao)).map(([s, c]) => ({ ...c, ...perfil[s], cassacaoComRecurso: /CASSAD|DESCONST/i.test(`${c.cassacao ?? ''} ${c.diploma ?? ''}`) || undefined }));
  const v = vagas[m] ?? null;
  o.camara = {
    vagas: v, eleitos: eleitos.length, pendentes: v != null && eleitos.length < v ? v - eleitos.length : undefined,
    porPartido: conta(eleitos, (x) => x.partido), genero: conta(eleitos, (x) => x.genero),
    corRaca: conta(eleitos, (x) => x.corRaca), idade: conta(eleitos, (x) => faixaIdade(x.idade)),
  };
  if (o.camara.pendentes) camarasPendentes.push(`${info.uf} ${info.nome} (${eleitos.length} de ${v})`);
  if (info.uf === UF) (detalheUf[m] ??= {}).vereadores = eleitos.sort((a, b) => b.votos - a.votos).map((x) => ({
    nome: x.nome, numero: x.numero, partido: x.partido, numeroPartido: x.numeroPartido, federacao: x.federacao, situacao: x.situacao,
    votos: x.votos, genero: x.genero, corRaca: x.corRaca, idade: x.idade, escolaridade: x.escolaridade, ocupacao: x.ocupacao,
  }));
  municipios[m] = o;
}

// ---------- 6) Somas por estado e Brasil (para conferir com o TSE) ----------
const somas = {};
for (const o of Object.values(municipios)) {
  for (const l of ['BR', o.uf]) {
    const s = (somas[l] ??= { municipios: 0, prefeituras: {}, prefeitas: 0, vereadores: {}, vereadoras: 0, vagas: 0 });
    s.municipios++; s.vagas += o.camara.vagas ?? 0;
    if (o.prefeito) { s.prefeituras[o.prefeito.partido] = (s.prefeituras[o.prefeito.partido] ?? 0) + 1; if (o.prefeito.genero === 'FEMININO') s.prefeitas++; }
    for (const [p, n] of Object.entries(o.camara.porPartido)) s.vereadores[p] = (s.vereadores[p] ?? 0) + n;
    s.vereadoras += o.camara.genero.FEMININO ?? 0;
  }
}
const ordena = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]));
for (const s of Object.values(somas)) { s.prefeituras = ordena(s.prefeituras); s.vereadores = ordena(s.vereadores); }

if (semCodigo.size) console.log('Sem código do IBGE (acrescente em APELIDOS no comum.mjs):', [...semCodigo]);
console.log(`Municípios: ${Object.keys(municipios).length}. Sem prefeito eleito nos dados: ${semPrefeito.length}`, semPrefeito.slice(0, 20));
console.log(`Prefeitos com cassação com recurso: ${cassados.length}`, cassados.slice(0, 20));
console.log(`Câmaras com vagas ainda sem eleito: ${camarasPendentes.length}`, camarasPendentes.slice(0, 20));
const br = somas.BR;
console.log('Brasil — prefeituras por partido:', Object.entries(br.prefeituras).slice(0, 8), 'prefeitas:', br.prefeitas);
console.log('Brasil — vereadores:', Object.values(br.vereadores).reduce((a, b) => a + b, 0), 'de', br.vagas, 'vagas; vereadoras:', br.vereadoras);

const fonte = {
  nome: 'Tribunal Superior Eleitoral (TSE), Portal de Dados Abertos',
  link: 'https://dadosabertos.tse.jus.br/',
  arquivos: ['consulta_cand', 'consulta_vagas', 'detalhe_votacao_munzona', 'votacao_candidato_munzona'].map((p) => `https://cdn.tse.jus.br/estatistica/sead/odsele/${p}/${p}_${ANO}.zip`),
  geradoPeloTseEm: dataIso(geradoEm), baixadoEm: new Date().toISOString().slice(0, 10),
};
const explica = 'Eleições municipais (prefeito e vereadores). Códigos de município do IBGE. Prefeito = eleito na eleição mais recente com resultado (ordinária ou suplementar), com o partido pelo qual foi eleito(a) (pode ter trocado depois). "cassacaoComRecurso": o TSE marca a cassação, com recurso pendente. "semEleito": nenhum eleito nos dados. Câmara: "pendentes" = vagas ainda sem eleito nos dados do TSE (nunca zero). Sem CPF, e-mail ou título.';
await writeFile(`dados/politica/brasil-municipais-${ANO}.json`, JSON.stringify({ _explicacao: explica, ano: ANO, fonte, somas, municipios }));
await writeFile(`dados/politica/brasil-${uf2}-municipais-${ANO}.json`, JSON.stringify({ _explicacao: explica + ` Detalhe dos municípios de ${UF}: candidatos a prefeito com votos por zona e vereadores eleitos.`, ano: ANO, uf: UF, fonte, municipios: detalheUf }));
console.log(`Gravado: dados/politica/brasil-municipais-${ANO}.json e brasil-${uf2}-municipais-${ANO}.json`);
