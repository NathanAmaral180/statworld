// Prepara o mapa de linhas e pontos do tema Transporte para o site: põe trilhos, BRs, hidrovias, portos e aeroportos
// no mesmo desenho do mapa dos estados (dados/geo/brasil-estados.json), simplifica as linhas para a escala do país
// e soma os quilômetros por estado. Também ordena os estados ao longo de cada BR (para as "fitas" dos acidentes).
// Lê: dados/infraestrutura/brasil-{ferrovias,rodovias,hidrovias,portos,aerodromos}.json, dados/transporte/brasil-aeroportos.json
// Gera: dados/transporte/brasil-mapa-transporte.json. Como rodar: node scripts/transporte-mapas/preparar.mjs (LEIA-ME ao lado).
// Precisa de internet só para ler o contorno do Brasil no IBGE (o mesmo do mapa dos estados) e refazer a mesma projeção.
import { readFile, writeFile } from 'node:fs/promises';

const ler = async (p) => JSON.parse(await readFile(new URL(`../../dados/${p}.json`, import.meta.url), 'utf8'));
const URL_MALHA = 'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=minima&intrarregiao=UF';
const TOL = 0.9; // unidades do desenho (largura 1000 ≈ 4,3 km cada): detalhe que basta para o mapa do país

// ---------- a mesma projeção de scripts/mapa-estados/baixar.mjs ----------
const geo = await ler('geo/brasil-estados');
const malha = await (await fetch(URL_MALHA)).json();
const aneis = (g) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat());
let [minLon, maxLon, minLat, maxLat] = [Infinity, -Infinity, Infinity, -Infinity];
for (const f of malha.features) for (const a of aneis(f.geometry)) for (const [lon, lat] of a) { minLon = Math.min(minLon, lon); maxLon = Math.max(maxLon, lon); minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat); }
const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
const escala = geo.largura / ((maxLon - minLon) * kx);
if (Math.round((maxLat - minLat) * escala) !== geo.altura) throw new Error('A projeção não bate com o mapa dos estados: rode de novo scripts/mapa-estados/baixar.mjs e depois este.');
const projetar = ([lon, lat]) => [(lon - minLon) * kx * escala, (maxLat - lat) * escala];

function simplificar(pts, tol) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts.at(-1)]; let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], dx = b[0] - a[0], dy = b[1] - a[1];
    const d = dx || dy ? Math.abs(dy * x - dx * y + b[0] * a[1] - b[1] * a[0]) / Math.hypot(dx, dy) : Math.hypot(x - a[0], y - a[1]);
    if (d > max) { max = d; idx = i; }
  }
  return max > tol ? [...simplificar(pts.slice(0, idx + 1), tol).slice(0, -1), ...simplificar(pts.slice(idx), tol)] : [a, b];
}
const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
const partes = (g) => (g.type === 'LineString' ? [g.coordinates] : g.coordinates);
// Junta linhas num só caminho SVG ("d"), sem pedaços menores que um ponto.
function caminho(features, tol = TOL, caixa = null) {
  let d = '';
  for (const f of features) for (const p of partes(f.geometry)) {
    const pp = p.map(projetar);
    if (caixa && !pp.some(([x, y]) => x >= caixa[0] && x <= caixa[2] && y >= caixa[1] && y <= caixa[3])) continue;
    const r = tol < TOL ? r2 : r1; // mais casas só no detalhe
    const s = simplificar(pp, tol).map(([x, y]) => [r(x), r(y)]);
    if (s.length < 2 || (s.length === 2 && s[0][0] === s[1][0] && s[0][1] === s[1][1])) continue;
    d += 'M' + s.map(([x, y]) => `${x},${y}`).join('L');
  }
  return d;
}
const somaKm = (fs, chave) => { const o = {}; for (const f of fs) { const k = chave(f); if (k == null) continue; const uf = f.properties.uf; o[uf] ??= {}; o[uf][k] = r1((o[uf][k] ?? 0) + (f.properties.km ?? 0)); } return o; };

