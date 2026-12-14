// Tema Segurança: mortes violentas (Ministério da Saúde, SIM, pelo TabNet do DATASUS, tabela "Óbitos por causas externas").
// Conta pelo lugar onde a pessoa MORAVA (residência), como o resto do site.
//  - homicídio = agressões (CID-10 X85–Y09) + intervenções legais (Y35–Y36), como o Atlas da Violência do Ipea;
//  - trânsito = acidentes de transporte terrestre (V01–V89);
//  - suicídio = lesões autoprovocadas voluntariamente (X60–X84);
//  - intenção indeterminada = eventos cuja intenção é indeterminada (Y10–Y34): não se sabe se foi agressão, acidente ou suicídio.
// Brasil e estados ano a ano desde 2014; perfil de quem morre por homicídio (sexo, idade, cor ou raça, escolaridade, local, meio)
// no último ano fechado; municípios de um estado (UF, padrão SP) ano a ano e o perfil somado dos 3 últimos anos fechados.
// Gera: dados/seguranca/brasil-mortes-violentas.json e dados/seguranca/brasil-<uf>-mortes-violentas.json
// Como rodar (na pasta statworld):  node scripts/seguranca-mortes/baixar.mjs   (faz cerca de 70 consultas ao TabNet; as respostas ficam guardadas 2 dias)

import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { tabnetGuardado as tabnet } from '../lib/tabnet.mjs';

const UF = (process.env.UF ?? 'SP').toUpperCase();
const uf2 = UF.toLowerCase();
const PRIMEIRO = 2014;
const DEF = 'sim/cnv/ext10uf.def', DEF_MUN = `sim/cnv/ext10${uf2}.def`;
const INC = 'Óbitos_p/Residênc';

const estados = await (await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/estados')).json();
const siglaDe = Object.fromEntries(estados.map((e) => [String(e.id), e.sigla]));
const siglaPorNome = Object.fromEntries(estados.map((e) => [e.nome, e.sigla]));
const est = estados.find((e) => e.sigla === UF);
const ufDe = (rot) => siglaDe[String(rot).slice(0, 2)] ?? siglaPorNome[String(rot).trim()] ?? null; // "35 São Paulo" ou "São Paulo" → SP
const mun6 = (rot) => (/^\d{6}/.test(rot) ? rot.slice(0, 6) : null);

// Anos: os arquivos do formulário (extuf24.dbf ...). O ano corrente fica de fora (incompleto); o último que sobra é preliminar.
const html = Buffer.from(await (await fetch(`http://tabnet.datasus.gov.br/cgi/deftohtm.exe?${DEF}`)).arrayBuffer()).toString('latin1');
const ANOS = [...new Set([...html.matchAll(/extuf(\d\d)\.dbf/g)].map((m) => 2000 + Number(m[1])))].sort().filter((a) => a >= PRIMEIRO && a < new Date().getFullYear());
const PRELIMINAR = ANOS.at(-1), FINAL = ANOS.at(-2);
const TRES = [FINAL - 2, FINAL - 1, FINAL];
console.log(`Anos: ${ANOS[0]}–${PRELIMINAR} (${PRELIMINAR} preliminar; perfil e municípios pelos anos fechados até ${FINAL})`);
const aa = (a) => String(a).slice(2);
const arq = (a) => `extuf${aa(a)}.dbf`, arqMun = (a) => `ext${uf2}${aa(a)}.dbf`;

// Grandes grupos do formulário (valor do filtro → nome curto).
const GRUPO = { 1: 'transporte', 3: 'suicidio', 4: 'agressao', 5: 'indeterminada', 6: 'intervencaoLegal' };
const grupoDoRotulo = (r) => { const m = String(r).match(/^(V01-V99|X60-X84|X85-Y09|Y10-Y34|Y35-Y36)/); return m ? { 'V01-V99': 'transporte', 'X60-X84': 'suicidio', 'X85-Y09': 'agressao', 'Y10-Y34': 'indeterminada', 'Y35-Y36': 'intervencaoLegal' }[m[1]] : null; };
// Grupos de transporte TERRESTRE (V01–V89): os 9 primeiros grupos; ficam fora água, aéreo e "outros e não especificados" (V90–V99).
const TERRESTRE = /^(Pedestre|Ciclista|Motociclista|Ocupante|Outros acidentes de transporte terrestre)/;
const HOMIC = { SGrande_Grupo_CID10: ['4', '6'] };

// Tabela "lugar × coluna" → { lugar: { coluna: n } }.
const porLugar = (t, chave) => { const o = {}; for (const l of t.linhas) { const k = chave(l[0]); if (k) o[k] = Object.fromEntries(t.cabecalho.slice(1).map((c, i) => [c, l[i + 1]]).filter(([c]) => !/^Total$/i.test(c))); } return o; };
const linhaTotal = (t) => t.total ? Object.fromEntries(t.cabecalho.slice(1).map((c, i) => [c, t.total[i + 1]]).filter(([c]) => !/^Total$/i.test(c))) : null;
const totalDe = (t, chave) => Object.fromEntries(t.linhas.map((l) => [chave(l[0]), l.at(-1)]).filter(([k]) => k));
const juntaBR = (t, chave) => ({ ...porLugar(t, chave), BR: linhaTotal(t) });
// Some colunas de grandes grupos → { transporte, suicidio, agressao, indeterminada, intervencaoLegal }.
const grupos = (o) => { if (!o) return null; const g = { transporte: 0, suicidio: 0, agressao: 0, indeterminada: 0, intervencaoLegal: 0 }; for (const [c, n] of Object.entries(o)) { const k = grupoDoRotulo(c); if (k) g[k] += n ?? 0; } return g; };
const terrestre = (o) => (o ? Object.entries(o).filter(([c]) => TERRESTRE.test(c)).reduce((s, [, n]) => s + (n ?? 0), 0) : null);
const causas = (g, terr) => (g ? { homicidio: g.agressao + g.intervencaoLegal, agressao: g.agressao, intervencaoLegal: g.intervencaoLegal, transito: terr ?? 0, transporteTotal: g.transporte, suicidio: g.suicidio, indeterminada: g.indeterminada } : null);

// ---------- população ----------
const series = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-series.json', import.meta.url), 'utf8'));
const popUF = (l, a) => series.projecao.valores[l]?.[String(a)]?.pop ?? null; // Projeções do IBGE, revisão 2024
const demo = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-estados.json', import.meta.url), 'utf8'));
const pir = demo.piramides; // Censo 2022, homens e mulheres por grupo de 5 anos
const parteMulheres = (l) => { const p = pir.valores[l]; if (!p) return null; const m = p.mulheres.reduce((a, b) => a + b, 0); return m / (m + p.homens.reduce((a, b) => a + b, 0)); };
const popMunI = JSON.parse(await readFile(new URL('../../dados/demografia/brasil-municipios.json', import.meta.url), 'utf8')).indicadores;
const r1 = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10) / 10);
const taxa = (n, p, anos = 1) => (n == null || !p ? null : r1((n / anos / p) * 1e5));

