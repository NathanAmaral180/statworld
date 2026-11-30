// Tema Saúde: doenças acompanhadas (Ministério da Saúde, SINAN, pelo TabNet do DATASUS), pelo lugar onde a pessoa mora.
//  - Dengue e chikungunya: casos prováveis (notificados menos os descartados por exame) por semana epidemiológica dos
//    primeiros sintomas, do ano atual e dos 5 anteriores (para a faixa "de quanto a quanto variou").
//  - Tuberculose: casos confirmados por ano do diagnóstico.
// Brasil, estados e os municípios de UF (padrão SP).
// Gera: dados/saude/brasil-doencas.json e dados/saude/brasil-<uf>-doencas.json
// Como rodar (na pasta statworld):  node scripts/saude-doencas/baixar.mjs   (demora uns 10 minutos)

import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { tabnetGuardado as tabnet } from '../lib/tabnet.mjs';

const UF = (process.env.UF ?? 'SP').toUpperCase(), uf2 = UF.toLowerCase();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const html = async (def) => { for (let t = 1; ; t++) { try { const r = await fetch(`http://tabnet.datasus.gov.br/cgi/deftohtm.exe?${def}`, { signal: AbortSignal.timeout(240000) }); return Buffer.from(await r.arrayBuffer()).toString('latin1'); } catch (e) { if (t >= 5) throw new Error(`O TabNet não respondeu: ${def}`); await espera(10000 * t); } } };
const ENT = { aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú', atilde: 'ã', otilde: 'õ', acirc: 'â', ecirc: 'ê', ocirc: 'ô', ccedil: 'ç' };
const dec = (s) => s.replace(/&(\w+);/g, (m, n) => ENT[n] ?? m).trim();
const estados = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const est = estados.find((e) => e.sigla === UF);
const siglas = new Set(estados.map((e) => e.sigla));
const mun6 = (rot) => (/^\d{6}/.test(rot) ? rot.slice(0, 6) : null);

// Lê do formulário: os arquivos por ano e as opções de um filtro (nome → código).
async function formulario(def, filtros) {
  const h = await html(def);
  const arq = Object.fromEntries([...h.matchAll(/VALUE="([a-z]+?)(\d\d)\.dbf"/gi)].map((m) => [2000 + Number(m[2]), `${m[1]}${m[2]}.dbf`]));
  const opcoes = {};
  const nomes = {};
  for (const f of filtros) {
    // Procura pelo começo do nome (cada doença escreve o filtro de um jeito: "SClassificação", "SClassificação_Final"...).
    // A página está em latin1 e foi lida como latin1: "ç" e "ã" batem com os do nome.
    const m = h.match(new RegExp(`NAME="(${f.replace(/[.()]/g, '\\$&')}[^"]*)"`));
    if (!m) throw new Error(`Não achei o filtro ${f}… no formulário ${def}.`);
    nomes[f] = m[1];
    const j = m.index, b = h.slice(j, h.indexOf('</SELECT>', j));
    opcoes[f] = Object.fromEntries([...b.matchAll(/VALUE="([^"]+)"[^>]*>([^<\r\n]*)/g)].filter((x) => x[1] !== 'TODAS_AS_CATEGORIAS__').map((x) => [dec(x[2]), x[1]]));
  }
  // Nomes das linhas e colunas possíveis (para achar "Semana epidem. 1º sintomas" e "Município de residência").
  const campos = [...new Set([...h.matchAll(/<OPTION VALUE="([^"|]+)"/gi)].map((x) => x[1]))];
  const campo = (re) => { const c = campos.find((x) => re.test(x)); if (!c) throw new Error(`Não achei o campo ${re} no formulário ${def}.`); return c; };
  if (!Object.keys(arq).length) throw new Error(`Não achei os arquivos do formulário ${def}.`);
  return { arq, opcoes, nomes, campo };
}
const semana = (rot) => { const m = String(rot).match(/^Semana (\d\d)$/); return m ? Number(m[1]) : null; };

// ---------- dengue e chikungunya, semana a semana ----------
async function semanal(def, nome) {
  const F = await formulario(def, ['SClass', 'SUF_de_resid']);
const SEM = F.campo(/^Semana_epidem._1/), MUN = F.campo(/^Munic.pio_de_resid/), UFR = F.campo(/^UF_de_resid/), INC = F.campo(/^(Todos_os_casos|Casos|Frequ)/);
  const anos = Object.keys(F.arq).map(Number).sort();
  const ATUAL = anos.at(-1), ANOS = anos.filter((a) => a >= ATUAL - 5);
  const prov = Object.entries(F.opcoes.SClass).filter(([n]) => !/descartad/i.test(n)).map(([, v]) => v);
  const codUF = F.opcoes.SUF_de_resid[est.nome];
  if (!prov.length || !codUF) throw new Error(`${nome}: não achei os filtros de classificação ou de UF no formulário.`);
  const br = {}, mun = {};
  for (const a of ANOS) {
    const t = await tabnet(def, { Linha: SEM, Coluna: UFR, Incremento: INC, Arquivos: [F.arq[a]] }, { [F.nomes.SClass]: prov });
    const cab = t.cabecalho.slice(1);
    for (const l of t.linhas) {
      const s = semana(l[0]); if (!s) continue;
      cab.forEach((c, i) => { const k = c === 'Total' ? 'BR' : siglas.has(c) ? c : null; if (k) ((br[k] ??= {})[a] ??= Array(53).fill(0))[s - 1] = l[i + 1] ?? 0; });
    }
    const m = await tabnet(def, { Linha: MUN, Coluna: SEM, Incremento: INC, Arquivos: [F.arq[a]] }, { [F.nomes.SClass]: prov, [F.nomes.SUF_de_resid]: codUF });
    const sem = m.cabecalho.slice(1).map(semana);
    for (const l of m.linhas) { const k = mun6(l[0]); if (!k) continue; const v = Array(53).fill(0); sem.forEach((s, i) => { if (s) v[s - 1] = l[i + 1] ?? 0; }); (mun[k] ??= {})[a] = v; }
    console.log(`${nome} ${a}: Brasil ${br.BR?.[a]?.reduce((x, y) => x + y, 0)} casos prováveis`);
    await espera(1000);
  }
  // Última semana com casos no Brasil no ano atual = semana mais recente publicada.
  const ultima = (br.BR?.[ATUAL] ?? []).reduce((u, v, i) => (v > 0 ? i + 1 : u), 0);
  return { anos: ANOS, atual: ATUAL, ultimaSemana: ultima, br, mun };
}

// ---------- tuberculose, por ano ----------
async function anual(def, nome, linhaAno) {
  const F = await formulario(def, ['SUF_de_resid']);
  const MUN = F.campo(/^Munic.pio_de_resid/), UFR = F.campo(/^UF_de_resid/);
  const arqs = Object.values(F.arq);
  const codUF = F.opcoes.SUF_de_resid[est.nome];
  const t = await tabnet(def, { Linha: linhaAno, Coluna: UFR, Incremento: 'Casos_confirmados', Arquivos: arqs });
  const m = await tabnet(def, { Linha: MUN, Coluna: linhaAno, Incremento: 'Casos_confirmados', Arquivos: arqs }, { [F.nomes.SUF_de_resid]: codUF });
  const br = {}, mun = {};
  const cab = t.cabecalho.slice(1);
  for (const l of t.linhas) { const a = Number(l[0]); if (!(a >= 2001)) continue; cab.forEach((c, i) => { const k = c === 'Total' ? 'BR' : siglas.has(c) ? c : null; if (k) (br[k] ??= {})[a] = l[i + 1] ?? 0; }); }
  const anosM = m.cabecalho.slice(1).map(Number);
  for (const l of m.linhas) { const k = mun6(l[0]); if (!k) continue; anosM.forEach((a, i) => { if (a >= 2001) (mun[k] ??= {})[a] = l[i + 1] ?? 0; }); }
  const anos = Object.keys(br.BR ?? {}).map(Number).sort();
  console.log(`${nome}: ${anos[0]}–${anos.at(-1)}, Brasil ${br.BR?.[anos.at(-1)]} no último ano`);
  return { anos, br, mun };
}

const dengue = await semanal('sinannet/cnv/denguebbr.def', 'Dengue');
const chik = await semanal('sinannet/cnv/chikunbr.def', 'Chikungunya');
const tb = await anual('sinannet/cnv/tubercbr.def', 'Tuberculose', 'Ano_Diagnóstico');

const pUF = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-estados.json', import.meta.url), 'utf8')).indicadores.estimativa;
const pMun = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-municipios.json', import.meta.url), 'utf8')).indicadores.estimativa;
const cod7 = Object.keys(pMun.valores).filter((c) => c.startsWith(String(est.id)));
const parte = (d, chave) => ({ anos: d.anos, ...(d.atual ? { atual: d.atual, ultimaSemana: d.ultimaSemana } : {}), valores: chave(d) });
const brSaida = (d) => Object.fromEntries([...Object.keys(pUF.valores)].map((k) => [k, d.br[k] ?? null]));
// Município sem nenhum caso notificado: 0 em todas as semanas/anos (o SINAN não registrou nenhum).
const munSaida = (d, vazio) => Object.fromEntries(cod7.map((c) => [c, d.mun[c.slice(0, 6)] ?? vazio(d)]));
const vazioSem = (d) => Object.fromEntries(d.anos.map((a) => [a, Array(53).fill(0)]));
const vazioAno = (d) => Object.fromEntries(d.anos.map((a) => [a, 0]));

const fontes = {
  sinan: { nome: 'Ministério da Saúde', publicacao: 'SINAN, Sistema de Informação de Agravos de Notificação: dengue, chikungunya e tuberculose (TabNet/DATASUS)', url: 'http://tabnet.datasus.gov.br/cgi/deftohtm.exe?sinannet/cnv/denguebbr.def' },
  pop: { nome: 'IBGE', publicacao: `Estimativas da população ${pUF.periodo}`, url: 'https://sidra.ibge.gov.br/tabela/6579' },
};
const comum = {
  baixadoEm: new Date().toISOString().slice(0, 10), fontes,
  calculo: 'Dengue e chikungunya: casos prováveis = notificados que não foram descartados por exame, pela semana epidemiológica dos primeiros sintomas e pelo município onde a pessoa mora; as últimas semanas ainda recebem notificações. Tuberculose: casos confirmados pelo ano do diagnóstico. Taxas por 100 mil habitantes com a estimativa de população do IBGE.',
};
const dir = new URL('../../dados/saude/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('brasil-doencas.json', dir), JSON.stringify({ _explicacao: 'Saúde: doenças acompanhadas, Brasil (BR) e estados. Gerado por scripts/saude-doencas/baixar.mjs. Não edite à mão.', ...comum,
  dengue: parte(dengue, brSaida), chik: parte(chik, brSaida), tb: parte(tb, brSaida) }));
await writeFile(new URL(`brasil-${uf2}-doencas.json`, dir), JSON.stringify({ _explicacao: `Saúde: doenças acompanhadas, municípios de ${UF}. Gerado por scripts/saude-doencas/baixar.mjs. Não edite à mão.`, ...comum,
  dengue: parte(dengue, (d) => munSaida(d, vazioSem)), chik: parte(chik, (d) => munSaida(d, vazioSem)), tb: parte(tb, (d) => munSaida(d, vazioAno)) }));
console.log(`Pronto. Dengue ${dengue.atual}, até a semana ${dengue.ultimaSemana}; chikungunya até a semana ${chik.ultimaSemana}; tuberculose até ${tb.anos.at(-1)}.`);
