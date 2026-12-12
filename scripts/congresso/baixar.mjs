// Tema Política: o Congresso entre eleições (Câmara dos Deputados e Senado Federal, dados abertos oficiais).
// Câmara (https://dadosabertos.camara.leg.br):
//  - Deputados em exercício: nome, partido, estado, foto oficial (endereço da Câmara).
//  - Cota parlamentar no ano (soma do valor líquido) e por tipo de gasto; por estado.
//  - Presença nas sessões deliberativas do Plenário, contando só as sessões em que a pessoa estava no exercício do mandato.
//  - Propostas apresentadas no ano como autora principal (PL, PLP, PEC, PDL).
//  - Troca de partido: partido no início da legislatura (ou ao assumir) e hoje; bancadas na posse e hoje.
//  - Votações nominais do Plenário no ano: voto de cada deputado e orientação de cada bancada (arquivo à parte).
//  - O Congresso trabalhando: de cada 100 projetos de lei apresentados em cada ano, quantos já viraram lei; MPs por ano.
// Senado (https://legis.senado.leg.br/dadosabertos e https://www.senado.leg.br/transparencia):
//  - Senadores em exercício: nome, partido, estado, foto oficial; cota (CEAPS) no ano e por tipo.
// Nunca CPF nem e-mail.
// Gera: dados/politica/brasil-camara-<ano>.json, brasil-camara-votacoes-<ano>.json, brasil-senado-<ano>.json
// Como rodar (na pasta statworld):  node scripts/congresso/baixar.mjs   (baixa ~500 MB; ANO=2026 é o padrão; NOVO=1 baixa de novo)

import { writeFile, mkdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ANO = Number(process.env.ANO) || 2026;
const ANO_LEIS = 2019; // primeiro ano da conta "de cada 100 projetos"
const PASTA = join(tmpdir(), 'statworld-congresso');
await mkdir(PASTA, { recursive: true });
const API = 'https://dadosabertos.camara.leg.br/api/v2', ARQ = 'https://dadosabertos.camara.leg.br/arquivos';
const hoje = new Date().toISOString().slice(0, 10);

async function baixar(url, nome) {
  const f = join(PASTA, nome);
  if (!process.env.NOVO && existsSync(f) && (await stat(f)).size > 1000) return f;
  console.log(`Baixando ${url} ...`);
  execFileSync('curl', ['-sfL', '--retry', '3', '-m', '1800', '-o', f, url]);
  return f;
}
// CSV com ";" e aspas (campos podem ter ";" dentro das aspas e quebras de linha). Guarda só as colunas pedidas.
function* registros(texto) {
  let campo = '', linha = [], aspas = false, ini = 0;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto.charCodeAt(i);
    if (aspas) { if (ch === 34) { if (texto.charCodeAt(i + 1) === 34) { campo += texto.slice(ini, i + 1); i++; ini = i + 1; } else { campo += texto.slice(ini, i); aspas = false; ini = i + 1; } } }
    else if (ch === 34) { campo += texto.slice(ini, i); aspas = true; ini = i + 1; }
    else if (ch === 59) { linha.push(campo + texto.slice(ini, i)); campo = ''; ini = i + 1; }
    else if (ch === 10) { linha.push((campo + texto.slice(ini, i)).replace(/\r$/, '')); yield linha; linha = []; campo = ''; ini = i + 1; }
  }
  if (ini < texto.length || linha.length) { linha.push(campo + texto.slice(ini)); yield linha; }
}
function lerCsv(texto, colunas, pular = 0) {
  if (texto.charCodeAt(0) === 0xfeff) texto = texto.slice(1);
  const out = []; let cab = null, n = 0;
  for (const l of registros(texto)) {
    if (n++ < pular) continue;
    if (!cab) { cab = colunas.map((c) => l.indexOf(c)); continue; }
    if (l.length < 2) continue;
    const o = {}; colunas.forEach((c, i) => { o[c] = l[cab[i]]; }); out.push(o);
  }
  return out;
}
async function tabela(arquivo, colunas, codificacao = 'utf8', pular = 0) {
  return lerCsv(await readFile(arquivo, codificacao === 'latin1' ? 'latin1' : 'utf8'), colunas, pular);
}
const valor = (s) => Number(String(s ?? '').replace(/\./g, '').replace(',', '.')) || 0;
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
async function json(url) {
  for (let t = 0; t < 4; t++) {
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    if (r.ok) return r.json();
    await new Promise((ok) => setTimeout(ok, 2000 * (t + 1)));
  }
  throw new Error(`Sem resposta: ${url}`);
}
async function emLotes(lista, n, f) { const out = []; for (let i = 0; i < lista.length; i += n) out.push(...(await Promise.all(lista.slice(i, i + n).map(f)))); return out; }
const r2 = (x) => Math.round(x * 100) / 100;