// ---------- Brasil e estados, ano a ano ----------
const valores = {};
for (const ano of ANOS) {
  const g = await tabnet(DEF, { Linha: 'Unidade_da_Federação', Coluna: 'Grande_Grupo_CID10', Incremento: INC, Arquivos: [arq(ano)] });
  const t = await tabnet(DEF, { Linha: 'Unidade_da_Federação', Coluna: 'Grupo_CID10', Incremento: INC, Arquivos: [arq(ano)] }, { SGrande_Grupo_CID10: '1' });
  const G = juntaBR(g, ufDe), T = juntaBR(t, ufDe);
  valores[ano] = {};
  for (const l of ['BR', ...Object.values(siglaDe)]) {
    const c = causas(grupos(G[l]), terrestre(T[l]));
    const p = popUF(l, ano);
    valores[ano][l] = c ? { obitos: c, pop: p, taxa: { homicidio: taxa(c.homicidio, p), transito: taxa(c.transito, p), suicidio: taxa(c.suicidio, p), indeterminada: taxa(c.indeterminada, p) } } : null;
  }
  const b = valores[ano].BR.obitos;
  console.log(`${ano}: Brasil ${b.homicidio} homicídios, ${b.transito} no trânsito, ${b.suicidio} suicídios, ${b.indeterminada} de intenção indeterminada`);
}