// ---------- ferrovias ----------
const fer = await ler('infraestrutura/brasil-ferrovias');
const SIT_F = ['operacao', 'obra', 'planejada', 'estudo', 'desativada'];
const ferrovias = Object.fromEntries(SIT_F.map((s) => [s, caminho(fer.features.filter((f) => f.properties.situacao === s))]));
const ferroviasKmUF = somaKm(fer.features, (f) => (SIT_F.includes(f.properties.situacao) ? f.properties.situacao : null));
// Concessões em operação: nome, km e caminho (para "Cor por concessão").
const conc = {};
for (const f of fer.features.filter((f) => f.properties.situacao === 'operacao' && f.properties.concessao)) (conc[f.properties.concessao] ??= { nome: f.properties.concessaoNome, km: 0, fs: [] }).fs.push(f);
const concessoes = Object.entries(conc).map(([id, c]) => ({ id, nome: c.nome, km: r1(c.fs.reduce((s, f) => s + (f.properties.km ?? 0), 0)), d: caminho(c.fs) })).sort((a, b) => b.km - a.km);

// ---------- rodovias federais (SNV) ----------
const rod = await ler('infraestrutura/brasil-rodovias');
// Grupos do mapa: o que já é estrada (duplicada, pavimentada, em obras, de terra) e o que só está no papel (planejada).
const GRUPO_R = { DUP: 'duplicada', EOD: 'obras', EOP: 'obras', EOI: 'obras', PAV: 'pavimentada', IMP: 'terra', LEN: 'terra', PLA: 'planejada' };
const grupoR0 = (f) => GRUPO_R[f.properties.situacao] ?? (/obra/i.test(f.properties.situacaoNome ?? '') ? 'obras' : /duplic/i.test(f.properties.situacaoNome ?? '') ? 'duplicada' : /pavim/i.test(f.properties.situacaoNome ?? '') ? 'pavimentada' : /planej/i.test(f.properties.situacaoNome ?? '') ? 'planejada' : /travessia/i.test(f.properties.situacaoNome ?? '') ? null : 'terra');
// "Planejada" com estrada estadual por cima (estadualPorCima) existe: vira "estadual" (estrada que existe, mas não é federal).
const SIT_R = ['duplicada', 'pavimentada', 'obras', 'terra', 'estadual', 'planejada'];
const grupoR = (f) => { const g = grupoR0(f); return g === 'planejada' && /^(PAV|DUP|IMP|LEN|EOP|EOD)$/.test(f.properties.estadualPorCima ?? '') ? 'estadual' : g; };
const rodovias = Object.fromEntries(SIT_R.map((s) => [s, caminho(rod.features.filter((f) => grupoR(f) === s))]));
const rodoviasKmUF = somaKm(rod.features, grupoR);