// ================= CÂMARA =================
// 1) Deputados em exercício hoje + histórico (partido e situação ao longo do mandato)
const emExercicio = (await json(`${API}/deputados?itens=1000&ordem=ASC&ordenarPor=nome`)).dados;
const legislatura = emExercicio[0].idLegislatura;
const todos = (await json(`${API}/deputados?idLegislatura=${legislatura}&itens=1000`)).dados; // inclui quem já saiu
const ids = [...new Set(todos.map((d) => d.id))];
console.log(`Câmara: ${emExercicio.length} em exercício, ${ids.length} passaram pela legislatura ${legislatura}. Lendo históricos...`);
const historicos = Object.fromEntries(await emLotes(ids, 8, async (id) => [id, (await json(`${API}/deputados/${id}/historico`)).dados]));

// Períodos em exercício (para a presença) e partido no início.
const INICIO_LEG = historicos[emExercicio[0].id]?.[0]?.dataHora?.slice(0, 10) ?? '2023-02-01';
function periodos(h) {
  const P = []; let ini = null;
  for (const e of [...h].sort((a, b) => (a.dataHora < b.dataHora ? -1 : 1))) {
    const d = e.dataHora.slice(0, 10), s = e.situacao;
    if (s === 'Exercício' && !ini) ini = d;
    else if (s && s !== 'Exercício' && ini) { P.push([ini, d]); ini = null; }
  }
  if (ini) P.push([ini, '9999-12-31']);
  return P;
}
const noExercicio = (id, dia) => (periodos(historicos[id] ?? [])).some(([a, b]) => dia >= a && dia < b);

// 2) Cota parlamentar
const fCota = await baixar(`https://www.camara.leg.br/cotas/Ano-${ANO}.csv.zip`, `cota-${ANO}.zip`);
const tCota = execFileSync('unzip', ['-p', fCota], { maxBuffer: 1 << 30 }).toString('utf8');
const cotaLinhas = lerCsv(tCota, ['ideCadastro', 'vlrLiquido', 'txtDescricao', 'sgUF', 'numMes']);
const cota = {}, cotaTipoUf = {}, cotaMes = {};
for (const l of cotaLinhas) {
  const id = Number(l.ideCadastro), v = Number(l.vlrLiquido) || 0; // ideCadastro = número do deputado na API
  if (!l.ideCadastro) continue; // lideranças e órgãos, não deputados
  const o = (cota[id] ??= { total: 0, porTipo: {} });
  o.total += v; o.porTipo[l.txtDescricao] = (o.porTipo[l.txtDescricao] ?? 0) + v;
  const t = (cotaTipoUf[l.sgUF] ??= {}); t[l.txtDescricao] = (t[l.txtDescricao] ?? 0) + v;
  cotaMes[l.numMes] = (cotaMes[l.numMes] ?? 0) + v;
}
const ultimoMesCota = Math.max(...Object.keys(cotaMes).map(Number));

// 3) Presença no Plenário (sessões deliberativas encerradas)
const eventos = await tabela(await baixar(`${ARQ}/eventos/csv/eventos-${ANO}.csv`, `eventos-${ANO}.csv`), ['id', 'descricaoTipo', 'localCamara.nome', 'situacao', 'dataHoraInicio']);
const sessoes = new Map(eventos.filter((e) => e.descricaoTipo === 'Sessão Deliberativa' && /Plenário da Câmara/.test(e['localCamara.nome']) && e.situacao === 'Encerrada').map((e) => [e.id, e.dataHoraInicio.slice(0, 10)]));
const presencas = await tabela(await baixar(`${ARQ}/eventosPresencaDeputados/csv/eventosPresencaDeputados-${ANO}.csv`, `presenca-${ANO}.csv`), ['idEvento', 'idDeputado']);
const presente = {};
for (const p of presencas) if (sessoes.has(p.idEvento)) (presente[p.idDeputado] ??= new Set()).add(p.idEvento);
const diasSessao = [...sessoes.entries()];