// ---------- perfil do homicídio no último ano fechado (Brasil e estados) ----------
const P = (o, f = {}) => tabnet(DEF, { Incremento: INC, Arquivos: [arq(FINAL)], ...o }, { ...HOMIC, ...f });
const porSexo = juntaBR(await P({ Linha: 'Unidade_da_Federação', Coluna: 'Sexo' }), ufDe);
const fxM = juntaBR(await P({ Linha: 'Unidade_da_Federação', Coluna: 'Faixa_Etária' }, { SSexo: '1' }), ufDe);
const fxF = juntaBR(await P({ Linha: 'Unidade_da_Federação', Coluna: 'Faixa_Etária' }, { SSexo: '2' }), ufDe);
const cor = juntaBR(await P({ Linha: 'Unidade_da_Federação', Coluna: 'Cor/raça' }), ufDe);
const esc = juntaBR(await P({ Linha: 'Unidade_da_Federação', Coluna: 'Escolaridade' }), ufDe);
const locM = juntaBR(await P({ Linha: 'Unidade_da_Federação', Coluna: 'Local_ocorrência' }, { SSexo: '1' }), ufDe);
const locF = juntaBR(await P({ Linha: 'Unidade_da_Federação', Coluna: 'Local_ocorrência' }, { SSexo: '2' }), ufDe);
const loc = juntaBR(await P({ Linha: 'Unidade_da_Federação', Coluna: 'Local_ocorrência' }), ufDe);
// Meio: só as agressões (a intervenção legal não tem o meio por categoria). Categoria × estado.
const meioT = await tabnet(DEF, { Linha: 'Categoria_CID10', Coluna: 'Unidade_da_Federação', Incremento: INC, Arquivos: [arq(FINAL)] }, { SGrande_Grupo_CID10: '4' });
const MEIO = (cat) => (/^X9[345]/.test(cat) ? 'armaDeFogo' : /^X99/.test(cat) ? 'cortante' : /^Y00/.test(cat) ? 'contundente' : /^(X91|Y04|Y05)/.test(cat) ? 'forcaFisica' : 'outro');
const meio = {};
for (const l of meioT.linhas) {
  const m = MEIO(l[0]);
  meioT.cabecalho.slice(1).forEach((c, i) => { if (/^Total$/i.test(c)) { (meio.BR ??= {})[m] = (meio.BR[m] ?? 0) + (l[i + 1] ?? 0); return; } const u = ufDe(c); if (u) (meio[u] ??= {})[m] = (meio[u][m] ?? 0) + (l[i + 1] ?? 0); });
}
// Matriz meio × local da morte, Brasil, para todos, homens e mulheres (só agressões).
const matriz = {};
for (const [k, f] of [['todos', {}], ['homens', { SSexo: '1' }], ['mulheres', { SSexo: '2' }]]) {
  const t = await tabnet(DEF, { Linha: 'Categoria_CID10', Coluna: 'Local_ocorrência', Incremento: INC, Arquivos: [arq(FINAL)] }, { SGrande_Grupo_CID10: '4', ...f });
  const o = {};
  for (const l of t.linhas) { const m = MEIO(l[0]); t.cabecalho.slice(1).forEach((c, i) => { if (!/^Total$/i.test(c)) (o[m] ??= {})[c] = ((o[m] ?? {})[c] ?? 0) + (l[i + 1] ?? 0); }); }
  matriz[k] = o;
}
// Em que idade cada causa mais mata (Brasil): faixa × grande grupo, e trânsito terrestre por faixa.
const idG = await tabnet(DEF, { Linha: 'Faixa_Etária', Coluna: 'Grande_Grupo_CID10', Incremento: INC, Arquivos: [arq(FINAL)] });
const idT = await tabnet(DEF, { Linha: 'Faixa_Etária', Coluna: 'Grupo_CID10', Incremento: INC, Arquivos: [arq(FINAL)] }, { SGrande_Grupo_CID10: '1' });
const idadeCausa = {};
for (const l of idG.linhas) { const g = grupos(Object.fromEntries(idG.cabecalho.slice(1).map((c, i) => [c, l[i + 1]]))); idadeCausa[l[0]] = { homicidio: g.agressao + g.intervencaoLegal, suicidio: g.suicidio }; }
for (const l of idT.linhas) { if (idadeCausa[l[0]]) idadeCausa[l[0]].transito = terrestre(Object.fromEntries(idT.cabecalho.slice(1).map((c, i) => [c, l[i + 1]]))); }

