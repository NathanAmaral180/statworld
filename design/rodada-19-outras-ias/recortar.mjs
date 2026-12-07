// Recorta os 3 objetos de cada imagem (fundo de papel claro) e tira o fundo. Uso: node recortar.mjs <entrada.jpg> <pasta-saida> <prefixo>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('C:/Users/Nathan/Desktop/projeto/statworld/package.json');
const sharp = require('sharp');
const [ent, saida, pre] = process.argv.slice(2);
fs.mkdirSync(saida, { recursive: true });
const { data, info } = await sharp(ent).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
// Cor do fundo: mediana de uma faixa da borda.
const amostra = [];
for (let x = 0; x < W; x += 7) for (const y of [10, 20, H - 20]) { const i = (y * W + x) * 3; amostra.push([data[i], data[i + 1], data[i + 2]]); }
const med = [0, 1, 2].map((c) => amostra.map((p) => p[c]).sort((a, b) => a - b)[amostra.length >> 1]);
const dist = (i) => Math.hypot(data[i] - med[0], data[i + 1] - med[1], data[i + 2] - med[2]);
const A0 = 22, A1 = 60; // abaixo de A0 = fundo; acima de A1 = desenho; entre = transição suave
const alfa = new Uint8Array(W * H);
for (let p = 0; p < W * H; p++) { const d = dist(p * 3); alfa[p] = d <= A0 ? 0 : d >= A1 ? 255 : Math.round(((d - A0) / (A1 - A0)) * 255); }
const forte = Uint8Array.from(alfa, (a) => (a === 255 ? 1 : 0));
// Só é fundo o que é claro E está ligado à borda da imagem.
const fundo = new Uint8Array(W * H); const pilha = [];
for (let x = 0; x < W; x++) pilha.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) pilha.push(y * W, y * W + W - 1);
while (pilha.length) { const p = pilha.pop(); if (fundo[p] || alfa[p] === 255) continue; fundo[p] = 1; const x = p % W; if (x > 0) pilha.push(p - 1); if (x < W - 1) pilha.push(p + 1); if (p >= W) pilha.push(p - W); if (p < W * (H - 1)) pilha.push(p + W); }
for (let p = 0; p < W * H; p++) if (!fundo[p]) alfa[p] = 255;
// Colunas com desenho (ignora sujeirinhas: precisa de pelo menos 6 pixels fortes na coluna).
const col = new Array(W).fill(0);
for (let x = 0; x < W; x++) { let n = 0; for (let y = 0; y < H; y++) if (forte[y * W + x]) n++; col[x] = n >= 6; }
const faixas = []; let ini = -1, vazio = 0;
for (let x = 0; x <= W; x++) {
  if (x < W && col[x]) { if (ini < 0) ini = x; vazio = 0; }
  else if (ini >= 0) { vazio++; if (vazio > 25 || x === W) { faixas.push([ini, x - vazio]); ini = -1; vazio = 0; } }
}
const grandes = faixas.filter(([a, b]) => b - a > 80);
console.log(pre, 'fundo', med, 'objetos', grandes);
const nomes = ['milho', 'laranja', 'lata'];
const rgba = Buffer.alloc(W * H * 4);
for (let p = 0; p < W * H; p++) { rgba[p * 4] = data[p * 3]; rgba[p * 4 + 1] = data[p * 3 + 1]; rgba[p * 4 + 2] = data[p * 3 + 2]; rgba[p * 4 + 3] = alfa[p]; }
for (let k = 0; k < grandes.length && k < 3; k++) {
  const [x0, x1] = grandes[k];
  let y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) { let n = 0; for (let x = x0; x <= x1; x++) n += forte[y * W + x]; if (n >= 6) { if (y < y0) y0 = y; if (y > y1) y1 = y; } }
  const m = 12, L = Math.max(0, x0 - m), T = Math.max(0, y0 - m), w = Math.min(W, x1 + m) - L, h = Math.min(H, y1 + m) - T;
  const lado = Math.max(w, h);
  const quad = await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).extract({ left: L, top: T, width: w, height: h }).extend({ top: Math.floor((lado - h) / 2), bottom: Math.ceil((lado - h) / 2), left: Math.floor((lado - w) / 2), right: Math.ceil((lado - w) / 2), background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  for (const n of [240, 48]) await sharp(quad).resize(n, n).webp({ quality: 88, alphaQuality: 92 }).toFile(`${saida}/${pre}-${nomes[k]}-${n}.webp`);
}
