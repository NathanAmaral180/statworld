// Tema Política: emendas parlamentares ao Orçamento da União (Portal da Transparência, CGU).
//  - Por ano da emenda: valor empenhado e pago, por município (código do IBGE), por estado, por área (função) e por tipo
//    (individual, de bancada, de comissão, de relator). Pago = pago no próprio ano + restos a pagar pagos depois.
//  - Por autor: quanto cada parlamentar indicou (empenhado e pago) em cada ano; ligado aos deputados e senadores pelo nome.
//  - Mês a mês: valor recebido pelos favorecidos em cada mês (Brasil e estados), para o "ano crescendo".
//  Os arquivos têm nomes de favorecidos (empresas e pessoas): aqui só entram somas por lugar e mês.
// Gera: dados/politica/brasil-emendas.json
// Como rodar (na pasta statworld):  node scripts/emendas/baixar.mjs   (baixa ~50 MB, ~460 MB descompactado; NOVO=1 baixa de novo)

import { writeFile, mkdir, stat, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn, execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PASTA = join(tmpdir(), 'statworld-emendas');
await mkdir(PASTA, { recursive: true });
const URL = 'https://portaldatransparencia.gov.br/download-de-dados/emendas-parlamentares/UNICO';
const ZIP = join(PASTA, 'emendas.zip');
const ANO_INICIO = Number(process.env.ANO_INICIO) || 2019;
if (process.env.NOVO || !existsSync(ZIP) || (await stat(ZIP)).size < 1e6) {
  console.log(`Baixando ${URL} ...`);
  execFileSync('curl', ['-sfL', '--retry', '3', '-m', '1800', '-o', ZIP, URL]);
}
const atualizadoEm = execFileSync('unzip', ['-Z', '-l', ZIP]).toString().match(/(\d{2}-\w{3}-\d{2}|\d{4}-\d{2}-\d{2}) \d\d:\d\d EmendasParlamentares\.csv/)?.[1] ?? null;

async function* linhas(arquivo) {
  const p = spawn('unzip', ['-p', ZIP, arquivo], { stdio: ['ignore', 'pipe', 'ignore'] });
  p.stdout.setEncoding('latin1');
  let cab = null;
  for await (const l of createInterface({ input: p.stdout, crlfDelay: Infinity })) {
    if (!l) continue;
    const c = l.replace(/^"|"$/g, '').split('";"');
    if (!cab) { cab = Object.fromEntries(c.map((n, i) => [n.trim(), i])); continue; }
    yield (k) => c[cab[k]];
  }
}
const valor = (s) => Number(String(s ?? '').replace(/\./g, '').replace(',', '.')) || 0;
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
const r0 = (x) => Math.round(x);
const soma = (o, k, emp, pago) => { const x = (o[k] ??= [0, 0]); x[0] += emp; x[1] += pago; };
const TIPO = (t) => (/Individual/i.test(t) ? 'individual' : /Bancada/i.test(t) ? 'bancada' : /Comiss/i.test(t) ? 'comissao' : /Relator/i.test(t) ? 'relator' : 'outra');

// ---------- 1) Emendas por ano, lugar, área, tipo e autor ----------
const anos = {}; // anos[ano] = { brasil, semLocal, porUf, porMunicipio, porFuncao, porTipo, porAutor }
for await (const g of linhas('EmendasParlamentares.csv')) {
  const ano = Number(g('Ano da Emenda')); if (ano < ANO_INICIO) continue;
  const emp = valor(g('Valor Empenhado')), pago = valor(g('Valor Pago')) + valor(g('Valor Restos A Pagar Pagos'));
  if (!emp && !pago) continue;
  const A = (anos[ano] ??= { brasil: [0, 0], semLocal: {}, porUf: {}, porMunicipio: {}, porFuncao: {}, porTipo: {}, porAutor: {} });
  A.brasil[0] += emp; A.brasil[1] += pago;
  const mun = g('Código Município IBGE'), uf = g('Código UF IBGE');
  if (/^\d{7}$/.test(mun)) soma(A.porMunicipio, mun, emp, pago);
  if (/^\d{2}0{5}$/.test(uf)) soma(A.porUf, uf.slice(0, 2), emp, pago); else soma(A.semLocal, 'x', emp, pago);
  soma(A.porFuncao, g('Nome Função') || 'Sem informação', emp, pago);
  const tipo = TIPO(g('Tipo de Emenda')); soma(A.porTipo, tipo, emp, pago);
  const autor = g('Nome do Autor da Emenda');
  if (autor && autor !== 'Sem informação') soma(A.porAutor, `${tipo}|${autor}`, emp, pago);
}
for (const A of Object.values(anos)) { A.semLocal = A.semLocal.x ?? [0, 0]; }

// ---------- 2) Mês a mês (valor recebido pelos favorecidos) ----------
const porMes = {}; // porMes["AAAA-MM"] = { BR, <UF> }
for await (const g of linhas('EmendasParlamentares_PorFavorecido.csv')) {
  const am = g('Ano/Mês'); if (!/^\d{6}$/.test(am) || Number(am.slice(0, 4)) < ANO_INICIO) continue;
  const k = `${am.slice(0, 4)}-${am.slice(4)}`, v = valor(g('Valor Recebido')), uf = g('UF Favorecido');
  const o = (porMes[k] ??= {}); o.BR = (o.BR ?? 0) + v; if (/^[A-Z]{2}$/.test(uf)) o[uf] = (o[uf] ?? 0) + v;
}

// ---------- 3) Liga autores a deputados e senadores (pelo nome) ----------
const parl = {};
for (const [arq, casa] of [['brasil-camara-2026.json', 'camara'], ['brasil-senado-2026.json', 'senado']]) {
  if (!existsSync(`dados/politica/${arq}`)) continue;
  const j = JSON.parse(await readFile(`dados/politica/${arq}`, 'utf8'));
  for (const p of j.deputados ?? j.senadores) (parl[norm(p.nome)] ??= []).push({ casa, id: p.id });
}
const semLigacao = new Set();
const arred = (o) => Object.fromEntries(Object.entries(o).map(([k, [e, p]]) => [k, [r0(e), r0(p)]]).sort((a, b) => b[1][0] - a[1][0]));
const saidaAnos = {};
for (const [ano, A] of Object.entries(anos)) {
  const autores = Object.entries(A.porAutor).map(([k, [e, p]]) => {
    const [tipo, nome] = k.split('|'), achados = parl[norm(nome)];
    const lig = achados?.length === 1 ? achados[0] : null;
    if (tipo === 'individual' && !lig && Number(ano) === Math.max(...Object.keys(anos).map(Number))) semLigacao.add(nome);
    return { nome, tipo, empenhado: r0(e), pago: r0(p), ...(lig ? { casa: lig.casa, id: lig.id } : {}) };
  }).sort((a, b) => b.empenhado - a.empenhado);
  saidaAnos[ano] = {
    empenhado: r0(A.brasil[0]), pago: r0(A.brasil[1]), semLocalDefinido: [r0(A.semLocal[0]), r0(A.semLocal[1])],
    porUf: arred(A.porUf), porMunicipio: arred(A.porMunicipio), porFuncao: arred(A.porFuncao), porTipo: arred(A.porTipo), autores,
  };
}
const ufSigla = { 11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO', 21: 'MA', 22: 'PI', 23: 'CE', 24: 'RN', 25: 'PB', 26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA', 31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP', 41: 'PR', 42: 'SC', 43: 'RS', 50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF' };
for (const A of Object.values(saidaAnos)) A.porUf = Object.fromEntries(Object.entries(A.porUf).map(([k, v]) => [ufSigla[k] ?? k, v]));

for (const [ano, A] of Object.entries(saidaAnos)) console.log(`${ano}: empenhado R$ ${(A.empenhado / 1e9).toFixed(2)} bi, pago R$ ${(A.pago / 1e9).toFixed(2)} bi; tipos:`, Object.fromEntries(Object.entries(A.porTipo).map(([k, v]) => [k, (v[0] / 1e9).toFixed(2)])));
console.log(`Emendas individuais do último ano sem deputado ou senador em exercício pelo nome: ${semLigacao.size}`, [...semLigacao].slice(0, 15));
const meses = Object.keys(porMes).sort();
console.log(`Mês a mês: ${meses[0]} a ${meses.at(-1)}`);

await writeFile('dados/politica/brasil-emendas.json', JSON.stringify({
  _explicacao: 'Emendas parlamentares ao Orçamento da União, por ano da emenda. Valores em R$ correntes: [empenhado, pago]; pago = pago no ano + restos a pagar pagos depois. porMunicipio pelo código do IBGE; semLocalDefinido = emendas sem estado (nacionais ou sem informação). Tipos: individual, bancada, comissao, relator. autores: casa/id quando o nome bate com um deputado ou senador em exercício. porMes = valor recebido pelos favorecidos em cada mês (Brasil e estados).',
  fonte: { nome: 'Portal da Transparência (Controladoria-Geral da União)', link: 'https://portaldatransparencia.gov.br/emendas', arquivo: URL, atualizadoEm, baixadoEm: new Date().toISOString().slice(0, 10) },
  anos: saidaAnos,
  porMes: Object.fromEntries(meses.map((m) => [m, Object.fromEntries(Object.entries(porMes[m]).map(([k, v]) => [k, r0(v)]))])),
}));
console.log('Gravado: dados/politica/brasil-emendas.json');
