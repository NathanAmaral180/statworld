// Tema Saúde: internações no SUS (Ministério da Saúde, SIH/SUS, pelo TabNet do DATASUS), pelo lugar onde a pessoa mora.
//  - Ano fechado mais recente (arquivos de processamento jan–dez): internações por capítulo da CID-10, Brasil, estados e municípios de UF.
//  - Mês a mês desde jan 2019, pelo mês do atendimento (os últimos meses ainda recebem contas: preliminares).
// Gera: dados/saude/brasil-sus.json e dados/saude/brasil-<uf>-sus.json
// Como rodar (na pasta statworld):  node scripts/saude-sus/baixar.mjs   (demora uns 5 minutos)

import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { tabnetGuardado as tabnet } from '../lib/tabnet.mjs';

const UF = (process.env.UF ?? 'SP').toUpperCase(), uf2 = UF.toLowerCase();
const PRIMEIRO = 2019;
// O DATASUS às vezes demora a responder: tenta até 5 vezes.
const html = async (def) => { for (let t = 1; ; t++) { try { return Buffer.from(await (await fetch(`http://tabnet.datasus.gov.br/cgi/deftohtm.exe?${def}`)).arrayBuffer()).toString('latin1'); } catch (e) { if (t >= 5) throw e; await new Promise((r) => setTimeout(r, 5000 * t)); } } };
const estados = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const siglaDe = Object.fromEntries(estados.map((e) => [String(e.id), e.sigla]));
const est = estados.find((e) => e.sigla === UF);
const uf = (rot) => siglaDe[String(rot).slice(0, 2)] ?? null;
const mun6 = (rot) => (/^\d{6}/.test(rot) ? rot.slice(0, 6) : null);
const sig = (rot) => (estados.some((e) => e.sigla === rot) ? rot : null);

// Meses disponíveis (arquivos nrufAAMM.dbf). Ano fechado = o último com os 12 meses.
const def = await html('sih/cnv/nruf.def');
const meses = [...new Set([...def.matchAll(/VALUE="nruf(\d{4})\.dbf"/g)].map((m) => m[1]))].sort();
if (!meses.length) throw new Error('Não achei os arquivos do SIH no formulário do TabNet.');
const ultimo = meses.at(-1);
const anoFechado = [...new Set(meses.map((m) => 2000 + Number(m.slice(0, 2))))].filter((a) => meses.filter((m) => 2000 + Number(m.slice(0, 2)) === a).length === 12).at(-1);
const doAno = (pref, a) => Array.from({ length: 12 }, (_, i) => `${pref}${String(a).slice(2)}${String(i + 1).padStart(2, '0')}.dbf`);
// Arquivos de processamento desde 2019, em blocos de um ano (consultas menores: o DATASUS cai com pedidos muito grandes).
const blocos = (pref) => { const b = {}; for (const m of meses) { const a = 2000 + Number(m.slice(0, 2)); if (a >= PRIMEIRO) (b[a] ??= []).push(`${pref}${m}.dbf`); } return Object.values(b); };
console.log(`SIH: ano fechado ${anoFechado}; último mês processado 20${ultimo.slice(0, 2)}-${ultimo.slice(2)}`);

// Lê "Cap 01"... em { '01': n }.
const caps = (t, l) => Object.fromEntries(t.cabecalho.slice(1).map((c, i) => [c.replace(/^Cap\s*/, ''), l[i + 1]]).filter(([c]) => /^\d\d$/.test(c)));
const MES = { janeiro: 1, fevereiro: 2, 'março': 3, abril: 4, maio: 5, junho: 6, julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12 };
// "Julho/2026" → "2026-07" (a linha "2017" é o subtotal do ano e fica de fora; os ".." da frente são tirados).
const mesDe = (rot) => { const m = String(rot).replace(/^\.+/, '').match(/^([A-Za-zçÇ]+)\/(\d{4})$/); if (!m) return null; const n = MES[m[1].toLowerCase()]; return n && +m[2] >= PRIMEIRO ? `${m[2]}-${String(n).padStart(2, '0')}` : null; };
// Cabeçalho de coluna "2025/Mar" → "2025-03".
const ABR = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const mesCol = (rot) => { const m = String(rot).match(/^(\d{4})\/(\w{3})$/); if (!m || +m[1] < PRIMEIRO) return null; const n = ABR.indexOf(m[2]) + 1; return n ? `${m[1]}-${String(n).padStart(2, '0')}` : null; };