const perfil = {};
for (const l of ['BR', ...Object.values(siglaDe)]) {
  const pm = parteMulheres(l), p = popUF(l, FINAL);
  const mulheres = porSexo[l]?.Fem ?? null;
  perfil[l] = { sexo: porSexo[l] ?? null, faixaHomens: fxM[l] ?? null, faixaMulheres: fxF[l] ?? null, cor: cor[l] ?? null, escolaridade: esc[l] ?? null,
    local: loc[l] ?? null, localHomens: locM[l] ?? null, localMulheres: locF[l] ?? null, meio: meio[l] ?? null,
    taxaMulheres: pm && p ? taxa(mulheres, p * pm) : null, taxaHomens: pm && p ? taxa(porSexo[l]?.Masc ?? null, p * (1 - pm)) : null };
}
console.log(`Perfil ${FINAL}: Brasil ${perfil.BR.sexo?.Fem} mulheres mortas por homicídio; ${perfil.BR.meio?.armaDeFogo} agressões por arma de fogo.`);

// ---------- municípios do estado ----------
const cod7 = Object.fromEntries(Object.keys(popMunI.populacao.valores).filter((c) => siglaDe[c.slice(0, 2)] === UF).map((c) => [c.slice(0, 6), c]));
const c7 = (rot) => cod7[mun6(rot)] ?? null;
const valoresMun = {};
for (const ano of ANOS) {
  const g = await tabnet(DEF_MUN, { Linha: 'Município', Coluna: 'Grande_Grupo_CID10', Incremento: INC, Arquivos: [arqMun(ano)] });
  const t = await tabnet(DEF_MUN, { Linha: 'Município', Coluna: 'Grupo_CID10', Incremento: INC, Arquivos: [arqMun(ano)] }, { SGrande_Grupo_CID10: '1' });
  const G = porLugar(g, c7), T = porLugar(t, c7);
  // Cidade sem nenhuma linha no TabNet = nenhuma morte por causa externa naquele ano (o TabNet só lista quem tem registro).
  valoresMun[ano] = Object.fromEntries(Object.values(cod7).map((c) => { const k = causas(grupos(G[c] ?? {}), terrestre(T[c] ?? {})); return [c, { homicidio: k.homicidio, transito: k.transito, suicidio: k.suicidio, indeterminada: k.indeterminada }]; }));
  console.log(`${UF} ${ano}: ${Object.keys(G).length} municípios com registro`);
}
// Perfil dos 3 anos fechados somados (para não identificar pessoas, só cidades grandes usam no site).
const PM = (o, f = {}) => tabnet(DEF_MUN, { Linha: 'Município', Incremento: INC, Arquivos: TRES.map(arqMun), ...o }, { ...HOMIC, ...f });
const mSexo = porLugar(await PM({ Coluna: 'Sexo' }), c7), mCor = porLugar(await PM({ Coluna: 'Cor/raça' }), c7);
const mLoc = porLugar(await PM({ Coluna: 'Local_ocorrência' }), c7);
const mFxM = porLugar(await PM({ Coluna: 'Faixa_Etária' }, { SSexo: '1' }), c7), mFxF = porLugar(await PM({ Coluna: 'Faixa_Etária' }, { SSexo: '2' }), c7);
// População: Censo 2022 em 2022 e reta até a estimativa de 2025 nos anos seguintes (para a média dos 3 anos).
const popMun = (c, a) => {
  const c22 = popMunI.populacao.valores[c] ?? null, e25 = popMunI['estimativa-anterior']?.periodo === 2025 ? popMunI['estimativa-anterior'].valores[c] : null;
  if (c22 == null) return null; if (a <= 2022 || e25 == null) return c22; return c22 + ((e25 - c22) * Math.min(3, a - 2022)) / 3;
};
const tresMun = Object.fromEntries(Object.values(cod7).map((c) => {
  const s = (k) => TRES.reduce((a, ano) => a + (valoresMun[ano][c]?.[k] ?? 0), 0);
  const pm = TRES.reduce((a, ano) => a + (popMun(c, ano) ?? 0), 0) / 3;
  const ob = { homicidio: s('homicidio'), transito: s('transito'), suicidio: s('suicidio'), indeterminada: s('indeterminada') };
  return [c, { obitos3: ob, pop: Math.round(pm), taxa: Object.fromEntries(Object.entries(ob).map(([k, n]) => [k, taxa(n, pm, 3)])),
    perfil: { sexo: mSexo[c] ?? null, cor: mCor[c] ?? null, local: mLoc[c] ?? null, faixaHomens: mFxM[c] ?? null, faixaMulheres: mFxF[c] ?? null } }];
}));