// 4) Propostas apresentadas no ano (autor principal)
const TIPOS = new Set(['PL', 'PLP', 'PEC', 'PDL']);
const COLS_PROP = ['id', 'siglaTipo', 'ultimoStatus_descricaoSituacao'];
const props = await tabela(await baixar(`${ARQ}/proposicoes/csv/proposicoes-${ANO}.csv`, `proposicoes-${ANO}.csv`), COLS_PROP);
const tipoProp = new Map(props.map((p) => [p.id, p.siglaTipo]));
const autores = await tabela(await baixar(`${ARQ}/proposicoesAutores/csv/proposicoesAutores-${ANO}.csv`, `autores-${ANO}.csv`), ['idProposicao', 'idDeputadoAutor', 'ordemAssinatura']);
const propostas = {};
for (const a of autores) if (a.idDeputadoAutor && a.ordemAssinatura === '1' && TIPOS.has(tipoProp.get(a.idProposicao))) (propostas[a.idDeputadoAutor] ??= new Set()).add(a.idProposicao);

// 5) Monta os deputados
// Partidos que se juntaram a outro (fusão ou incorporação): quem estava neles não "trocou de partido".
const FUSOES = { PSC: 'PODE', PTB: 'PRD', PATRIOTA: 'PRD', PROS: 'SOLIDARIEDADE' };
const partidoEm = (id, dia) => { let p = null; for (const e of [...(historicos[id] ?? [])].sort((a, b) => (a.dataHora < b.dataHora ? -1 : 1))) if (e.dataHora.slice(0, 10) <= dia) p = e.siglaPartido; return p; };
const deputados = emExercicio.map((d) => {
  const h = historicos[d.id] ?? [], P = periodos(h);
  const assumiu = P[0]?.[0] ?? null;
  const deveria = diasSessao.filter(([, dia]) => noExercicio(d.id, dia)).length;
  const foi = [...(presente[d.id] ?? [])].filter((ev) => noExercicio(d.id, sessoes.get(ev))).length;
  const partidoInicio = partidoEm(d.id, assumiu && assumiu > INICIO_LEG ? assumiu : INICIO_LEG) ?? h[0]?.siglaPartido ?? null;
  return {
    id: d.id, nome: d.nome, partido: d.siglaPartido, uf: d.siglaUf, foto: d.urlFoto,
    assumiu: assumiu && assumiu > INICIO_LEG ? assumiu : null,
    partidoInicio, fusao: FUSOES[partidoInicio] === d.siglaPartido ? `${partidoInicio} → ${d.siglaPartido}` : undefined,
    trocouPartido: partidoInicio && partidoInicio !== d.siglaPartido && FUSOES[partidoInicio] !== d.siglaPartido ? true : undefined,
    cota: cota[d.id] ? r2(cota[d.id].total) : 0,
    cotaPorTipo: cota[d.id] ? Object.fromEntries(Object.entries(cota[d.id].porTipo).map(([k, v]) => [k, r2(v)]).sort((a, b) => b[1] - a[1])) : {},
    presenca: deveria ? { sessoes: deveria, presente: foi, pct: r2(100 * foi / deveria) } : null,
    propostas: propostas[d.id]?.size ?? 0,
  };
});

// Bancadas na posse (quem estava em exercício no início da legislatura) e hoje
const conta = (lista) => { const o = {}; for (const p of lista) if (p) o[p] = (o[p] ?? 0) + 1; return Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1])); };
const naPosse = ids.filter((id) => noExercicio(id, INICIO_LEG) || periodos(historicos[id] ?? [])[0]?.[0] === INICIO_LEG);
const bancadas = { posse: { data: INICIO_LEG, deputados: naPosse.length, porPartido: conta(naPosse.map((id) => partidoEm(id, INICIO_LEG))) }, hoje: { data: hoje, deputados: emExercicio.length, porPartido: conta(emExercicio.map((d) => d.siglaPartido)) } };

