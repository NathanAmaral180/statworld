// StatWorld · padrão de ícones "Caderno de campo" · rodada 17
// Grade 64×64. Luz do alto à esquerda. Cada peça:
//   d     forma (path)                t  cor: chave de "cores" ou cor direta; sufixo .e escuro, .m médio, .c claro
//   sh    força da sombra (padrão 1; 0 = sem)    hl:false sem luz    ol:false sem contorno
//   linha traço de detalhe (w = espessura)       brilho: reflexo branco (só no grande)
//   det   some no pequeno                         mini: linha que fica no pequeno
//   tr    transform                               clip: índice da peça que recorta esta
//   ref   repete a luz/sombra (luz:1) e/ou o contorno (contorno:1) da peça de índice ref, por cima das texturas
//   atras contorno por trás (para formas feitas de várias partes, como cachos)

(function () {
  const r = n => Math.round(n * 100) / 100;
  const C = (cx, cy, k) => `M${r(cx - k)} ${r(cy)}a${k} ${k} 0 1 1 ${r(2 * k)} 0a${k} ${k} 0 1 1 ${r(-2 * k)} 0Z`;
  const E = (cx, cy, rx, ry) => `M${r(cx - rx)} ${r(cy)}a${rx} ${ry} 0 1 1 ${r(2 * rx)} 0a${rx} ${ry} 0 1 1 ${r(-2 * rx)} 0Z`;
  const ponto = (x, y) => `M${r(x)} ${r(y)}h.01`;
  let semente = 7;
  const acaso = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  // pontinhos espalhados (poros, textura) dentro de um círculo
  const poros = (cx, cy, raio, n) => { let s = ''; for (let i = 0; i < n; i++) { const a = acaso() * Math.PI * 2, d = Math.sqrt(acaso()) * raio; s += ponto(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } return s; };
  // grãos do milho: grade de ovais com fileiras desencontradas
  const graos = () => { let s = ''; let lin = 0; for (let y = 7; y <= 50; y += 3.9, lin++) for (let x = 19 + (lin % 2) * 2.1; x <= 45; x += 4.2) s += E(x, y, 1.85, 1.6); return s; };
  // pelos (soja, pêssego): tracinhos saindo de círculos
  const pelos = (circs, passo, compr) => { let s = ''; for (const [cx, cy, k] of circs) for (let a = 0; a < 360; a += passo) { const t = (a + acaso() * 12) * Math.PI / 180; s += `M${r(cx + Math.cos(t) * k)} ${r(cy + Math.sin(t) * k)}l${r(Math.cos(t + .5) * compr)} ${r(Math.sin(t + .5) * compr)}`; } return s; };
  // roda: pneu + aro + cubo
  const roda = (cx, cy, k, aro = 'aro') => [
    { d: C(cx, cy, k), t: 'pneu', sh: .5, hl: false },
    { d: C(cx, cy, k * .5), t: aro, sh: .4, hl: false },
    { d: C(cx, cy, k * .16), t: 'pneu', sh: 0, hl: false, ol: false, det: 1 },
  ];
  // estrela de sépalas finas (tomate), achatada porque é vista de frente
  const estrela = (cx, cy, n, ro, ri, achata) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n; const k = i % 2 ? ri : ro; s += (i ? 'L' : 'M') + r(cx + Math.cos(a) * k) + ' ' + r(cy + Math.sin(a) * k * achata); } return s + 'Z'; };

  const VIDRO = 'oklch(0.88 0.04 230)', PNEU = '#2A2D33', ARO = 'oklch(0.86 0.01 250)', FAROL = 'oklch(0.92 0.12 92)';
  const FOLHA = '#5E9437', TALO = '#6B4A2E';

  const ICONES = [
    // ───────── AGRO ─────────
    { id: 'milho', nome: 'Milho', grupo: 'Agro', cores: { main: 'var(--p-milho)', folha: '#6F9A3B', seda: '#B88A4A' }, partes: [
      { d: 'M32 5C39.5 5 43 15 43 28C43 41 38.5 50 32 50C25.5 50 21 41 21 28C21 15 24.5 5 32 5Z', hl: false, sh: 0 },
      { d: graos(), clip: 0, t: 'main.c', sh: 0, hl: false, ol: false, det: 1 },
      { ref: 0, luz: 1, contorno: 1 },
      { d: 'M32 5.5C31 2.5 28.5 1 26 1.5M32 5.5C33 2.5 35.5 1 38 1.5M32 5.5V1', linha: 1, t: 'seda', w: .8, det: 1 },
      { d: 'M31 60C22 54 15.5 44 15 30C20 37 26 42.5 32 45.5Z', t: 'folha' },
      { d: 'M33 60C42 54 48.5 44 49 30C44 37 38 42.5 32 45.5Z', t: 'folha' },
      { d: 'M30 57C24 52 19.5 45 17.5 36M34 57C40 52 44.5 45 46.5 36M26.5 54C22 50 19 45 17 40M37.5 54C42 50 45 45 47 40', linha: 1, t: 'folha.e', w: .6, det: 1 },
    ]},
    { id: 'soja', nome: 'Soja', grupo: 'Agro', cores: { main: 'var(--p-soja)' }, partes: [
      { d: 'M15.5 48.5L10 54', linha: 1, t: 'main.e', w: 2, mini: 1 },
      { d: C(20, 43.5, 8.4) + C(31.5, 32, 8.8) + C(43, 20.5, 8.4) + 'M14.5 45L40 14.5L49 23.5L22 49.5ZM46 15L53 9L50.5 19Z', atras: 1 },
      { d: pelos([[20, 43.5, 8.4], [31.5, 32, 8.8], [43, 20.5, 8.4]], 22, 1.7), linha: 1, t: 'main.e', w: .55, det: 1 },
      { d: 'M20 40C21 38.5 23 38 24 38.5M31.5 28.5C32.5 27 34.5 26.5 35.5 27M43 17C44 15.5 46 15 47 15.5', linha: 1, t: 'main.c', w: 1, det: 1 },
    ]},
    { id: 'cafe', nome: 'Café', grupo: 'Agro', cores: { main: 'var(--p-cafe)', vinco: '#2B1C14' }, partes: [
      { d: 'M31 24a11 15 0 1 0 22 0a11 15 0 1 0-22 0Z', tr: 'rotate(30 42 24)', t: 'main.m' },
      { d: 'M42 10.5C38 16 46 20 42 24C38 28 46 32 42 37.5', tr: 'rotate(30 42 24)', linha: 1, t: 'vinco', w: 1.3, det: 1 },
      { d: 'M14 36a14 19 0 1 0 28 0a14 19 0 1 0-28 0Z', tr: 'rotate(30 28 36)' },
      { d: 'M28 18C23 24.5 33 29.5 28 36C23 42.5 33 47.5 28 54', tr: 'rotate(30 28 36)', linha: 1, t: 'vinco', w: 1.8, mini: 1 },
      { d: 'M19.5 28C20.5 24.5 22.5 22 25 20.5', linha: 1, brilho: 1, w: 1.4 },
    ]},
    { id: 'roma', nome: 'Romã', grupo: 'Agro', cores: { main: 'oklch(0.47 0.15 8)', coroa: 'oklch(0.40 0.12 10)' }, partes: [
      { d: 'M32 19C43.5 19 52 27 52 38.5C52 50 43 58 32 58C21 58 12 50 12 38.5C12 27 20.5 19 32 19Z' },
      { d: 'M20 26C17 33 17 44 21 52M44 26C47 33 47 44 43 52M32 21V56', linha: 1, t: 'main.e', w: .6, det: 1 },
      { d: 'M24.5 22L21.5 9.5L27.5 14.5L29.5 6.5L32.6 14L35.8 6.8L37.4 14.6L43 10L40 22.3C35.5 20.8 29 20.6 24.5 22Z', t: 'coroa', sh: .5 },
      { d: 'M27.5 20.5L27.5 16M32.5 20L32.6 15.5M37 20.5L37.3 16', linha: 1, t: 'coroa.e', w: .8, det: 1 },
      { d: 'M18.5 33C19.5 29 22 26 25.5 24.5', linha: 1, brilho: 1, w: 1.6 },
    ]},
    { id: 'maca', nome: 'Maçã', grupo: 'Agro', cores: { main: 'oklch(0.61 0.20 30)', folha: FOLHA, talo: TALO }, partes: [
      { d: 'M31.5 21C31.5 15 32.5 10.5 35.5 6.5', linha: 1, t: 'talo', w: 2.4, mini: 1 },
      { d: 'M32 20.5C27.5 16 18.5 15.5 14 21.5C9 28.5 11.5 41 17.5 49.5C21.5 55.5 26.5 57.5 32 54.5C37.5 57.5 42.5 55.5 46.5 49.5C52.5 41 55 28.5 50 21.5C45.5 15.5 36.5 16 32 20.5Z' },
      { d: poros(34, 38, 15, 22), clip: 1, linha: 1, t: 'main.c', w: .9, det: 1 },
      { d: 'M34.5 13C38 7.5 45 5.5 50.5 7C48 12.5 41 15.5 34.5 13Z', t: 'folha', sh: .5 },
      { d: 'M35.5 12.5C40 10.5 44 9 48.5 8', linha: 1, t: 'folha.e', w: .7, det: 1 },
      { d: 'M17.5 30C18 26.5 20 23.5 23 22', linha: 1, brilho: 1, w: 1.6 },
    ]},
    { id: 'pessego', nome: 'Pêssego', grupo: 'Agro', cores: { main: 'oklch(0.80 0.11 62)', rubor: 'oklch(0.67 0.16 32)', folha: FOLHA }, partes: [
      { d: 'M31 17C27.5 12.5 22 11 17.5 12.5C20.5 16.5 26 18 31 17Z', t: 'folha', sh: .5 },
      { d: 'M32 17C44.5 17 52.5 26 52.5 38C52.5 49.5 43.5 57.5 32 57.5C20.5 57.5 11.5 49.5 11.5 38C11.5 26 19.5 17 32 17Z', sh: .8 },
      { d: 'M33 17.5C45 18.5 52.5 27 52.5 38C52.5 49.5 43.5 57.5 32.5 57.5C38.5 47.5 39.5 31 33 17.5Z', t: 'rubor', ol: false, hl: false, op: .85 },
      { d: 'M32.5 17.5C27 26 25.5 39 30.5 55', linha: 1, t: 'rubor.e', w: 1.3, mini: 1 },
      { d: 'M33 17C35 10.5 41.5 6.5 48.5 7C46.5 13.5 40 17.5 33 17Z', t: 'folha', sh: .5 },
      { d: 'M34 16.5C38.5 13 42.5 10.5 46.5 8.5', linha: 1, t: 'folha.e', w: .6, det: 1 },
      { d: 'M17 32C18 27.5 20.5 24.5 24 22.5', linha: 1, brilho: 1, w: 2.2, op: .45 },
    ]},
    { id: 'caqui', nome: 'Caqui', grupo: 'Agro', cores: { main: 'oklch(0.74 0.16 66)', folha: '#55752F', talo: '#5B4330' }, partes: [
      { d: 'M8.5 39.5C8.5 30.5 17 26.5 32 26.5C47 26.5 55.5 30.5 55.5 39.5C55.5 50.5 46 57 32 57C18 57 8.5 50.5 8.5 39.5Z' },
      { d: 'M20.5 28.5C17.5 34 17.5 45 20.5 52M43.5 28.5C46.5 34 46.5 45 43.5 52', linha: 1, t: 'main.e', w: .9, mini: 0, det: 1 },
      { d: 'M32 28C24.5 21.5 14 21.5 9.5 25.5C14 31 24.5 32 32 28ZM32 28C39.5 21.5 50 21.5 54.5 25.5C50 31 39.5 32 32 28Z', t: 'folha', sh: .5 },
      { d: 'M32 28.5C29.5 34 23.5 37 16.5 36.5C19 30.5 25 28 32 28.5ZM32 28.5C34.5 34 40.5 37 47.5 36.5C45 30.5 39 28 32 28.5Z', t: 'folha.m', sh: .5 },
      { d: 'M31.5 28C27 25.5 19 24.5 13.5 25.8M32.5 28C37 25.5 45 24.5 50.5 25.8', linha: 1, t: 'folha.e', w: .6, det: 1 },
      { d: 'M29.8 29V20.5C29.8 19.4 30.8 18.8 32 18.8C33.2 18.8 34.2 19.4 34.2 20.5V29Z', t: 'talo', sh: 0, hl: false },
      { d: 'M14 40C14.5 36.5 16.5 34 19 33', linha: 1, brilho: 1, w: 1.8 },
    ]},
    { id: 'tomate', nome: 'Tomate', grupo: 'Agro', comparar: 1, cores: { main: 'oklch(0.57 0.21 33)', folha: '#3F7D2E' }, partes: [
      { d: 'M32 20.5C44.5 20.5 53 28 53 38.5C53 49.5 44 57.5 32 57.5C20 57.5 11 49.5 11 38.5C11 28 19.5 20.5 32 20.5Z' },
      { d: 'M24 22.5C22.5 25 22 28 22.5 30.5M40 22.5C41.5 25 42 28 41.5 30.5', linha: 1, t: 'main.e', w: .9, det: 1 },
      { d: estrela(32, 22.5, 6, 12, 2.4, .5), t: 'folha', sh: 0 },
      { d: 'M32 22V16.5C32 15 33 14 34.5 13.5', linha: 1, t: 'folha', w: 2.2, mini: 1 },
      { d: 'M16 34C17 30.5 19.5 27.5 22.5 26', linha: 1, brilho: 1, w: 1.8 },
    ]},
    { id: 'cenoura', nome: 'Cenoura', grupo: 'Agro', cores: { main: 'oklch(0.69 0.17 48)', folha: '#5E9A3A' }, partes: [
      { d: 'M45 16C44 9 46.5 4.5 50.5 2.5C51.5 7.5 50 12 45 16ZM47 18C51 12.5 56.5 10.5 61 12C58.5 16.5 53 19 47 18ZM46 17C49.5 10 53.5 6.5 58 5.5C57.5 10.5 53 15 46 17Z', t: 'folha', sh: .5 },
      { d: 'M46.5 15C47.5 10 49 7 50.5 4M48 17.5C52 15 56 13 60 12.5M47 16.5C50 12 53.5 9 57.5 6.5', linha: 1, t: 'folha.e', w: .6, det: 1 },
      { d: 'M38.5 14C44 10 52.5 13.5 52 22.5L16 55.5C13.5 57.5 10.5 54.5 12.5 52Z' },
      { d: 'M40.5 27.5L44.5 31M33 35L36.5 38.5M26.5 42L29.5 45M21 48L23 50M44.5 19.5L48 23M38 24.5L39.5 26M30.5 32L32 33.5M24 39.5L25.3 40.8', linha: 1, t: 'main.e', w: .8, det: 1 },
      { d: 'M37 18.5L20 45', linha: 1, brilho: 1, w: 1.3, op: .5 },
    ]},
    { id: 'banana', nome: 'Banana', grupo: 'Agro', cores: { main: 'var(--p-banana)', ponta: '#5A4630' }, partes: [
      { d: 'M22 12C27 26 38 36 54 39C58 39.5 59.5 36 56.5 35C42 31 34 23 30.5 11Z', t: 'main.m' },
      { d: 'M18 14C20 31 29 44 47 50C51 51.5 53 48 50.5 46.5C36 40 29 29 26.5 13Z' },
      { d: 'M14 16C10 34 18 50 36 57C40 58.5 42 55.5 39.5 53.5C26 46 21 32 23 17Z' },
      { d: 'M17.5 22C16.5 34 22 45 33 52.5M22 18C23 30 29 40 41 47M26 15C29 24 36 31 48 36', linha: 1, t: 'main.e', w: .6, det: 1 },
      { d: 'M12.5 17.5L15.5 7L28.5 9L25.5 16.5Z', t: 'ponta', sh: .5 },
      { d: 'M56.6 37.2l1.8-1.6M50.7 48.4l1.8-1.6M39.7 55.5l1.7-1.8', linha: 1, t: 'ponta', w: 2.4, det: 1 },
      { d: 'M15.5 25C15 33 18 41 23.5 47', linha: 1, brilho: 1, w: 1.3, op: .6 },
    ]},
    { id: 'laranja', nome: 'Laranja', grupo: 'Agro', cores: { main: 'var(--p-laranja)', folha: '#4F8A33', calice: '#3F6B2A' }, partes: [
      { d: 'M32 17C43 17 52 25.5 52 37.5C52 49 43 57.5 32 57.5C21 57.5 12 49 12 37.5C12 25.5 21 17 32 17Z' },
      { d: poros(32, 37.5, 19, 70), linha: 1, t: 'main.e', w: 1.1, det: 1, op: .7 },
      { d: 'M30 18.5L32 15.5L34 18.5L32 20Z', t: 'calice', sh: 0, hl: false },
      { d: 'M33.5 16.5C37.5 9.5 45.5 7 52 9C48.5 15.5 41 18.5 33.5 16.5Z', t: 'folha', sh: .5 },
      { d: 'M35 16C40 13 45 11 50 9.7M40 13.7L41 11.3M44.5 11.8L45.3 9.7', linha: 1, t: 'folha.e', w: .6, det: 1 },
      { d: 'M17 33C18 28.5 21 25 25 23', linha: 1, brilho: 1, w: 1.8 },
    ]},
    { id: 'limao', nome: 'Limão', grupo: 'Agro', cores: { main: 'oklch(0.72 0.17 130)', folha: '#3F7A2E' }, partes: [
      { d: 'M51 21.5C52.5 15 57 11 62 10.5C61 17 57 21 51 21.5Z', t: 'folha', sh: .5 },
      { d: 'M6 36C8.5 34.5 10 32.5 12 30C16 23.5 23.5 21 32 21C40.5 21 48 23.5 52 30C54 32.5 55.5 34.5 58 36C55.5 37.5 54 39.5 52 42C48 48.5 40.5 51 32 51C23.5 51 16 48.5 12 42C10 39.5 8.5 37.5 6 36Z', tr: 'rotate(-28 32 36)' },
      { d: poros(32, 36, 14, 45), tr: 'rotate(-28 32 36)', linha: 1, t: 'main.e', w: 1, det: 1, op: .7 },
      { d: 'M14 41C15 36 18.5 31.5 23.5 28.5', linha: 1, brilho: 1, w: 1.8 },
    ]},
    { id: 'tangerina', nome: 'Tangerina', grupo: 'Agro', cores: { main: 'oklch(0.69 0.19 42)', folha: '#4F8A33', gomo: 'oklch(0.80 0.14 58)' }, partes: [
      { d: 'M22 25.5C22.5 21.5 25 19.5 27 19.5C29 19.5 31.5 21.5 32 25.5Z' },
      { d: 'M27 24C39 24 46 30.5 46 39.5C46 48.5 38.5 54.5 27 54.5C15.5 54.5 8 48.5 8 39.5C8 30.5 15 24 27 24Z' },
      { d: 'M17 27C13.5 32.5 13.5 46 17.5 52M37 27C40.5 32.5 40.5 46 36.5 52M27 25V54', linha: 1, t: 'main.e', w: .9, det: 1 },
      { d: poros(27, 39.5, 15, 30), linha: 1, t: 'main.e', w: .9, det: 1, op: .55 },
      { d: 'M27.5 20C29.5 14 34.5 11 40 11.5C38 17 33.5 20 27.5 20Z', t: 'folha', sh: .5 },
      { d: 'M49 30C55.5 31.5 59.5 38.5 58.5 46C58 50.5 54.5 52.5 51.5 50.5C48.5 45 47.5 37 49 30Z', t: 'gomo', sh: .7 },
      { d: 'M50.5 33C52.5 38 53.5 43 53 49M51.5 41l2-.5M51.8 45l2-.4', linha: 1, t: 'gomo.e', w: .7, det: 1 },
      { d: 'M12.5 36C13.5 32 16 29 19.5 27.5', linha: 1, brilho: 1, w: 1.8 },
    ]},
    { id: 'gado', nome: 'Gado', grupo: 'Agro', cores: { main: 'var(--p-gado)', chifre: 'oklch(0.93 0.03 85)', focinho: 'oklch(0.82 0.06 40)' }, partes: [
      { d: 'M22.5 21C15.5 20.5 10 16 9 8.5C13.5 12 18.5 13.5 24.5 14.5ZM41.5 21C48.5 20.5 54 16 55 8.5C50.5 12 45.5 13.5 39.5 14.5Z', t: 'chifre', sh: .6 },
      { d: 'M22 24.5C16 23.5 9.5 25 7 29.5C12 32.5 18 32 22.5 29.5ZM42 24.5C48 23.5 54.5 25 57 29.5C52 32.5 46 32 41.5 29.5Z', t: 'main.m', sh: .6 },
      { d: 'M20 27C16 27 12.5 28 10.5 29.5M44 27C48 27 51.5 28 53.5 29.5', linha: 1, t: 'main.e', w: 1, det: 1 },
      { d: 'M22.5 17C27 13.5 37 13.5 41.5 17C44 25 43.5 35 41.5 43C40 51 36.5 56 32 56C27.5 56 24 51 22.5 43C20.5 35 20 25 22.5 17Z' },
      { d: 'M27 22l1 2.5M30 21l.6 2.6M34 21l-.6 2.6M37 22l-1 2.5M26 38l1.5 1M38 38l-1.5 1M29 36l.6 1.4M35 36l-.6 1.4', linha: 1, t: 'main.e', w: .6, det: 1 },
      { d: 'M28 17.5C29.5 20 31 20 32 17.5C33 20 34.5 20 36 17.5', linha: 1, t: 'main.e', w: 1, det: 1 },
      { d: 'M32 41C38 41 41.5 44.5 41.5 48.5C41.5 53 37.5 56.5 32 56.5C26.5 56.5 22.5 53 22.5 48.5C22.5 44.5 26 41 32 41Z', t: 'focinho', sh: .6 },
      { d: 'M28.5 49h.01M35.5 49h.01', linha: 1, t: '#3A2620', w: 2.6, det: 1 },
      { d: 'M26.5 31h.01M37.5 31h.01', linha: 1, t: '#1E1A18', w: 2.8, det: 1 },
    ]},
    { id: 'frango', nome: 'Frango', grupo: 'Agro', cores: { main: 'var(--p-frango)', crista: 'oklch(0.58 0.20 27)', bico: 'oklch(0.78 0.15 72)' }, partes: [
      { d: 'M29 50L28 59M28 59L24.5 60.5M28 59L31.5 60.5M38 50L39 59M39 59L35.5 60.5M39 59L42.5 60.5', linha: 1, t: 'bico', w: 1.9, mini: 1 },
      { d: 'M44 31C45 22 50 16 57 14C58.5 20 57.5 27 53.5 32Z', t: 'main.m' },
      { d: 'M47 28C49 23 52 19.5 56 17M49.5 30C52 26 54 23 57 21', linha: 1, t: 'main.e', w: .6, det: 1 },
      { d: 'M21 31C18.5 22.5 22 14 29.5 14C36 14 38.5 20.5 37 27C41.5 30 48 30.5 55 28C56.5 39 50.5 50.5 39.5 53C31 55 22 51.5 19.5 43C18.5 39 19.3 34.5 21 31Z' },
      { d: 'M24 44c1.5 1.5 3.5 1.5 5 0M30 47c1.5 1.5 3.5 1.5 5 0M36 46c1.5 1.5 3.5 1.5 5 0M42 43c1.5 1.5 3.5 1.5 5 0M26 40c1.5 1.5 3.5 1.5 5 0', linha: 1, t: 'main.e', w: .6, det: 1 },
      { d: 'M23.5 15C23 11 25.5 9.5 27.5 11.5C28 8 31.5 7.5 32.5 10.5C34.5 9.5 36.5 11.5 35 14.5C31.5 13 27 13.5 23.5 15Z', t: 'crista', sh: .5 },
      { d: 'M21.5 19L14.5 21.5L21 23.5Z', t: 'bico', sh: 0, hl: false },
      { d: 'M21.5 23.5C20.5 27.5 22.5 29.5 24.5 27.5C25 26 24.5 24.5 23.5 23.5Z', t: 'crista', sh: 0, hl: false },
      { d: 'M27 19.5h.01', linha: 1, t: '#1E1A18', w: 2.6, det: 1 },
      { d: 'M29 36C34.5 31.5 44.5 32 49 38C44 43.5 34.5 44.5 29 36Z', t: 'main.m', sh: .6 },
      { d: 'M33 37.5C37 38.5 41 38.5 45 38M35 40.5C38.5 41.5 42 41.3 45 40.5', linha: 1, t: 'main.e', w: .7, det: 1 },
    ]},
    // comparação: uva, açaí, fava, feijão
    { id: 'uva', nome: 'Uva', grupo: 'Agro', comparar: 1, cores: { main: 'var(--p-uva)', folha: FOLHA, talo: TALO }, partes: [
      { d: 'M31.5 19C31.5 13.5 33.5 10 37 8', linha: 1, t: 'talo', w: 2, mini: 1 },
      { d: 'M35 14C37 8 45 5.5 51 8.5C53 12.5 49.5 17.5 44 17.5C40.5 18.5 37 17 35 14Z', t: 'folha', sh: .5 },
      { d: 'M37 13.5C41 11.5 45 10 49 9.5M43 11l-.5 3', linha: 1, t: 'folha.e', w: .6, det: 1 },
      ...[[21, 25.5], [32, 24], [43, 25.5], [26.5, 35.5], [37.5, 35.5], [32, 46]].map(([x, y]) => ({ d: C(x, y, 6.6), sh: .8 })),
      ...[[21, 25.5], [32, 24], [43, 25.5], [26.5, 35.5], [37.5, 35.5], [32, 46]].map(([x, y]) => ({ d: `M${x - 3.5} ${y - 1}C${x - 3} ${y - 3} ${x - 1.5} ${y - 4} ${x} ${y - 4.2}`, linha: 1, brilho: 1, w: 1.1 })),
    ]},
    { id: 'acai', nome: 'Açaí', grupo: 'Agro', comparar: 1, cores: { main: 'var(--p-acai)', talo: 'oklch(0.62 0.09 60)' }, partes: [
      { d: 'M32 3C31 10 28 16 22 23M32 3C33 11 36 18 42 24M32 3C32 12 32 20 32 28', linha: 1, t: 'talo', w: 1.8, mini: 1 },
      ...(() => { semente = 5; const pts = []; for (let lin = 0; lin < 6; lin++) { const y = 22 + lin * 6.2; const larg = 22 - lin * 2.6; const n = Math.max(2, 5 - Math.floor(lin / 1.5)); for (let k = 0; k < n; k++) { const x = 32 - larg / 2 + (n === 1 ? larg / 2 : k * larg / (n - 1)) + (acaso() - .5) * 2; pts.push([x, y + (acaso() - .5) * 2]); } } return pts.map(([x, y]) => ({ d: C(x, y, 4.3), sh: .6 })); })(),
      { d: 'M21 23.5h.01M27 22h.01M37 22.5h.01M24 29.5h.01M33 28.5h.01M41.5 29h.01M28 35h.01M36.5 35.5h.01', linha: 1, brilho: 1, w: 1.6, op: .6 },
    ]},
    { id: 'fava', nome: 'Fava', grupo: 'Agro', comparar: 1, cores: { main: 'oklch(0.68 0.14 132)' }, partes: [
      { d: 'M7 45C10 39 16 37 21 36C24 33 28 32 32 31.5C35 28.5 39 27.5 43 27C46 24 50 22.5 55 21C58 20.5 60 22 58.5 24.5C55 30 49 34 42 37C35 40.5 27 43.5 19 46.5C13 48.5 8 48.5 7 45Z' },
      { d: 'M9 44.5C20 41 33 36.5 45 31C50 28.5 54 26 57.5 23', linha: 1, t: 'main.e', w: .7, det: 1 },
      { d: 'M5 46L2 48', linha: 1, t: 'main.e', w: 1.6, mini: 1 },
    ]},
    { id: 'feijao', nome: 'Feijão', grupo: 'Agro', comparar: 1, cores: { main: 'oklch(0.72 0.07 66)', listra: 'oklch(0.50 0.07 42)', olho: 'oklch(0.95 0.02 85)' }, partes: [
      { d: E(33, 24, 13, 8.2), tr: 'rotate(-8 33 24)', t: 'main.m', sh: .7 },
      { d: 'M27 22c2.5-1.5 4.5.5 7-1s4.5-.5 6.5.5M24 26.5c2.5-1 4.5.5 7-.5s4.5-.5 7 .5', tr: 'rotate(-8 33 24)', linha: 1, t: 'listra', w: 1, det: 1 },
      { d: E(21, 41, 13, 8.2), tr: 'rotate(-24 21 41)', sh: .8 },
      { d: 'M14 38c2.5-1.5 4.5.5 7-1s4.5-.5 6.5.5M12.5 43c2.5-1 4.5.5 7-.5s4.5-.5 7 .5M16 47c2-1 4 .3 6-.5', tr: 'rotate(-24 21 41)', linha: 1, t: 'listra', w: 1, det: 1 },
      { d: E(21, 47.6, 3, 1.2), tr: 'rotate(-24 21 41)', t: 'olho', sh: 0, hl: false, ol: false },
      { d: E(44, 43, 13, 8.2), tr: 'rotate(22 44 43)', sh: .8 },
      { d: 'M37 40c2.5-1.5 4.5.5 7-1s4.5-.5 6.5.5M35.5 45c2.5-1 4.5.5 7-.5s4.5-.5 7 .5M39 49c2-1 4 .3 6-.5', tr: 'rotate(22 44 43)', linha: 1, t: 'listra', w: 1, det: 1 },
      { d: E(44, 49.6, 3, 1.2), tr: 'rotate(22 44 43)', t: 'olho', sh: 0, hl: false, ol: false },
      { d: 'M11.5 37C13 33.5 16 31.5 19.5 31', linha: 1, brilho: 1, w: 1.4 },
    ]},
    // ───────── EMBALAGENS (indústria) ─────────
    { id: 'milho-em-conserva', nome: 'Milho em conserva', grupo: 'Embalagens', cores: { main: 'oklch(0.52 0.11 145)', metal: 'oklch(0.80 0.01 250)', milho: 'var(--p-milho)', folha: '#8DB357' }, partes: [
      { d: 'M14 19V53C14 57 22 60 32 60C42 60 50 57 50 53V19Z', t: 'metal', sh: .6 },
      { d: 'M14 23.5V51C14 54.5 22 57 32 57C42 57 50 54.5 50 51V23.5C50 26.5 42 29 32 29C22 29 14 26.5 14 23.5Z', sh: .8 },
      { d: 'M14 19C14 15.5 22 13 32 13C42 13 50 15.5 50 19C50 22.5 42 25 32 25C22 25 14 22.5 14 19Z', t: 'metal.c', sh: 0 },
      { d: 'M17.5 19C17.5 17 24 15.5 32 15.5C40 15.5 46.5 17 46.5 19C46.5 21 40 22.5 32 22.5C24 22.5 17.5 21 17.5 19Z', linha: 1, t: 'metal.e', w: .7, det: 1 },
      { d: 'M14 55.5C16 58 23 59.5 32 59.5', linha: 1, t: 'metal.e', w: .7, det: 1 },
      { d: 'M32 5C39.5 5 43 15 43 28C43 41 38.5 50 32 50C25.5 50 21 41 21 28C21 15 24.5 5 32 5Z', tr: 'translate(32 43) scale(.5) translate(-32 -28)', t: 'milho', sh: .6 },
      { d: graos(), tr: 'translate(32 43) scale(.5) translate(-32 -28)', clip: 5, t: 'milho.c', sh: 0, hl: false, ol: false, det: 1 },
      { d: 'M31 60C22 54 15.5 44 15 30C20 37 26 42.5 32 45.5ZM33 60C42 54 48.5 44 49 30C44 37 38 42.5 32 45.5Z', tr: 'translate(32 43) scale(.5) translate(-32 -28)', t: 'folha', sh: .5 },
      { d: 'M17.5 30V48', linha: 1, brilho: 1, w: 1.6, op: .5 },
    ]},
    { id: 'ketchup', nome: 'Ketchup', grupo: 'Embalagens', cores: { main: 'oklch(0.52 0.19 27)', tampa: 'oklch(0.95 0.01 90)', rotulo: 'oklch(0.96 0.02 90)', tomate: 'oklch(0.60 0.21 32)', folha: '#3F7D2E' }, partes: [
      { d: 'M30.2 6V3.2H33.8V6Z', t: 'tampa', sh: 0, hl: false, det: 1 },
      { d: 'M25.5 16V9.5C25.5 7.5 27 6 29 6H35C37 6 38.5 7.5 38.5 9.5V16Z', t: 'tampa', sh: .6 },
      { d: 'M22 20C22 17.5 24.5 16 28 16H36C39.5 16 42 17.5 42 20L44 27C45.5 31 46 36 46 41V54C46 57.5 43.5 59.5 40 59.5H24C20.5 59.5 18 57.5 18 54V41C18 36 18.5 31 20 27Z' },
      { d: 'M18.5 34H45.5V52H18.5Z', clip: 2, t: 'rotulo', sh: .5, ol: false },
      { d: 'M18.5 34H45.5M18.5 52H45.5', linha: 1, t: 'main.e', w: .9, det: 1 },
      { d: C(32, 43.5, 5.6), t: 'tomate', sh: .5 },
      { d: estrela(32, 38.6, 5, 4.2, 1, .55), t: 'folha', sh: 0, ol: false },
      { d: 'M22.5 22C21 27 20.5 31 20.5 33', linha: 1, brilho: 1, w: 1.6 },
    ]},
    { id: 'batata-frita', nome: 'Batata frita (pacote)', grupo: 'Embalagens', cores: { main: 'oklch(0.58 0.14 255)', janela: 'oklch(0.96 0.02 85)', chip: 'oklch(0.84 0.13 85)' }, partes: [
      { d: 'M14 12C20 10.5 44 10.5 50 12L52 18C53.5 28 53.5 40 52 50L50 56C44 57.5 20 57.5 14 56L12 50C10.5 40 10.5 28 12 18Z' },
      { d: 'M14.5 15l2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2M14.5 54l2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2 2.2-2 2.2 2', linha: 1, t: 'main.e', w: .8, det: 1 },
      { d: 'M19 33.5C19 26.5 25 22 32 22C39 22 45 26.5 45 33.5C45 41 39 46.5 32 46.5C25 46.5 19 41 19 33.5Z', t: 'janela', sh: .5 },
      { d: 'M23.5 33C24.5 28 30 26 34 28C37.5 29.5 38.5 33 36.5 36C33.5 39.5 27 40 25 37.5C24 36.5 23.3 34.8 23.5 33Z', t: 'chip', sh: .6 },
      { d: 'M31 37.5C33 34 38.5 33.5 41 36C43 38.5 41.5 42.5 38 43.5C34.5 44.5 30.5 41.5 31 37.5Z', t: 'chip', sh: .6 },
      { d: 'M26 31.5c2 1 4 0 6 1M25.5 35c2 1 4.5 0 7 1M33 39c2 .5 4 0 6 .5', linha: 1, t: 'chip.e', w: .6, det: 1 },
      { d: 'M15.5 22C14.5 29 14.5 38 15.5 46', linha: 1, brilho: 1, w: 1.6, op: .55 },
    ]},
    { id: 'refrigerante', nome: 'Refrigerante (2 L)', grupo: 'Embalagens', cores: { main: 'oklch(0.36 0.06 40)', garrafa: 'oklch(0.90 0.03 220)', tampa: 'oklch(0.55 0.10 250)', rotulo: 'oklch(0.93 0.03 95)', bolha: 'oklch(0.70 0.05 220)' }, partes: [
      { d: 'M27.5 3.5H36.5V8.5H27.5Z', t: 'tampa', sh: .5 },
      { d: 'M28.5 8.5H35.5V12C35.5 14 39 17 41 20C43 23 43.5 26 43.5 29V54C43.5 56 42.5 57.5 41 58.5L39 60H25L23 58.5C21.5 57.5 20.5 56 20.5 54V29C20.5 26 21 23 23 20C25 17 28.5 14 28.5 12Z' },
      { d: 'M18 8H46V20H18Z', clip: 1, t: 'garrafa', sh: 0, hl: false, ol: false, op: .92 },
      { d: 'M23.5 20H40.5', linha: 1, t: 'main.e', w: .7, det: 1 },
      { d: 'M19 33H45V45H19Z', clip: 1, t: 'rotulo', sh: .4, ol: false },
      { d: 'M20.5 33H43.5M20.5 45H43.5', linha: 1, t: 'main.e', w: .8, det: 1 },
      { d: C(27, 39, 2.2) + C(33, 37, 1.5) + C(37.5, 40.5, 2.4) + C(31.5, 42, 1.2), linha: 1, t: 'bolha', w: .9, det: 1 },
      { d: 'M25 58.5l2.5-3 2.5 3 2.5-3 2.5 3 2.5-3 2.5 3', linha: 1, t: 'main.e', w: .7, det: 1 },
      { d: 'M23.2 24C22.5 30 22.5 40 23.2 52', linha: 1, brilho: 1, w: 1.5 },
    ]},
    { id: 'papel-higienico', nome: 'Papel higiênico', grupo: 'Embalagens', cores: { main: 'oklch(0.95 0.015 240)', tubo: 'oklch(0.70 0.07 65)' }, partes: [
      { d: 'M13 20V48C13 53.5 21.5 57.5 32 57.5C42.5 57.5 51 53.5 51 48V20Z' },
      { d: 'M13 20C13 14.5 21.5 10.5 32 10.5C42.5 10.5 51 14.5 51 20C51 25.5 42.5 29.5 32 29.5C21.5 29.5 13 25.5 13 20Z', t: 'main.c', sh: 0 },
      { d: E(32, 20, 13.5, 6.6) + E(32, 20, 10, 4.9), linha: 1, t: 'main.e', w: .5, det: 1 },
      { d: E(32, 20, 7, 3.6), t: 'tubo', sh: .7, hl: false },
      { d: 'M37 29.2C42 28.8 47 27.2 50.5 24.6V58.5C47 60 42 61 37 61.3Z', t: 'main', sh: .5 },
      { d: 'M37.5 44.5L50 43.2', linha: 1, t: 'main.e', w: .8, det: 1, tracejado: 1 },
      { d: 'M16.5 26V47', linha: 1, brilho: 1, w: 1.6 },
    ]},
    { id: 'caixa-de-remedio', nome: 'Caixa de remédio', grupo: 'Embalagens', cores: { main: 'var(--s-farmaceuticos)', frente: 'oklch(0.97 0.01 90)', lado: 'oklch(0.86 0.01 90)', topo: 'oklch(0.93 0.01 90)', creme: 'oklch(0.95 0.02 85)', texto: 'oklch(0.70 0.01 250)' }, partes: [
      { d: 'M10 22L20 14H55L45 22Z', t: 'topo', sh: 0, hl: false },
      { d: 'M45 22L55 14V48L45 56Z', t: 'lado', sh: 0, hl: false },
      { d: 'M45 22L55 14V21L45 29Z', t: 'main.m', sh: 0, hl: false },
      { d: 'M10 22H45V56H10Z', t: 'frente', sh: .4 },
      { d: 'M10 22H45V29H10Z', t: 'main', sh: 0, hl: false },
      { d: 'M27.5 34.5H22A4.5 4.5 0 0 0 22 43.5H27.5Z', t: 'main', sh: .4 },
      { d: 'M27.5 34.5H33A4.5 4.5 0 0 1 33 43.5H27.5Z', t: 'creme', sh: .4 },
      { d: 'M15 48.5H35M15 52H29', linha: 1, t: 'texto', w: 1.4, det: 1 },
    ]},
    // ───────── INDÚSTRIA E SERVIÇOS ─────────
    { id: 'farmaceuticos', nome: 'Farmacêuticos', grupo: 'Indústria', cores: { main: 'var(--s-farmaceuticos)', creme: 'oklch(0.95 0.02 85)', comp: 'oklch(0.93 0.015 250)' }, partes: [
      { d: 'M32 20H20A10 10 0 0 0 20 40H32Z', tr: 'rotate(-40 30 30)' },
      { d: 'M32 20H44A10 10 0 0 1 44 40H32Z', tr: 'rotate(-40 30 30)', t: 'creme' },
      { d: C(46, 48, 9.5), t: 'comp' },
      { d: 'M39.5 48h13', linha: 1, t: 'comp.e', w: 1.3, det: 1 },
      { d: 'M17 28C18.5 23.5 22 20 26 18.5', linha: 1, brilho: 1, w: 1.6 },
    ]},
    { id: 'financeiras', nome: 'Financeiras', grupo: 'Serviços', cores: { main: 'var(--sv-financeiras)', pedra: 'oklch(0.93 0.015 270)' }, partes: [
      { d: 'M8 22L32 8.5L56 22Z' },
      { d: C(32, 16.5, 3), t: 'pedra', sh: 0, hl: false, det: 1 },
      { d: 'M10 22H54V27.5H10Z', t: 'main.m', sh: .5 },
      { d: 'M14 28H19.5V46H14ZM24 28H29.5V46H24ZM34.5 28H40V46H34.5ZM44.5 28H50V46H44.5Z', t: 'pedra', sh: .5 },
      { d: 'M16.7 30V44M26.7 30V44M37.2 30V44M47.2 30V44', linha: 1, t: 'pedra.e', w: .5, det: 1 },
      { d: 'M9 46H55V51H9Z', sh: .5 },
      { d: 'M5.5 51H58.5V56.5H5.5Z', t: 'main.m', sh: .5 },
    ]},
    // ───────── SAÚDE · CAUSAS DE MORTE ─────────
    { id: 'circ', nome: 'Coração e circulação', grupo: 'Saúde', cores: { main: 'var(--c1)', veia: 'oklch(0.58 0.09 245)' }, partes: [
      { d: 'M15.5 27L13 14.5H19.5L22 25.5Z', t: 'veia', sh: .5 },
      { d: 'M38.5 24C39 19 42 15.5 46.5 15L48 19.5C44.5 20 42.7 22 42.5 24.5Z', t: 'veia', sh: .5 },
      { d: 'M32.5 25C32 19 34.5 15 38.5 15C42 15 43.2 17.5 42.6 21L41.5 25Z', t: 'veia', sh: .5, det: 1 },
      { d: 'M33.5 9L32.5 3.5M38.5 6.8V1.5M43.5 8.5L45 3.5', linha: 1, t: 'main.m', w: 2.8, det: 1 },
      { d: 'M30 24C25 18 15 18 12 27C9 36 15 46 26 53C30 55.5 33 57.5 35 59C39 55 46 50 50 43C54 35 53 26 46 22C41 19.5 35 20 30 24Z' },
      { d: 'M27 25C26 13.5 31.5 6 38.5 6.5C45.5 7 49 13 47.5 20.5L42 20C43 15.5 41.5 12 38.5 12C34.5 12 32.5 16.5 33 25Z', t: 'main.m', sh: .6 },
      { d: 'M33.5 30C31 37 30.5 45 33 56M33.5 30C38 33.5 43 37 48 38.5M31.5 40C28.5 41 25 42 21.5 41.5', linha: 1, t: 'main.e', w: 1, det: 1 },
      { d: 'M15.5 32C16.5 28 19 25.5 22.5 24.5', linha: 1, brilho: 1, w: 1.6, op: .6 },
    ]},
    { id: 'cancer', nome: 'Câncer', grupo: 'Saúde', cores: { main: 'var(--c2)' }, partes: [
      { d: 'M32 8C26 8 21 13 22 20C23 26 28 32 34 40L44 56L51 52L40 37C35 30 30 25 29 19C28.5 15 30 13 32 13Z', t: 'main.m' },
      { d: 'M32 8C38 8 43 13 42 20C41 26 36 32 30 40L20 56L13 52L24 37C29 30 34 25 35 19C35.5 15 34 13 32 13Z' },
      { d: 'M26 46.5L19.5 55.5M36 33C33 37 29.5 41.5 26.5 46', linha: 1, t: 'main.e', w: .6, det: 1 },
      { d: 'M37.5 12.5C39.5 14.5 40 17 39.5 19.5', linha: 1, brilho: 1, w: 1.4, op: .6 },
    ]},
    { id: 'ext', nome: 'Causas externas', grupo: 'Saúde', cores: { main: 'var(--c3)', poste: 'oklch(0.62 0.01 250)', preto: '#1E1A18' }, partes: [
      { d: 'M30.2 49H33.8V61H30.2Z', t: 'poste', sh: 0, hl: false },
      { d: 'M30 7.5C31.1 6.4 32.9 6.4 34 7.5L53.5 27C54.6 28.1 54.6 29.9 53.5 31L34 50.5C32.9 51.6 31.1 51.6 30 50.5L10.5 31C9.4 29.9 9.4 28.1 10.5 27Z' },
      { d: 'M32 12L49 29L32 46L15 29Z', linha: 1, t: 'preto', w: 1.6, det: 1 },
      { d: 'M21.5 24.5H25V33.5H21.5ZM27.2 24.5H30.7V33.5H27.2ZM33.3 24.5H36.8V33.5H33.3ZM39 24.5H42.5V33.5H39Z', t: 'preto', sh: 0, hl: false, ol: false },
    ]},
    // ───────── VEÍCULOS (bases) ─────────
    { id: 'carro', nome: 'Carro', grupo: 'Veículos', cores: { main: 'var(--v-carro)', vidro: VIDRO, pneu: PNEU, aro: ARO, farol: FAROL }, partes: [
      { d: 'M5 41C5 35.5 8.5 33 14.5 32L21.5 23C23.5 20.5 26.5 19 29.5 19H41C44 19 46.5 20.5 48.5 23L54.5 31.5C58.5 32.5 61 35 61 39V44.5C61 46.5 59.5 47.5 57.5 47.5H8.5C6.5 47.5 5 46.5 5 44.5Z' },
      { d: 'M24 31.5L28.5 24.5C29.5 23 30.8 22.5 32.5 22.5H36.5V31.5ZM39.5 31.5V22.5H41.5C43.5 22.5 44.5 23 45.5 24.5L50.5 31.5Z', t: 'vidro', sh: .4 },
      { d: 'M38 32V46M24 37.5H28M42 37.5H46', linha: 1, t: 'main.e', w: .9, det: 1 },
      { d: 'M56.5 36h3.5v3.2h-3.5Z', t: 'farol', sh: 0, hl: false, det: 1 },
      ...roda(18, 47.5, 7.5), ...roda(48, 47.5, 7.5),
      { d: 'M10 36C14 34.5 20 34 26 34', linha: 1, brilho: 1, w: 1.3, op: .6 },
    ]},
    { id: 'comercial-leve', nome: 'Comercial leve', grupo: 'Veículos', cores: { main: 'var(--v-comercial)', vidro: VIDRO, pneu: PNEU, aro: ARO, farol: FAROL }, partes: [
      { d: 'M4 42C4 37.5 6 35.5 10 35H32V24C32 21.5 33.5 20 36 20H44C46.5 20 48.5 21 50 23.5L55 33C58.5 33.8 61 36 61 39.5V45C61 46.8 59.8 47.8 58 47.8H7C5.2 47.8 4 46.8 4 45Z' },
      { d: 'M35.5 32.5V23.5H43.5C45 23.5 46 24.3 46.8 25.6L50.5 32.5Z', t: 'vidro', sh: .4 },
      { d: 'M4.5 35H32M8 35V40M14 35V40M20 35V40M26 35V40M40 34V46', linha: 1, t: 'main.e', w: .8, det: 1 },
      { d: 'M57 37h3.5v3h-3.5Z', t: 'farol', sh: 0, hl: false, det: 1 },
      ...roda(16, 47.8, 7.2), ...roda(48.5, 47.8, 7.2),
    ]},
    { id: 'caminhao', nome: 'Caminhão', grupo: 'Veículos', cores: { main: 'var(--v-caminhao)', carga: 'oklch(0.93 0.01 250)', vidro: VIDRO, pneu: PNEU, aro: ARO, farol: FAROL }, partes: [
      { d: 'M3 46H43V50H3Z', t: 'pneu', sh: 0, hl: false },
      { d: 'M3 13H41V46H3Z', t: 'carga', sh: .8 },
      { d: 'M10.5 15V44M18 15V44M25.5 15V44M33 15V44', linha: 1, t: 'carga.e', w: .6, det: 1 },
      { d: 'M42 23H52C54.5 23 56 24 57 26L60.5 34C61 35.5 61 37 61 38V45.5C61 47 60 48 58.5 48H42Z' },
      { d: 'M45.5 26.5H52C53 26.5 54 27.1 54.5 28.1L57.5 34.5H45.5Z', t: 'vidro', sh: .4 },
      { d: 'M57.5 39.5h3v2.8h-3Z', t: 'farol', sh: 0, hl: false, det: 1 },
      ...roda(12, 50, 6.4), ...roda(26, 50, 6.4), ...roda(51, 50, 6.4),
    ]},
    { id: 'onibus', nome: 'Ônibus', grupo: 'Veículos', cores: { main: 'var(--v-onibus)', vidro: VIDRO, pneu: PNEU, aro: ARO, farol: FAROL }, partes: [
      { d: 'M4 16C4 13.8 5.8 12 8 12H55C58 12 60 14 60.5 17L61 46C61 47.6 59.6 49 58 49H7C5.4 49 4 47.6 4 46Z' },
      { d: 'M8 18H17V30H8ZM19.5 18H28.5V30H19.5ZM31 18H40V30H31ZM42.5 18H50V30H42.5ZM52.5 18H57.5L58.5 30H52.5Z', t: 'vidro', sh: .4 },
      { d: 'M4.5 36.5H60.5', linha: 1, t: 'main.c', w: 2, det: 1 },
      { d: 'M51.5 32V47M55.5 32V47', linha: 1, t: 'main.e', w: .8, det: 1 },
      { d: 'M58 41h3v2.6h-3Z', t: 'farol', sh: 0, hl: false, det: 1 },
      ...roda(16, 49, 6.6), ...roda(47, 49, 6.6),
    ]},
    { id: 'moto', nome: 'Moto', grupo: 'Veículos', cores: { main: 'var(--v-moto)', motor: 'oklch(0.55 0.01 250)', banco: '#3A3330', pneu: PNEU, aro: ARO, farol: FAROL }, partes: [
      { d: 'M48.5 45L43 23.5M14 45L28 39M43 23.5L47 20.5L50.5 21', linha: 1, t: 'pneu', w: 2.6, mini: 1 },
      ...roda(14, 45, 10.5), ...roda(50, 45, 10.5),
      { d: 'M14 45L16 36M50 45L47.5 36', linha: 1, t: 'aro.e', w: .6, det: 1 },
      { d: 'M27 37.5H39L37 45H29Z', t: 'motor', sh: .5 },
      { d: 'M17 33C18 30 21 29 25 29.5L31 30C33 27 36 25.5 40 25.5C43.5 25.5 45.5 27 45.5 29.5L44 33.5C43 36 41 37.5 38 37.5H24C20 37.5 17 36 17 33Z' },
      { d: 'M17.5 31.5C19 29.2 23.5 28.7 30.5 30V32.5H18Z', t: 'banco', sh: 0, hl: false },
      { d: C(48.5, 29.5, 2.6), t: 'farol', sh: 0, hl: false, det: 1 },
    ]},
    { id: 'maquina-agricola', nome: 'Máquina agrícola', grupo: 'Veículos', cores: { main: 'var(--v-maquina)', vidro: VIDRO, pneu: PNEU, aro: 'oklch(0.86 0.13 95)', farol: FAROL }, partes: [
      { d: 'M47 30V16.5', linha: 1, t: 'pneu', w: 2.6, mini: 1 },
      { d: 'M14 13H32V31H14Z', t: 'vidro', sh: 0, hl: false, op: .75 },
      { d: 'M11 9.5H35V13.5H11ZM13 13.5H15.5V31H13ZM30.5 13.5H33V31H30.5Z', t: 'main.m', sh: .4 },
      { d: 'M27 30H52C54.5 30 56.5 31.5 56.5 34V43.5H27Z' },
      { d: 'M31 34H52M31 37.5H52', linha: 1, t: 'main.e', w: .7, det: 1 },
      ...roda(19.5, 42, 15.5), ...roda(50, 50, 8.2),
      { d: (() => { let s = ''; for (let a = 0; a < 360; a += 20) { const t = a * Math.PI / 180; s += `M${r(19.5 + Math.cos(t) * 15.5)} ${r(42 + Math.sin(t) * 15.5)}L${r(19.5 + Math.cos(t + .12) * 12.5)} ${r(42 + Math.sin(t + .12) * 12.5)}`; } return s; })(), linha: 1, t: 'pneu.c', w: .8, det: 1 },
      { d: 'M3.5 38C3.5 27.5 10.5 21.5 19.5 21.5C28.5 21.5 35.5 27.5 35.5 38H31.5C31.5 30 26.5 25.5 19.5 25.5C12.5 25.5 7.5 30 7.5 38Z', t: 'main.m', sh: .5 },
    ]},
  ];
  // veiculos (setor da indústria) = desenho do carro
  ICONES.push({ ...ICONES.find(i => i.id === 'carro'), id: 'veiculos', nome: 'Veículos', grupo: 'Indústria', cores: { ...ICONES.find(i => i.id === 'carro').cores, main: 'var(--s-veiculos)' } });

  // ───────── SELOS ─────────
  // Ficam no canto de baixo à direita (centro 49,49; raio 12,5 = 40% do ícone). O pictograma é de uma cor só (tinta),
  // para funcionar sem depender de cor. A letra (G, E, D, F) NÃO é desenhada: o site escreve por cima da gota.
  const SELOS = {
    gota: { nome: 'Combustível líquido', d: 'M49 40.5C49 40.5 43 47.3 43 51C43 54.3 45.7 57 49 57C52.3 57 55 54.3 55 51C55 47.3 49 40.5 49 40.5Z', letra: [49, 53.6] },
    raio: { nome: 'Elétrico', d: 'M51 39.5L43.8 50.5H48.6L46.8 58.5L54.4 46.5H49.4Z' },
    hibrido: { nome: 'Híbrido', d: 'M47.8 41.5C46.3 43.6 42.8 48 42.8 51C42.8 54.1 45 56.6 47.8 56.9ZM51 40.5H55.6L53.2 46.4H56.4L50.8 57.6L51.8 49.6H50.2Z' },
    plugin: { nome: 'Híbrido plug-in', d: 'M47.4 41.5C45.9 43.6 42.4 48 42.4 51C42.4 54.1 44.6 56.6 47.4 56.9ZM50.6 46.2H56.4V49.6C56.4 51.4 55.1 52.6 53.5 52.6C51.9 52.6 50.6 51.4 50.6 49.6Z', linhas: 'M51.9 46.2V42.4M55.1 46.2V42.4M53.5 52.6V57.2' },
    gnv: { nome: 'GNV (gás)', d: 'M45.6 44.5C45.6 42.8 47.1 41.6 49 41.6C50.9 41.6 52.4 42.8 52.4 44.5V55.4C52.4 56.3 51.2 56.9 49 56.9C46.8 56.9 45.6 56.3 45.6 55.4Z', linhas: 'M49 41.6V38.6M47.4 38.6H50.6' },
  };
  // combustíveis: selo + letra que o site escreve (por idioma)
  const COMBUSTIVEIS = [
    { id: 'gasolina', nome: 'Gasolina', selo: 'gota', letra: { 'pt-BR': 'G', en: 'P' } },
    { id: 'etanol', nome: 'Etanol', selo: 'gota', letra: { 'pt-BR': 'E', en: 'E' } },
    { id: 'flex', nome: 'Flex', selo: 'gota', letra: { 'pt-BR': 'F', en: 'F' } },
    { id: 'diesel', nome: 'Diesel', selo: 'gota', letra: { 'pt-BR': 'D', en: 'D' } },
    { id: 'eletrico', nome: 'Elétrico', selo: 'raio' },
    { id: 'hibrido', nome: 'Híbrido', selo: 'hibrido' },
    { id: 'plugin', nome: 'Híbrido plug-in', selo: 'plugin' },
    { id: 'gnv', nome: 'GNV', selo: 'gnv' },
  ];

  window.ICONES = ICONES; window.SELOS = SELOS; window.COMBUSTIVEIS = COMBUSTIVEIS;
  window.MAPA_EXEMPLO = { MT: 'soja', GO: 'milho', MS: 'gado', MG: 'cafe', SP: 'laranja', PR: 'frango', SC: 'maca', RS: 'pessego', RJ: 'tomate', ES: 'banana', BA: 'limao', TO: 'caqui' };
})();