async function nivel(sufixo, linha, chave) {
  const ano = await tabnet(`sih/cnv/nr${sufixo}.def`, { Linha: linha, Coluna: 'Capítulo_CID-10', Incremento: 'Internações', Arquivos: doAno(`nr${sufixo}`, anoFechado) });
  const out = {};
  for (const l of ano.linhas) { const k = chave(l[0]); if (k) out[k] = { internacoes: l.at(-1), porCapitulo: caps(ano, l) }; }
  if (sufixo === 'uf') out.BR = { internacoes: ano.total.at(-1), porCapitulo: caps(ano, ano.total) };
  // Mês a mês pelo mês do atendimento: soma as contas de todos os arquivos de processamento desde 2019.
  // (Uma internação de dezembro pode ser processada em janeiro: por isso somamos bloco por bloco.)
  const soma = {}; // mês -> lugar -> n
  for (const arqs of blocos(`nr${sufixo}`)) {
    if (sufixo === 'uf') {
      const ser = await tabnet(`sih/cnv/nr${sufixo}.def`, { Linha: 'Ano/mês_atendimento', Coluna: 'Unidade_da_Federação', Incremento: 'Internações', Arquivos: arqs });
      const cab = ser.cabecalho.slice(1);
      for (const l of ser.linhas) { const m = mesDe(l[0]); if (!m) continue; cab.forEach((c, i) => { const k = c === 'Total' ? 'BR' : sig(c) ?? uf(c); if (k) (soma[m] ??= {})[k] = (soma[m][k] ?? 0) + (l[i + 1] ?? 0); }); }
    } else {
      // Municípios: com 645 colunas o DATASUS não responde; com os municípios nas linhas e os meses nas colunas ("2025/Mar"), sim.
      const ser = await tabnet(`sih/cnv/nr${sufixo}.def`, { Linha: 'Município', Coluna: 'Ano/mês_atendimento', Incremento: 'Internações', Arquivos: arqs });
      const ms = ser.cabecalho.slice(1).map(mesCol);
      for (const l of ser.linhas) { const k = mun6(l[0]); if (!k) continue; ms.forEach((m, i) => { if (m) (soma[m] ??= {})[k] = (soma[m][k] ?? 0) + (l[i + 1] ?? 0); }); }
    }
    console.log(`  ${sufixo}: ${arqs[0]} a ${arqs.at(-1)}`);
  }
  const ordem = Object.keys(soma).sort();
  const lugares = new Set(ordem.flatMap((m) => Object.keys(soma[m])));
  for (const k of lugares) (out[k] ??= { internacoes: 0, porCapitulo: {} }).porMes = ordem.map((m) => soma[m][k] ?? 0);
  return { out, ordem };
}
const br = await nivel('uf', 'Unidade_da_Federação', uf);
const mun = await nivel(uf2, 'Município', mun6);

const pUF = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-estados.json', import.meta.url), 'utf8')).indicadores.estimativa;
const pMun = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-municipios.json', import.meta.url), 'utf8')).indicadores.estimativa;
const r1 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10) / 10);
const taxa = (x, p) => (x && p ? { ...x, porMil: r1((x.internacoes / p) * 1000) } : x ?? null);
const estSaida = Object.fromEntries(Object.entries(br.out).map(([k, x]) => [k, taxa(x, pUF.valores[k])]));
const cod7 = Object.keys(pMun.valores).filter((c) => c.startsWith(String(est.id)));
// Município sem nenhuma internação de morador no ano: 0 (o SIH registrou nenhuma), não "sem dado".
const munSaida = Object.fromEntries(cod7.map((c) => [c, taxa(mun.out[c.slice(0, 6)] ?? { internacoes: 0, porCapitulo: {}, porMes: mun.ordem.map(() => 0) }, pMun.valores[c])]));

const fontes = {
  sih: { nome: 'Ministério da Saúde', publicacao: `SIH/SUS, Sistema de Informações Hospitalares, internações por local de residência (TabNet/DATASUS)`, url: 'http://tabnet.datasus.gov.br/cgi/deftohtm.exe?sih/cnv/nruf.def' },
  pop: { nome: 'IBGE', publicacao: `Estimativas da população ${pUF.periodo}`, url: 'https://sidra.ibge.gov.br/tabela/6579' },
};
const comum = {
  periodo: String(anoFechado), frequencia: 'mensal', baixadoEm: new Date().toISOString().slice(0, 10), fontes,
  meses: br.ordem, mesesPreliminares: 3, ultimoProcessado: `20${ultimo.slice(0, 2)}-${ultimo.slice(2)}`,
  calculo: `Internações pagas pelo SUS (AIH aprovadas) de moradores do lugar, processadas de janeiro a dezembro de ${anoFechado}, por capítulo da CID-10 do diagnóstico principal, divididas pela população estimada pelo IBGE (por mil habitantes). A série mensal usa o mês do atendimento; os 3 últimos meses ainda recebem contas e vão subir. Internações pagas por planos ou particulares não entram.`,
};
const dir = new URL('../../dados/saude/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('brasil-sus.json', dir), JSON.stringify({ _explicacao: 'Saúde: internações no SUS, Brasil (BR) e estados. Gerado por scripts/saude-sus/baixar.mjs. Não edite à mão.', ...comum, valores: estSaida }));
await writeFile(new URL(`brasil-${uf2}-sus.json`, dir), JSON.stringify({ _explicacao: `Saúde: internações no SUS, municípios de ${UF} (código do IBGE). Gerado por scripts/saude-sus/baixar.mjs. Não edite à mão.`, ...comum, meses: mun.ordem, valores: munSaida }));
const b = estSaida.BR;
console.log(`Pronto. Brasil ${anoFechado}: ${b.internacoes} internações (${b.porMil} por mil). Série: ${br.ordem[0]} a ${br.ordem.at(-1)}. ${UF}: ${cod7.length} municípios.`);