// 6) Votações nominais do Plenário
const votacoes = await tabela(await baixar(`${ARQ}/votacoes/csv/votacoes-${ANO}.csv`, `votacoes-${ANO}.csv`), ['id', 'data', 'siglaOrgao', 'descricao', 'ultimaApresentacaoProposicao_descricao', 'aprovacao', 'votosSim', 'votosNao', 'votosOutros']);
const votos = await tabela(await baixar(`${ARQ}/votacoesVotos/csv/votacoesVotos-${ANO}.csv`, `votos-${ANO}.csv`), ['idVotacao', 'voto', 'deputado_id', 'deputado_siglaPartido', 'deputado_siglaUf']);
const orient = await tabela(await baixar(`${ARQ}/votacoesOrientacoes/csv/votacoesOrientacoes-${ANO}.csv`, `orientacoes-${ANO}.csv`), ['idVotacao', 'siglaBancada', 'orientacao']);
const COD = { 'Sim': 'S', 'Não': 'N', 'Abstenção': 'A', 'Obstrução': 'O', 'Artigo 17': 'P' };
const votosPor = {};
for (const v of votos) (votosPor[v.idVotacao] ??= {})[v.deputado_id] = [COD[v.voto] ?? v.voto, v.deputado_siglaPartido, v.deputado_siglaUf];
const orientPor = {};
for (const o of orient) if (o.orientacao) (orientPor[o.idVotacao] ??= {})[o.siglaBancada] = o.orientacao;
const listaVot = votacoes.filter((v) => v.siglaOrgao === 'PLEN' && votosPor[v.id]).map((v) => ({
  id: v.id, data: v.data, descricao: v.descricao, proposicao: v.ultimaApresentacaoProposicao_descricao || null,
  aprovada: v.aprovacao === '1' ? true : v.aprovacao === '0' ? false : null,
  sim: Number(v.votosSim), nao: Number(v.votosNao), outros: Number(v.votosOutros),
  votos: votosPor[v.id], orientacoes: orientPor[v.id] ?? {},
})).sort((a, b) => (a.data < b.data ? 1 : -1));

// 7) O Congresso trabalhando: projetos de lei e MPs por ano de apresentação
const trabalho = {};
for (let a = ANO_LEIS; a <= ANO; a++) {
  const P = a === ANO ? props : await tabela(await baixar(`${ARQ}/proposicoes/csv/proposicoes-${a}.csv`, `proposicoes-${a}.csv`), COLS_PROP);
  const lei = (p) => /Transformad[oa] em Norma Jur/i.test(p.ultimoStatus_descricaoSituacao ?? '');
  const pl = P.filter((p) => p.siglaTipo === 'PL'), mpv = P.filter((p) => p.siglaTipo === 'MPV');
  trabalho[a] = { projetosDeLei: pl.length, viraramLei: pl.filter(lei).length, medidasProvisorias: mpv.length };
}

// ================= SENADO =================
const sen = (await json('https://legis.senado.leg.br/dadosabertos/senador/lista/atual.json')).ListaParlamentarEmExercicio.Parlamentares.Parlamentar;
const ceaps = await tabela(await baixar(`https://www.senado.leg.br/transparencia/LAI/verba/despesa_ceaps_${ANO}.csv`, `ceaps-${ANO}.csv`), ['SENADOR', 'TIPO_DESPESA', 'VALOR_REEMBOLSADO', 'MES'], 'latin1', 1);
const ceapsPor = {}, ceapsTipo = {}; let ceapsMes = 0;
for (const l of ceaps) {
  const n = norm(l.SENADOR), v = valor(l.VALOR_REEMBOLSADO);
  const o = (ceapsPor[n] ??= { total: 0, porTipo: {} }); o.total += v; o.porTipo[l.TIPO_DESPESA] = (o.porTipo[l.TIPO_DESPESA] ?? 0) + v;
  ceapsTipo[l.TIPO_DESPESA] = (ceapsTipo[l.TIPO_DESPESA] ?? 0) + v; ceapsMes = Math.max(ceapsMes, Number(l.MES));
}
const semCeaps = [];
const senadores = sen.map((s) => {
  const i = s.IdentificacaoParlamentar, n = norm(i.NomeParlamentar);
  // O CEAPS às vezes escreve o nome mais longo (ex.: "WEVERTON ROCHA"): aceita um único nome que comece igual.
  const parecidos = Object.keys(ceapsPor).filter((k) => k.startsWith(`${n} `));
  const c = ceapsPor[n] ?? (parecidos.length === 1 ? ceapsPor[parecidos[0]] : undefined);
  if (!c) semCeaps.push(i.NomeParlamentar);
  return {
    id: i.CodigoParlamentar, nome: i.NomeParlamentar, partido: i.SiglaPartidoParlamentar, uf: i.UfParlamentar,
    genero: i.SexoParlamentar, foto: i.UrlFotoParlamentar,
    cota: c ? r2(c.total) : null, cotaPorTipo: c ? Object.fromEntries(Object.entries(c.porTipo).map(([k, v]) => [k, r2(v)]).sort((a, b) => b[1] - a[1])) : null,
  };
});

