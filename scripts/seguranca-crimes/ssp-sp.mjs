// Crimes registrados em cada um dos 645 municípios de São Paulo, mês a mês (estatística oficial da Secretaria da
// Segurança Pública de SP, a mesma da página "Dados mensais" do site da SSP). Usa o serviço de dados que a própria
// página consulta (www.ssp.sp.gov.br/v1/...). Mês ainda não publicado = null (nunca zero).
// Saída: dados/seguranca/brasil-sp-ocorrencias.json. Como rodar: node scripts/seguranca-crimes/ssp-sp.mjs (LEIA-ME ao lado).
import { readFile, writeFile } from 'node:fs/promises';

const API = 'https://www.ssp.sp.gov.br/v1';
const PAGINA = 'https://www.ssp.sp.gov.br/estatistica/dados-mensais';
const PRIMEIRO = Number(process.env.PRIMEIRO || 2022);
const MESES = ['janeiro', 'fevereiro', 'marco', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

// Ocorrências criminais (grupo 6) que entram no site, pelo código da SSP. "vitimas" conta pessoas; o resto, registros.
const DELITOS = {
  homicidio: { id: 41, nome: 'Homicídio doloso (vítimas)', medida: 'vitimas' },
  latrocinio: { id: 53, nome: 'Latrocínio (vítimas)', medida: 'vitimas' },
  tentativaHomicidio: { id: 42, nome: 'Tentativa de homicídio', medida: 'ocorrencias' },
  lesaoDolosa: { id: 24, nome: 'Lesão corporal dolosa', medida: 'ocorrencias' },
  estupro: { id: 36, nome: 'Estupro (total, com estupro de vulnerável)', medida: 'ocorrencias' },
  roubo: { id: 133, nome: 'Roubo (outros)', medida: 'ocorrencias' },
  rouboVeiculo: { id: 37, nome: 'Roubo de veículo', medida: 'ocorrencias' },
  rouboCarga: { id: 46, nome: 'Roubo de carga', medida: 'ocorrencias' },
  furto: { id: 21, nome: 'Furto (outros)', medida: 'ocorrencias' },
  furtoVeiculo: { id: 22, nome: 'Furto de veículo', medida: 'ocorrencias' },
  transitoCulposo: { id: 43, nome: 'Homicídio culposo por acidente de trânsito', medida: 'ocorrencias' },
};

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function pedir(caminho, tentativas = 5) {
  for (let t = 1; ; t++) {
    try {
      const r = await fetch(API + caminho, { headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'application/json' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      if (!j.success) throw new Error('resposta sem sucesso');
      return j.data;
    } catch (e) {
      if (t >= tentativas) throw new Error(`A SSP não respondeu (${caminho}): ${e.message}`);
      await espera(2000 * t);
    }
  }
}
// Doze meses de um delito; meses depois do último publicado = null.
const meses = (x) => MESES.map((m, i) => (i < (x.publicado ?? 12) ? x[m] ?? null : null));

// Municípios da SSP → código do IBGE, pelo nome (sem acento, sem hífen, sem apóstrofo).
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[-'’]/g, ' ').replace(/\s+/g, ' ').trim();
const APELIDOS = { 'MOJI MIRIM': 'MOGI MIRIM', 'SAO LUIS DO PARAITINGA': 'SAO LUIZ DO PARAITINGA', 'EMBU': 'EMBU DAS ARTES', 'FLORINIA': 'FLORINEA', 'SANTA ROSA DO VITERBO': 'SANTA ROSA DE VITERBO' };
const geo = JSON.parse(await readFile(new URL('../../dados/geo/brasil-sp-municipios.json', import.meta.url), 'utf8'));
const ibge = new Map(geo.unidades.map((u) => [norm(u.nome), u.codigo]));
const lista = await pedir('/Municipios/RecuperaMunicipios');
const cod = {}, semCodigo = [];
for (const m of lista) {
  const n = norm(m.nome); const c = ibge.get(n) ?? ibge.get(APELIDOS[n] ?? '');
  if (c) cod[m.idMunicipio] = c; else semCodigo.push(m.nome);
}
if (semCodigo.length) throw new Error(`Municípios da SSP sem código do IBGE (acrescente em APELIDOS): ${semCodigo.join(', ')}`);
if (Object.keys(cod).length !== 645) throw new Error(`Esperava 645 municípios, vieram ${Object.keys(cod).length}.`);

const anoAtual = new Date().getFullYear();
const anos = []; for (let a = PRIMEIRO; a <= anoAtual; a++) anos.push(a);
const tipo = encodeURIComponent('MUNICÍPIO');

// Estado inteiro (para conferir a soma) e produtividade policial (grupo 9, só o estado).
const estado = {}, produtividade = {}, publicado = {};
for (const ano of anos) {
  const d = (await pedir(`/OcorrenciasMensais/RecuperaDadosMensaisAgrupados?ano=${ano}&grupoDelito=6&tipoGrupo=ESTADO&idGrupo=0`))[0]?.listaDados ?? [];
  publicado[ano] = Math.max(0, ...d.map((x) => x.publicado ?? 0));
  estado[ano] = Object.fromEntries(Object.entries(DELITOS).map(([k, v]) => { const x = d.find((y) => y.delito.idDelito === v.id); return [k, x ? meses(x) : null]; }));
  const p = (await pedir(`/OcorrenciasMensais/RecuperaDadosMensaisAgrupados?ano=${ano}&grupoDelito=9&tipoGrupo=ESTADO&idGrupo=0`))[0]?.listaDados ?? [];
  produtividade[ano] = Object.fromEntries(p.map((x) => [x.delito.delito.replace(/\s*\(\d+\)\s*$/, '').trim(), meses(x)]));
}
const ultimoAno = anos.filter((a) => publicado[a] > 0).at(-1);

// Cada município, cada ano (645 × anos consultas; 4 de cada vez).
const valores = {}; let feitos = 0;
const tarefas = []; for (const [idm, c] of Object.entries(cod)) for (const ano of anos) if (publicado[ano] > 0) tarefas.push([idm, c, ano]);
async function trabalhador() {
  while (tarefas.length) {
    const [idm, c, ano] = tarefas.shift();
    const d = (await pedir(`/OcorrenciasMensais/RecuperaDadosMensaisAgrupados?ano=${ano}&grupoDelito=6&tipoGrupo=${tipo}&idGrupo=${idm}`))[0]?.listaDados ?? [];
    (valores[c] ??= {})[ano] = Object.fromEntries(Object.entries(DELITOS).map(([k, v]) => { const x = d.find((y) => y.delito.idDelito === v.id); return [k, x ? meses(x) : null]; }));
    if (++feitos % 200 === 0) console.log(`${feitos} consultas…`);
  }
}
await Promise.all([1, 2, 3, 4].map(trabalhador));

// Conferência: a soma das cidades tem de bater com o estado (a SSP às vezes deixa poucas ocorrências sem cidade).
const somaAno = (arr) => (arr ? arr.reduce((s, v) => s + (v ?? 0), 0) : 0);
const conferencia = {};
for (const ano of anos.filter((a) => publicado[a] > 0)) for (const k of Object.keys(DELITOS)) {
  const e = somaAno(estado[ano][k]); const m = Object.values(valores).reduce((s, v) => s + somaAno(v[ano]?.[k]), 0);
  conferencia[`${ano}/${k}`] = { estado: e, cidades: m };
  if (e > 0 && Math.abs(m - e) / e > 0.02) throw new Error(`${k} em ${ano}: cidades somam ${m}, estado tem ${e} (mais de 2% de diferença).`);
}

const saida = {
  _explicacao: 'Crimes registrados em cada município de São Paulo, mês a mês: estatística oficial da SSP-SP (não é o número de boletins de ocorrência). valores[códigoIBGE][ano][crime] = 12 meses (jan–dez); null = mês ainda não publicado. Conta onde o crime aconteceu. estado = o estado inteiro; produtividade = prisões, flagrantes e apreensões do estado. Gerado por scripts/seguranca-crimes/ssp-sp.mjs.',
  baixadoEm: new Date().toISOString().slice(0, 10),
  fonte: { nome: 'Secretaria da Segurança Pública de São Paulo', publicacao: 'Estatística oficial mensal por município (Resolução SSP 160/2001)', url: PAGINA },
  anos, publicado, ultimoAno,
  delitos: Object.fromEntries(Object.entries(DELITOS).map(([k, v]) => [k, { nome: v.nome, medida: v.medida, codigoSSP: v.id }])),
  estado, produtividade, conferencia, valores,
};
await writeFile(new URL('../../dados/seguranca/brasil-sp-ocorrencias.json', import.meta.url), JSON.stringify(saida) + '\n');
const h = conferencia[`${ultimoAno}/homicidio`];
console.log(`Pronto: ${Object.keys(valores).length} municípios, ${anos[0]}–${ultimoAno} (último ano até o mês ${publicado[ultimoAno]}). Vítimas de homicídio em ${ultimoAno}: estado ${h.estado}, soma das cidades ${h.cidades}.`);