// Cada BR: estados na ordem em que ela passa (encadeando a ponta de um estado com o começo do outro) e km em cada um.
// Só o eixo principal (o SNV também tem variantes e contornos, que repetiriam quilômetros).
const porBR = {};
for (const f of rod.features) {
  const p = f.properties; if (!p.br || grupoR(f) === 'planejada' || grupoR(f) === 'estadual' || grupoR(f) == null) continue;
  if (p.tipoTrecho && !/principal/i.test(p.tipoTrecho)) continue;
  const b = (porBR[String(Number(p.br))] ??= {}); const u = (b[p.uf] ??= { ini: Infinity, fim: -Infinity, pIni: null, pFim: null, km: 0 });
  const ps = partes(f.geometry); const primeiro = ps[0][0], ultimo = ps.at(-1).at(-1);
  if (p.kmInicial != null && p.kmInicial < u.ini) { u.ini = p.kmInicial; u.pIni = projetar(primeiro); }
  if (p.kmFinal != null && p.kmFinal > u.fim) { u.fim = p.kmFinal; u.pFim = projetar(ultimo); }
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const brs = {};
for (const [br, ufs] of Object.entries(porBR)) {
  const lista = Object.entries(ufs).filter(([, u]) => u.pIni && u.pFim).map(([uf, u]) => ({ uf, km: Math.round(u.fim), pIni: u.pIni, pFim: u.pFim }));
  if (!lista.length) continue;
  // Começo: o estado cujo início está mais longe do fim de todos os outros.
  const longe = (x) => Math.min(Infinity, ...lista.filter((y) => y !== x).map((y) => dist(x.pIni, y.pFim)));
  const ordem = [lista.reduce((m, x) => (longe(x) > longe(m) ? x : m))];
  const resto = new Set(lista.filter((x) => x !== ordem[0]));
  while (resto.size) { const at = ordem.at(-1); const prox = [...resto].reduce((m, x) => (dist(at.pFim, x.pIni) < dist(at.pFim, m.pIni) ? x : m)); ordem.push(prox); resto.delete(prox); }
  brs[br] = { ufs: ordem.map(({ uf, km }) => ({ uf, km })), km: ordem.reduce((s, x) => s + x.km, 0), d: caminho(rod.features.filter((f) => String(Number(f.properties.br)) === br && grupoR(f) !== 'planejada')) };
}

// ---------- hidrovias ----------
const hid = await ler('infraestrutura/brasil-hidrovias');
const hidrovias = { navegavel: caminho(hid.features.filter((f) => /^naveg[aá]vel$/i.test(f.properties.classificacao ?? ''))), sazonal: caminho(hid.features.filter((f) => /sazonal/i.test(f.properties.classificacao ?? ''))) };

// ---------- portos (os de carga: portos organizados, terminais privados, estações de transbordo) ----------
const por = await ler('infraestrutura/brasil-portos');
const TIPO_P = { 'Porto Organizado': 'organizado', 'Terminal de uso privado': 'privado', 'Estação de transbordo de cargas': 'transbordo' };
const portos = por.features.filter((f) => TIPO_P[f.properties.tipo] && f.properties.situacao !== 'Desativado').map((f) => { const [x, y] = projetar(f.geometry.coordinates); return { nome: f.properties.nome, tipo: TIPO_P[f.properties.tipo], uf: f.properties.uf, x: r1(x), y: r1(y) }; });

// ---------- aeroportos com voo comercial (posição da base do Ministério; passageiros da ANAC pelo código ICAO) ----------
const aer = await ler('infraestrutura/brasil-aerodromos');
const anac = await ler('transporte/brasil-aeroportos');
// Posição: primeiro a lista de aeródromos públicos da ANAC (atualizada todo mês), depois a base do Ministério (abril de 2024).
const URL_ANAC_AERODROMOS = 'https://sistemas.anac.gov.br/dadosabertos/Aerodromos/Aer%C3%B3dromos%20P%C3%BAblicos/Lista%20de%20aer%C3%B3dromos%20p%C3%BAblicos/AerodromosPublicos.csv';
// Nome curto do aeroporto ("Galeão", "Congonhas") e a cidade que ele serve, da lista da ANAC.
const nomes = {};
const tit = (t) => t.toLowerCase().replace(/(^|[\s/(-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\b(De|Da|Do|Dos|Das|E)\b/g, (m) => m.toLowerCase());
const apelido = (n) => { let x = n.split(' - ')[0].replace(/^AEROPORTO( INTERNACIONAL)?( DE)?\s*/i, ''); if (x.includes('/')) x = x.split('/').pop(); return x.trim() ? tit(x.trim()) : null; };
const pos = Object.fromEntries(aer.features.filter((f) => f.properties.codigo).map((f) => [f.properties.codigo, f.geometry.coordinates]));
try {
  const r = await fetch(URL_ANAC_AERODROMOS, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130 Safari/537.36' } });
  const linhas = new TextDecoder('latin1').decode(await r.arrayBuffer()).split(/\r?\n/);
  const cab = linhas.findIndex((l) => /^C.digo OACI;/.test(l)); const c = linhas[cab].split(';');
  const iLat = c.indexOf('LATGEOPOINT'), iLon = c.indexOf('LONGEOPOINT'), iNome = c.indexOf('Nome'), iServ = c.findIndex((x) => /^Munic.pio Servido$/.test(x));
  for (const l of linhas.slice(cab + 1)) {
    const v = l.split(';'); const lat = Number(v[iLat]), lon = Number(v[iLon]);
    if (v[0] && isFinite(lat) && isFinite(lon) && lat && lon) pos[v[0]] = [lon, lat];
    if (v[0]) nomes[v[0]] = { cidade: v[iServ] || null, apelido: apelido(v[iNome] ?? '') };
  }
} catch (e) { console.log(`Aviso: lista de aeródromos da ANAC não lida (${e.message}); uso só a base do Ministério.`); }
const ano = String(anac.anoCompleto);
const aeroportos = Object.entries(anac.aeroportos).map(([icao, a]) => {
  const pax = (a.anos?.[ano]?.pax ?? []).reduce((s, v) => s + (v ?? 0), 0);
  if (!pax || !pos[icao]) return null;
  const [x, y] = projetar(pos[icao]); return { icao, nome: a.nome, cidade: nomes[icao]?.cidade ?? null, apelido: nomes[icao]?.apelido ?? null, uf: a.uf, pax, x: r1(x), y: r1(y) };
}).filter(Boolean).sort((a, b) => b.pax - a.pax);
const semPosicao = Object.entries(anac.aeroportos).filter(([icao, a]) => (a.anos?.[ano]?.pax ?? []).some((v) => v) && !pos[icao]).map(([icao]) => icao);

const saida = {
  _explicacao: 'Mapa de linhas e pontos do tema Transporte, já no desenho do mapa dos estados (dados/geo/brasil-estados.json, mesma projeção). Gerado por scripts/transporte-mapas/preparar.mjs a partir dos arquivos de dados/infraestrutura/ e da ANAC; não edite à mão. Linhas simplificadas para a escala do país. km por estado somados pelo estado que a base dá a cada trecho. brs: estados na ordem em que cada BR passa (eixo principal, sem as planejadas) e km de cada um.',
  fontes: { ferrovias: fer.fonte, rodovias: rod.fonte, hidrovias: hid.fonte, portos: por.fonte, aerodromos: aer.fonte, anac: anac.fonte },
  anoAeroportos: Number(ano), largura: geo.largura, altura: geo.altura,
  ferrovias, ferroviasKmUF, concessoes, rodovias, rodoviasKmUF, brs, hidrovias, portos, aeroportos,
  aeroportosSemPosicao: semPosicao,
};
await writeFile(new URL('../../dados/transporte/brasil-mapa-transporte.json', import.meta.url), JSON.stringify(saida) + '\n');

// ---------- detalhe por estado (para quando o mapa aproxima um estado) ----------
// Linhas com bem menos simplificação (TOL_DETALHE), só as que passam pela caixa do estado com folga, num arquivo só:
// dados/transporte/brasil-mapa-detalhe.json → { UF: { caixa, trilhos: {situação: d}, estradas: {grupo: d}, rios: {…} } }.
// O site serve um pedaço por estado (/dados/brasil/transporte/detalhe/<UF>.json), baixado só quando a pessoa aproxima.
const TOL_DETALHE = 0.12;
const sigla = Object.fromEntries(geo.unidades.map((u) => [String(u.codigo), u.sigla]));
const detalhe = {};
for (const f of malha.features) {
  const uf = sigla[String(f.properties.codarea)]; if (!uf) continue;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const a of aneis(f.geometry)) for (const c of a) { const [x, y] = projetar(c); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const folga = Math.max(x1 - x0, y1 - y0) * 0.45 + 8;
  const cx = [x0 - folga, y0 - folga, x1 + folga, y1 + folga];
  detalhe[uf] = {
    caixa: [r1(x0), r1(y0), r1(x1), r1(y1)],
    trilhos: Object.fromEntries(SIT_F.map((st) => [st, caminho(fer.features.filter((g) => g.properties.situacao === st), TOL_DETALHE, cx)])),
    estradas: Object.fromEntries(SIT_R.map((st) => [st, caminho(rod.features.filter((g) => grupoR(g) === st), TOL_DETALHE, cx)])),
    rios: { navegavel: caminho(hid.features.filter((g) => /^naveg[aá]vel$/i.test(g.properties.classificacao ?? '')), TOL_DETALHE, cx) },
  };
}
const txtDet = JSON.stringify({ _explicacao: 'Traçados com mais detalhe por estado, para o mapa aproximado. Mesmas fontes e projeção de brasil-mapa-transporte.json.', tolerancia: TOL_DETALHE, estados: detalhe });
await writeFile(new URL('../../dados/transporte/brasil-mapa-detalhe.json', import.meta.url), txtDet + '\n');
console.log('Detalhe por estado:', Math.round(txtDet.length / 1024), 'KB; maior estado:', Object.entries(detalhe).map(([u, v]) => [u, JSON.stringify(v).length]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([u, n]) => u + ' ' + Math.round(n / 1024) + ' KB').join(', '));
const tam = JSON.stringify(saida).length;
console.log(`Pronto: ${(tam / 1024).toFixed(0)} KB; ${concessoes.length} concessões, ${Object.keys(brs).length} BRs, ${portos.length} portos, ${aeroportos.length} aeroportos (sem posição: ${semPosicao.join(', ') || 'nenhum'})`);
