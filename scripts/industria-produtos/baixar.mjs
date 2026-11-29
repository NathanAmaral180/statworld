// Todos os produtos da indústria brasileira, um por um (IBGE, Pesquisa Industrial Anual - Produto), de 2014 ao ano mais recente,
// e uma ESTIMATIVA do StatWorld para os anos que o IBGE ainda não publicou, feita com a produção mensal da indústria
// (IBGE, Pesquisa Industrial Mensal - Produção Física) da atividade de cada produto.
// Gera: dados/industria/brasil-produtos.json
// Como rodar (na pasta statworld):  node scripts/industria-produtos/baixar.mjs

import { writeFile, mkdir } from 'node:fs/promises';

const API = 'https://servicodados.ibge.gov.br/api/v3/agregados';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
async function json(u) {
  for (let i = 1; i <= 6; i++) {
    try { const r = await fetch(u); if (r.ok) { const j = await r.json(); if (j) return j; } } catch { /* tenta de novo */ }
    await espera(3000 * i);
  }
  throw new Error(`O IBGE não respondeu: ${u}`);
}
// "-" = zero; "X" = sigilo; ".." e "..." = não se aplica / sem dado.
const num = (v) => (v == null || v === '' || /^(X|\.\.\.?)$/.test(v) ? null : v === '-' ? 0 : Number(v));

// ---------- 1. Os produtos (PIA-Produto) ----------
const T_NOVA = 10476, T_SERIE = 7752, CLASSIF = 1264; // a tabela nova traz o ano mais recente; a outra, 2014 a 2023, com os mesmos códigos
const meta = await json(`${API}/${T_NOVA}/metadados`);
const cats = meta.classificacoes.find((c) => c.id === CLASSIF).categorias;
const anosNova = (await json(`${API}/${T_NOVA}/periodos`)).map((p) => p.id);
const anosSerie = (await json(`${API}/${T_SERIE}/periodos`)).map((p) => p.id);
const ANOS = [...new Set([...anosSerie, ...anosNova])].sort();
const ULT = ANOS.at(-1);
console.log(`PIA-Produto: ${cats.length} categorias, anos ${ANOS[0]}–${ULT}`);

// Produto = código com ponto ("1082.2010"); classe = 4 dígitos ("1082"). Serviços industriais ("…9010") ficam de fora: não têm quantidade física.
const produtos = cats.filter((c) => /^\d{4}\.[0-8]\d{3} /.test(c.nome)).map((c) => ({ id: c.id, codigo: c.nome.slice(0, 9), nome: c.nome.slice(10).trim(), unidade: c.unidade, classe: c.nome.slice(0, 4) }));
const classes = Object.fromEntries(cats.filter((c) => /^\d{4} /.test(c.nome)).map((c) => [c.nome.slice(0, 4), c.nome.slice(5).trim()]));
const VARS = { 214: 'q', 215: 'v', 1982: 'vend' }; // quantidade produzida; valor da produção (R$ mil); quantidade vendida
const dados = {}; // id -> ano -> {q, v, vend}
async function puxar(tabela, anos) {
  for (let i = 0; i < produtos.length; i += 250) {
    const ids = produtos.slice(i, i + 250).map((p) => p.id).join(',');
    const r = await json(`${API}/${tabela}/periodos/${anos.join('|')}/variaveis/${Object.keys(VARS).join('|')}?localidades=N1[all]&classificacao=${CLASSIF}[${ids}]&view=flat`);
    for (const l of r.slice(1)) { ((dados[l.D4C] ??= {})[l.D2C] ??= {})[VARS[l.D3C]] = num(l.V); }
    process.stdout.write('.');
    await espera(300);
  }
  console.log(` ${tabela} ok`);
}
await puxar(T_SERIE, anosSerie);
await puxar(T_NOVA, anosNova);

// ---------- 2. Produção mensal da indústria (PIM-PF), para estimar os anos sem PIA ----------
const T_CLASSES = 8885, T_SECOES = 8888, INDICE = 12606; // número-índice (2022 = 100)
const metaC = await json(`${API}/${T_CLASSES}/metadados`), metaS = await json(`${API}/${T_SECOES}/metadados`);
const catC = metaC.classificacoes[0], catS = metaS.classificacoes[0];
const meses = (await json(`${API}/${T_CLASSES}/periodos`)).map((p) => p.id);
const MES_ULT = meses.at(-1); // ex.: 202609
const anoPIM = Number(MES_ULT.slice(0, 4)), mesPIM = Number(MES_ULT.slice(4));
const desde = `${Number(ULT)}01`;
const periodos = meses.filter((m) => m >= desde);
async function indices(tabela, classif) {
  const out = {};
  const r = await json(`${API}/${tabela}/periodos/${periodos.join('|')}/variaveis/${INDICE}?localidades=N1[all]&classificacao=${classif.id}[all]&view=flat`);
  for (const l of r.slice(1)) (out[l.D4N] ??= {})[l.D2C] = num(l.V);
  return out;
}
const idxC = await indices(T_CLASSES, catC), idxS = await indices(T_SECOES, catS);
const todosIdx = { ...idxS, ...idxC };
const media = (serie, ano, ateMes = 12) => { const v = []; for (let m = 1; m <= ateMes; m++) { const x = serie?.[`${ano}${String(m).padStart(2, '0')}`]; if (x == null) return null; v.push(x); } return v.reduce((a, b) => a + b, 0) / v.length; };
// A atividade mais detalhada que a PIM acompanha para cada classe de produto: classe (10.11) → grupo (10.1) → divisão (3.10) → indústria extrativa ou de transformação.
function atividade(classe) {
  const d = classe.slice(0, 2), g = classe.slice(2, 3), c = classe.slice(3, 4);
  const nomes = Object.keys(todosIdx);
  const acha = (prefixo) => nomes.find((n) => n.startsWith(prefixo + ' '));
  return acha(`${d}.${g}${c}`) ?? acha(`${d}.${g}`) ?? acha(`3.${d}`) ?? (Number(d) < 10 ? acha('2') : acha('3'));
}
const crescimento = {};
function taxa(nome) {
  if (crescimento[nome]) return crescimento[nome];
  const s = todosIdx[nome], a0 = Number(ULT);
  const out = {};
  // Anos inteiros já publicados na PIM depois do último ano da PIA.
  let ref = a0;
  for (let a = a0 + 1; a < anoPIM || (a === anoPIM && mesPIM === 12); a++) { const x = media(s, a), y = media(s, a - 1); out[a] = x && y ? x / y : null; ref = a; }
  // Ano em curso: meses publicados contra os mesmos meses do ano anterior (supõe o mesmo ritmo até dezembro).
  if (mesPIM < 12) { const x = media(s, anoPIM, mesPIM), y = media(s, anoPIM - 1, mesPIM); out[anoPIM] = x && y ? x / y : null; }
  return (crescimento[nome] = out);
}