// ================= Conferência e gravação =================
const somaCota = deputados.reduce((a, d) => a + d.cota, 0);
console.log(`Cota da Câmara em ${ANO} (até o mês ${ultimoMesCota}): R$ ${(somaCota / 1e6).toFixed(1)} milhões nos ${deputados.length} em exercício; total do arquivo (todos os deputados): R$ ${(Object.values(cotaMes).reduce((a, b) => a + b, 0) / 1e6).toFixed(1)} milhões.`);
console.log(`Sessões deliberativas do Plenário em ${ANO}: ${sessoes.size}. Presença média: ${(deputados.filter((d) => d.presenca).reduce((a, d) => a + d.presenca.pct, 0) / deputados.filter((d) => d.presenca).length).toFixed(1)}%.`);
console.log(`Trocaram de partido desde que assumiram: ${deputados.filter((d) => d.trocouPartido).length}. Bancadas na posse: ${bancadas.posse.deputados} deputados.`, Object.entries(bancadas.posse.porPartido).slice(0, 5), 'hoje:', Object.entries(bancadas.hoje.porPartido).slice(0, 5));
console.log(`Votações nominais do Plenário em ${ANO}: ${listaVot.length}. Congresso trabalhando:`, trabalho);
console.log(`Senado: ${senadores.length} em exercício; sem gasto de cota encontrado pelo nome: ${semCeaps.length}`, semCeaps);

const fonteCamara = { nome: 'Câmara dos Deputados, Dados Abertos', link: 'https://dadosabertos.camara.leg.br/', cota: `https://www.camara.leg.br/cotas/Ano-${ANO}.csv.zip`, baixadoEm: hoje };
await writeFile(`dados/politica/brasil-camara-${ANO}.json`, JSON.stringify({
  _explicacao: `Câmara dos Deputados, legislatura ${legislatura}. cota = valor líquido da Cota para o Exercício da Atividade Parlamentar em ${ANO} (até o mês ${ultimoMesCota}). presenca = sessões deliberativas do Plenário com presença registrada ÷ sessões em que a pessoa estava no exercício do mandato (não mostra justificativas). propostas = PL, PLP, PEC e PDL apresentados no ano como autor(a) principal. partidoInicio = partido no início da legislatura ou ao assumir; fusao = o partido se juntou a outro (não conta como troca). trabalho = por ano de apresentação; "viraram lei" até a data da consulta. Sem CPF nem e-mail.`,
  ano: ANO, legislatura, fonte: fonteCamara, ultimoMesCota, sessoesPlenario: sessoes.size, deputados, bancadas,
  cotaPorUf: Object.fromEntries(Object.entries(cotaTipoUf).map(([uf, t]) => [uf, Object.fromEntries(Object.entries(t).map(([k, v]) => [k, r2(v)]).sort((a, b) => b[1] - a[1]))])),
  trabalho,
}));
await writeFile(`dados/politica/brasil-camara-votacoes-${ANO}.json`, JSON.stringify({
  _explicacao: 'Votações nominais do Plenário da Câmara. votos: id do deputado → [voto, partido, estado]; S = sim, N = não, A = abstenção, O = obstrução, P = artigo 17 (presidente). Quem não aparece não votou. orientacoes: o que cada bancada orientou.',
  ano: ANO, fonte: fonteCamara, votacoes: listaVot,
}));
await writeFile(`dados/politica/brasil-senado-${ANO}.json`, JSON.stringify({
  _explicacao: `Senado Federal: senadores em exercício. cota = Cota para o Exercício da Atividade Parlamentar dos Senadores (CEAPS), valor reembolsado em ${ANO} (até o mês ${ceapsMes}); null = nada encontrado pelo nome.`,
  ano: ANO, fonte: { nome: 'Senado Federal, Dados Abertos e Transparência', link: 'https://www12.senado.leg.br/dados-abertos', cota: `https://www.senado.leg.br/transparencia/LAI/verba/despesa_ceaps_${ANO}.csv`, baixadoEm: hoje },
  ultimoMesCota: ceapsMes, senadores, cotaPorTipo: Object.fromEntries(Object.entries(ceapsTipo).map(([k, v]) => [k, r2(v)]).sort((a, b) => b[1] - a[1])),
}));
console.log(`Gravado: dados/politica/brasil-camara-${ANO}.json, brasil-camara-votacoes-${ANO}.json, brasil-senado-${ANO}.json`);
