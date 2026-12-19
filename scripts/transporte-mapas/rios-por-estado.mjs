// Soma os km de hidrovia navegável em cada estado (o arquivo do BIT não diz o estado de cada trecho).
// Cada pedaço de linha vai para o estado onde cai o seu ponto do meio (malha de estados do IBGE, a mesma de preparar.mjs).
// Lê: dados/infraestrutura/brasil-hidrovias.json. Gera: dados/transporte/brasil-hidrovias-km-uf.json.
// Rodar: node scripts/transporte-mapas/rios-por-estado.mjs (depois de bit.mjs). LEIA-ME nesta pasta.
import { readFile, writeFile } from 'node:fs/promises';

const ler = async (p) => JSON.parse(await readFile(new URL(`../../dados/${p}.json`, import.meta.url), 'utf8'));
const URL_MALHA = 'https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo+json&qualidade=minima&intrarregiao=UF';
const geo = await ler('geo/brasil-estados');
const hid = await ler('infraestrutura/brasil-hidrovias');
const malha = await (await fetch(URL_MALHA)).json();
const sigla = Object.fromEntries(geo.unidades.map((u) => [String(u.codigo), u.sigla]));
const aneis = (g) => (g.type === 'Polygon' ? g.coordinates : g.coordinates.flat());
const estados = malha.features.map((f) => ({ uf: sigla[String(f.properties.codarea)], aneis: aneis(f.geometry) })).filter((e) => e.uf);
const R = 6371.0088, rad = Math.PI / 180;
const km = ([a, b], [c, d]) => { const s = Math.sin(((d - b) * rad) / 2) ** 2 + Math.cos(b * rad) * Math.cos(d * rad) * Math.sin(((c - a) * rad) / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(s)); };
const dentro = ([x, y], anel) => { let d = false; for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) { const [xi, yi] = anel[i], [xj, yj] = anel[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d; } return d; };
const ufDe = (p) => estados.find((e) => e.aneis.reduce((n, a) => n + (dentro(p, a) ? 1 : 0), 0) % 2 === 1)?.uf ?? null;
// Rio que é divisa cai fora da malha simplificada: vai para o estado com o contorno mais perto, se estiver a até 30 km.
const maisPerto = (p) => { let m = null, dm = Infinity; for (const e of estados) for (const a of e.aneis) for (let i = 0; i < a.length; i += 2) { const d = km(p, a[i]); if (d < dm) { dm = d; m = e.uf; } } return dm <= 30 ? m : null; };
const partes = (g) => (g.type === 'LineString' ? [g.coordinates] : g.coordinates);
const soma = {}; let fora = 0, total = 0; const foraRio = {};
for (const f of hid.features) {
  if (!/^naveg[aá]vel$/i.test(f.properties.classificacao ?? '')) continue;
  for (const linha of partes(f.geometry)) for (let i = 1; i < linha.length; i++) {
    const a = linha[i - 1], b = linha[i], k = km(a, b); total += k;
    const meio = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const uf = ufDe(meio) ?? maisPerto(meio);
    if (uf) soma[uf] = (soma[uf] ?? 0) + k; else { fora += k; const n = f.properties.rio ?? f.properties.nome; foraRio[n] = (foraRio[n] ?? 0) + k; }
  }
}
const kmUF = Object.fromEntries(Object.entries(soma).map(([u, v]) => [u, Math.round(v * 10) / 10]).sort((x, y) => y[1] - x[1]));
await writeFile(new URL('../../dados/transporte/brasil-hidrovias-km-uf.json', import.meta.url), JSON.stringify({
  _explicacao: 'Km de hidrovia navegável (classificação "Navegável" do BIT) em cada estado, pelo ponto do meio de cada pedaço de linha. Estado sem hidrovia navegável não aparece (= 0 km, não "sem dado"). Rio que é divisa e cai fora da malha simplificada vai para o estado com o contorno mais perto (até 30 km). "foraDosEstados" = o que sobra (mar, fora do país).',
  fonte: hid.fonte, malha: 'IBGE, malha de estados (API de malhas v3, qualidade mínima)', calculadoEm: new Date().toISOString().slice(0, 10),
  kmTotal: Math.round(total), foraDosEstados: Math.round(fora), kmUF,
}, null, 1) + '\n');
console.log('Fora dos estados, por rio:', Object.entries(foraRio).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, v]) => `${n} ${Math.round(v)}`).join(', '));
console.log('Pronto:', Math.round(total), 'km navegáveis;', Math.round(fora), 'km fora dos estados;', Object.entries(kmUF).slice(0, 6).map(([u, v]) => `${u} ${Math.round(v)}`).join(', '));