// ---------- 3. Montar ----------
const r0 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v));
const pct = (v) => (v == null ? null : Math.round((v - 1) * 1000) / 10);
let comEstimativa = 0, emSigilo = 0;
const saida = produtos.map((p) => {
  const s = dados[p.id] ?? {};
  const q = ANOS.map((a) => s[a]?.q ?? null), v = ANOS.map((a) => s[a]?.v ?? null);
  const ult = s[ULT] ?? {};
  if (ult.q == null && ult.v == null && s[ULT]) emSigilo++;
  const at = atividade(p.classe), tx = at ? taxa(at) : {};
  const est = {};
  let base = ult.q;
  if (base != null && base > 0) {
    for (const [a, t] of Object.entries(tx)) { if (t == null) { base = null; break; } base = base * t; est[a] = { q: r0(base), variacao: pct(t) }; }
    if (Object.keys(est).length) comEstimativa++;
  }
  return { codigo: p.codigo, nome: p.nome, unidade: p.unidade, classe: p.classe, q, v, vendida: ult.vend ?? null, estimativa: Object.keys(est).length ? { atividade: at, anos: est } : null };
}).filter((p) => p.q.some((x) => x != null) || p.v.some((x) => x != null));

const dir = new URL('../../dados/industria/', import.meta.url);
await mkdir(dir, { recursive: true });
await writeFile(new URL('brasil-produtos.json', dir), JSON.stringify({
  _explicacao: 'Indústria: cada produto industrial do Brasil (IBGE, PIA-Produto), quantidade produzida (q) e valor da produção em R$ mil (v), um valor por ano em "anos"; null = sigilo ou sem dado. "estimativa" = cálculo do StatWorld para os anos ainda não publicados. Gerado por scripts/industria-produtos/baixar.mjs. Não edite à mão.',
  anos: ANOS, ultimoAno: ULT, frequencia: 'anual', baixadoEm: new Date().toISOString().slice(0, 10),
  fontes: {
    pia: { nome: 'IBGE', publicacao: `Pesquisa Industrial Anual - Produto, ${ANOS[0]} a ${ULT} (tabelas ${T_SERIE} e ${T_NOVA} do Sidra)`, url: `https://sidra.ibge.gov.br/tabela/${T_NOVA}` },
    pim: { nome: 'IBGE', publicacao: `Pesquisa Industrial Mensal - Produção Física, até ${MES_ULT.slice(4)}/${MES_ULT.slice(0, 4)} (tabelas ${T_CLASSES} e ${T_SECOES} do Sidra)`, url: `https://sidra.ibge.gov.br/tabela/${T_CLASSES}` },
  },
  metodoEstimativa: `Estimativa do StatWorld, refeita quando o IBGE publicar a PIA-Produto do ano. Ponto de partida: a quantidade de ${ULT} (PIA-Produto). Cada ano seguinte cresce como a produção física da atividade do produto na Pesquisa Industrial Mensal (a classe ou o grupo de atividades mais detalhado que a PIM acompanha; se não houver, a divisão): ano inteiro contra o ano anterior. Para ${anoPIM}, os meses publicados (até ${MES_ULT.slice(4)}/${anoPIM}) contra os mesmos meses de ${anoPIM - 1}, supondo o mesmo ritmo até dezembro. Supõe que o produto acompanha a sua atividade. Produtos em sigilo no último ano não são estimados.`,
  quebraDeSerie: { ano: '2024', nota: 'A PIA-Produto de 2024 é de uma série nova do IBGE (tabela 10476), com mudanças de método e de lista de produtos. Não compare 2024 com 2014–2023 (tabela 7752): muitos produtos mudam de patamar só por isso. As estimativas partem de 2024 e ficam na série nova.' },
  ultimoMesPIM: MES_ULT, classes, produtos: saida,
}));
console.log(`Pronto: ${saida.length} produtos (${comEstimativa} com estimativa; ${emSigilo} em sigilo em ${ULT}).`);