// ---------- conferência: a soma dos estados tem que bater com o total do Brasil (fora "Ignorado/exterior") ----------
for (const ano of [FINAL, PRELIMINAR]) {
  const somaUF = Object.values(siglaDe).reduce((a, u) => a + (valores[ano][u]?.obitos.homicidio ?? 0), 0);
  const br = valores[ano].BR.obitos.homicidio;
  console.log(`Conferência ${ano}: soma dos estados ${somaUF} × Brasil ${br} (diferença = residentes no exterior ou estado ignorado: ${br - somaUF})`);
  if (somaUF > br || br - somaUF > br * 0.01) throw new Error('A soma dos estados não bate com o Brasil: confira o TabNet.');
}
const somaMun = Object.values(valoresMun[FINAL]).reduce((a, x) => a + x.homicidio, 0);
console.log(`Conferência ${UF} ${FINAL}: soma dos municípios ${somaMun} × estado ${valores[FINAL][UF].obitos.homicidio}`);

const fontes = {
  sim: { nome: 'Ministério da Saúde', publicacao: 'SIM, Sistema de Informações sobre Mortalidade: óbitos por causas externas (TabNet/DATASUS)', url: `http://tabnet.datasus.gov.br/cgi/deftohtm.exe?${DEF}` },
  pop: { nome: 'IBGE', publicacao: 'Projeções da População, revisão 2024 (estados, ano a ano); Censo 2022 (parte de mulheres e homens; municípios) e Estimativas da População 2025', url: 'https://ftp.ibge.gov.br/Projecao_da_Populacao/Projecao_da_Populacao_2024/' },
  metodo: { nome: 'Ipea', publicacao: 'Atlas da Violência (homicídio = agressões + intervenções legais, a partir do SIM)', url: 'https://repositorio.ipea.gov.br/handle/11058/17165' },
};
const comum = { baixadoEm: new Date().toISOString().slice(0, 10), anos: ANOS, anoFinal: FINAL, anoPreliminar: PRELIMINAR, fontes,
  causas: {
    homicidio: { nome: 'Homicídio', cid: 'X85–Y09 (agressões) + Y35–Y36 (intervenções legais)' },
    transito: { nome: 'Trânsito', cid: 'V01–V89 (acidentes de transporte terrestre)' },
    suicidio: { nome: 'Suicídio', cid: 'X60–X84 (lesões autoprovocadas voluntariamente)' },
    indeterminada: { nome: 'Intenção indeterminada', cid: 'Y10–Y34 (não se sabe se foi agressão, acidente ou suicídio)' },
  },
  calculos: {
    taxa: 'Óbitos de residentes ÷ população × 100 mil. Estados e Brasil: população das Projeções do IBGE (revisão 2024) do mesmo ano.',
    taxaMulheres: 'Homicídios de mulheres ÷ (população do ano × parte de mulheres no Censo 2022) × 100 mil. Aproximação do StatWorld.',
    municipios: `Média dos anos ${TRES[0]}–${TRES[2]}: óbitos somados ÷ 3 ÷ população média (Censo 2022 e reta até a estimativa de 2025).`,
    meio: 'Só agressões (X85–Y09). Arma de fogo = X93–X95; objeto cortante = X99; objeto contundente = Y00; força física = X91, Y04 e Y05; outro = o resto, incluindo meio não especificado.',
  },
  nota: `O ano ${PRELIMINAR} é preliminar: o Ministério da Saúde ainda recebe registros. "Local" é onde a pessoa morreu (muitas vítimas morrem no hospital), não onde foi agredida.` };
const dir = new URL('../../dados/seguranca/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('brasil-mortes-violentas.json', dir), JSON.stringify({ _explicacao: 'Segurança: mortes violentas, Brasil (BR) e estados. Gerado por scripts/seguranca-mortes/baixar.mjs. Não edite à mão.', ...comum,
  valores, perfil: { ano: FINAL, lugares: perfil, matrizBR: matriz, idadeCausaBR: idadeCausa } }));
await writeFile(new URL(`brasil-${uf2}-mortes-violentas.json`, dir), JSON.stringify({ _explicacao: `Segurança: mortes violentas, municípios de ${est.nome} (chave = código do IBGE). Gerado por scripts/seguranca-mortes/baixar.mjs. Não edite à mão.`, ...comum,
  anosTres: TRES, valores: valoresMun, tres: tresMun }));
const b = valores[FINAL].BR;
console.log(`Pronto. Brasil ${FINAL}: ${b.taxa.homicidio} homicídios por 100 mil; trânsito ${b.taxa.transito}; suicídio ${b.taxa.suicidio}.`);
