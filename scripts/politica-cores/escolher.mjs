// Escolhe a cor (matiz) de cada partido para o tema Política, pela regra da folha de cores do design da rodada 8.
// Entrada: as cores medidas nos logos oficiais (lista CORES abaixo, a principal primeiro) e o tamanho das bancadas.
// Saída: o matiz de cada partido, para copiar em src/config/temas/politica.json (partidos.lista.<sigla>.h).
// Rodar: node scripts/politica-cores/escolher.mjs   (ver LEIA-ME.md)

// Cores medidas pixel a pixel nos logos oficiais (Wikimedia Commons), 11 dez 2026. A primeira é a principal.
const CORES = {
  PL: [['azul', '#004f9f'], ['amarelo', '#ffd500'], ['verde', '#009640']],
  PT: [['vermelho', '#e4142c']],
  PSD: [['azul', '#043f88'], ['amarelo', '#fdb913'], ['verde', '#7fc342']],
  'UNIÃO': [['azul', '#254aa5'], ['azul-claro', '#33bdf2'], ['amarelo', '#fbc707']],
  PP: [['azul-claro', '#43b8ea'], ['azul-escuro', '#134472']],
  REPUBLICANOS: [['azul', '#0061ab'], ['verde', '#009f44'], ['amarelo', '#fdc400']],
  MDB: [['verde', '#079233'], ['amarelo', '#ffd700']],
  PODE: [['azul', '#478ecc'], ['verde', '#27b34a']],
  PSB: [['vermelho', '#e21f26']],
  PSOL: [['roxo', '#68008e']],
};
// Deputados federais eleitos em 2026 (dados/politica/brasil-eleicoes-2026.json): pesa quanto cada partido pode mudar.
// Só os 10 maiores ganham cor (o design pede no máximo 10); os outros ficam em cinza.
const PESO = { PL: 120, PT: 70, PSD: 43, 'UNIÃO': 43, PP: 41, REPUBLICANOS: 41, MDB: 36, PODE: 26, PSB: 15, PSOL: 14 };
const MIN = 25; // graus entre dois partidos
const CUSTO_OUTRA_COR = 30; // usar uma cor do logo que não é a principal "custa" como mudar 30°

const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
function matiz(hex) { // OKLCH
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16)));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
}
const dist = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
// Pares a menos de MIN graus se afastam igualmente (regra do design: "os dois mudam o mesmo tanto").
function afastar(hs) {
  const h = [...hs];
  for (let it = 0; it < 400; it++) {
    let mudou = false;
    for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) {
      const d = dist(h[i], h[j]);
      if (d < MIN - 0.01) {
        const falta = (MIN - d) / 2, sentido = ((h[j] - h[i] + 540) % 360) - 180 >= 0 ? 1 : -1;
        h[i] = (h[i] - sentido * falta + 360) % 360; h[j] = (h[j] + sentido * falta + 360) % 360; mudou = true;
      }
    }
    if (!mudou) return h;
  }
  return null;
}
// Testa todas as combinações de cores do logo e fica com a que muda menos (pesada pela bancada).
const ps = Object.keys(PESO);
const ops = ps.map((p) => CORES[p].map(([n, hx], i) => ({ n, hx, h: matiz(hx), pen: i ? CUSTO_OUTRA_COR : 0 })));
const total = ops.reduce((s, o) => s * o.length, 1);
let melhor = null;
for (let k = 0; k < total; k++) {
  let r = k;
  const esc = ops.map((o) => { const e = o[r % o.length]; r = Math.floor(r / o.length); return e; });
  const h = afastar(esc.map((e) => e.h));
  if (!h) continue;
  const custo = ps.reduce((s, p, i) => s + PESO[p] * (dist(h[i], esc[i].h) + esc[i].pen), 0);
  if (!melhor || custo < melhor.custo) melhor = { custo, esc, h };
}
ps.forEach((p, i) => {
  const e = melhor.esc[i];
  console.log(`${p.padEnd(13)} h: ${Math.round(melhor.h[i])}   (${e.n} ${e.hx}, ${Math.round(e.h)}°${e.pen ? ', não é a cor principal' : ''})`);
});
