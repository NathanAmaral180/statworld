// StatWorld · rodada 18 · desenhos (grade 100×100)
// Formas tiradas da coisa real: assimétricas, em três quartos, com defeito natural.
// Cada item é uma lista de camadas, na ordem de pintura:
//   forma  : área de cor (cor = chave de "cores")         contorno:false = sem linha de pena/lápis em volta
//   sombra : área de sombra desenhada à mão (não é a forma deslocada); clip = id da forma que a recorta
//   linha  : traço de detalhe (w = peso)                  det = só no grande
//   mini   : entra na versão de 20 px
(function () {
  let s = 1;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const semente = n => { s = n; };
  const f = n => Math.round(n * 100) / 100;
  // contorno orgânico: Catmull-Rom → Bézier
  function suave(p, fechado = true) {
    const n = p.length; const P = i => p[fechado ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${f(p[0][0])} ${f(p[0][1])}`;
    for (let i = 0; i < (fechado ? n : n - 1); i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return d + (fechado ? 'Z' : '');
  }
  const elipse = (cx, cy, rx, ry, rot = 0) => {
    const a = rot * Math.PI / 180, dx = rx * Math.cos(a), dy = rx * Math.sin(a);
    return `M${f(cx - dx)} ${f(cy - dy)}A${rx} ${ry} ${rot} 1 1 ${f(cx + dx)} ${f(cy + dy)}A${rx} ${ry} ${rot} 1 1 ${f(cx - dx)} ${f(cy - dy)}Z`;
  };

  // ── espiga (usada no milho grande e no rótulo da lata) ──
  function espiga({ B, L, ang, R, sem = 3, falhas = .07 }) {
    semente(sem);
    const a = [Math.cos(ang), Math.sin(ang)], n = [-a[1], a[0]];
    const raio = u => (u < .07 ? R * (.84 + u / .07 * .16) : u > .8 ? R * Math.sqrt(Math.max(0, (1 - u) / .2)) : R * (1 - .12 * (u - .07))) + (u < .96 ? R * .04 * Math.sin(u * 64) : 0);
    const C = u => [B[0] + a[0] * L * u, B[1] + a[1] * L * u];
    const lado = sinal => { const pts = []; for (let u = 0; u <= 1.0001; u += .04) { const c = C(u), r = raio(u); pts.push([c[0] + n[0] * r * sinal, c[1] + n[1] * r * sinal]); } return pts; };
    const dir = lado(1), esq = lado(-1);
    const contorno = suave([...dir, ...esq.reverse().slice(1)]);
    // sombra: faixa do lado direito, borda interna ondulada
    const s1 = [], s2 = [];
    for (let u = 0; u <= .97; u += .04) { const c = C(u), r = raio(u); s1.push([c[0] + n[0] * r, c[1] + n[1] * r]); s2.push([c[0] + n[0] * r * (.3 + .12 * Math.sin(u * 23)), c[1] + n[1] * r * (.3 + .12 * Math.sin(u * 23))]); }
    const sombra = suave([...s1, ...s2.reverse()]);
    // grãos: fileiras em volta do cilindro, encurtadas nas bordas; alguns faltando
    let graos = '', graosClaros = '', arcos = '';
    const rotN = Math.atan2(n[1], n[0]) * 180 / Math.PI;
    let j = 0;
    for (let u = .05; u < .985; u += 4 / L, j++) {
      const r = raio(u); if (r < R * .25) continue;
      for (let t = -78 + (j % 2) * 10.5; t <= 78; t += 21) {
        if (rnd() < falhas || (u > .86 && rnd() < .4)) continue;
        const v = Math.sin(t * Math.PI / 180), cs = Math.cos(t * Math.PI / 180);
        const c = C(u); const x = c[0] + n[0] * r * v * .93, y = c[1] + n[1] * r * v * .93;
        const larg = Math.max(.5, r * cs * .19 * (.9 + rnd() * .2)), alt = 1.75 * (.9 + rnd() * .2) * (L / 76);
        const e = elipse(x, y, f(larg), f(alt), f(rotN));
        if (rnd() < .3) graosClaros += e; else graos += e;
        if (rnd() < .18) { const ax = x - n[0] * larg, ay = y - n[1] * larg; arcos += `M${f(ax)} ${f(ay)}l${f(n[0] * larg * 1.2 - a[0] * alt)} ${f(n[1] * larg * 1.2 - a[1] * alt)}`; }
      }
    }
    const ponta = C(1), base = C(0);
    return { contorno, sombra, graos, graosClaros, arcos, ponta, base, a, n };
  }

  // ───────── MILHO ─────────
  const E = espiga({ B: [31, 84], L: 76, ang: Math.atan2(-68, 38), R: 12.5, sem: 9 });
  const milho = {
    nome: 'Milho',
    cores: { main: 'var(--p-milho)', palha: 'oklch(0.74 0.09 118)', palhaSeca: 'oklch(0.82 0.07 92)', seda: 'oklch(0.60 0.10 52)', talo: 'oklch(0.68 0.06 92)' },
    camadas: [
      { tipo: 'forma', cor: 'palha', d: 'M34 86C45 77 54 64 59 50C61 44 65 39 72 36C69 45 66 54 61 63C55 74 47 83 39 90Z', mini: 1 },
      { tipo: 'sombra', cor: 'palha', d: 'M44 82C51 74 57 64 60 56C62 50 65 44 70 39C68 48 64 57 59 65C54 73 49 80 43 86Z' },
      { tipo: 'linha', d: 'M37 86C47 76 55 64 60 52C62 46 65 42 69 39M40 87C49 77 57 66 62 56', w: .5, det: 1 },
      { tipo: 'forma', cor: 'main', d: E.contorno, id: 'espiga', mini: 1 },
      { tipo: 'forma', cor: 'main', d: E.graos, clip: 'espiga', contorno: false, det: 1 },
      { tipo: 'forma', cor: 'main', d: E.graosClaros, clip: 'espiga', contorno: false, det: 1, tom: 'claro' },
      { tipo: 'sombra', cor: 'main', d: E.sombra, clip: 'espiga' },
      { tipo: 'linha', d: E.arcos, w: .4, det: 1 },
      { tipo: 'linha', cor: 'seda', d: 'M69 17C72 11 76 8 81 6M70 18C75 14 80 13 85 14M68 17C69 11 68 7 65 3M70 17C74 9 79 6 84 2M71 19C76 18 80 19 84 22M69.5 17.5C73 13 77 11.5 80 11', w: .55, det: 1 },
      { tipo: 'forma', cor: 'palha', d: 'M30 86C23 80 17 71 12 63C9 58 6 56 2 57C4 61 7 67 10 73C14 81 21 88 29 92Z', mini: 1 },
      { tipo: 'forma', cor: 'palhaSeca', d: 'M12 63C9 58 6 56 2 57C4 61 7 67 10 73C10.5 69 11.3 66 12 63Z' },
      { tipo: 'sombra', cor: 'palha', d: 'M28 89C21 84 16 77 12.5 70C15 76 20 83 26 87Z' },
      { tipo: 'linha', d: 'M28 88C21 82 15 74 11 66M25 89C18 83 13 76 8 68', w: .45, det: 1 },
      { tipo: 'forma', cor: 'palha', d: 'M30 89C36 83 42 75 46 65C48 60 51 57 56 56C53 63 50 70 47 76C43 84 37 90 32 94Z', mini: 1 },
      { tipo: 'sombra', cor: 'palha', d: 'M36 89C41 83 45 76 48 69C49 72 47 77 44 81C41 85 38 88 34 91Z' },
      { tipo: 'linha', d: 'M32 90C38 84 43 76 47 67C49 62 51 59 54 57', w: .45, det: 1 },
      { tipo: 'forma', cor: 'talo', d: 'M26 92C25 95 25 97.5 26.5 99C29 99.5 31.5 99 33 98C32.5 95.5 33 93 34 90.5Z' },
      { tipo: 'linha', d: 'M26.5 99C28 97.8 31.5 97.6 33 98', w: .4, det: 1 },
    ],
    // marca do mapa: silhueta mínima
    silhueta: 'M36 80C33 66 36 44 46 28C52 19 58 16 60 18C62 22 60 34 55 48C50 62 44 74 38 82Z',
    silhuetaLinha: 'M38 82C30 76 24 68 22 58',
  };

  // ───────── LARANJA ─────────
  semente(21);
  const cx = 39, cy = 47, Ro = 27;
  const inteira = [], somb1 = [], somb2 = [];
  for (let g = 0; g < 360; g += 12) {
    const t = g * Math.PI / 180;
    const k = Ro * (1 + .028 * Math.sin(3 * t + 1) + .016 * Math.sin(7 * t) + (rnd() - .5) * .012);
    inteira.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * .92]);
    if (g >= 330 || g <= 150) { somb1.push([cx + Math.cos(t) * k, cy + Math.sin(t) * k * .92]); }
  }
  // sombra: lua irregular embaixo à direita, desenhada (miolo deslocado, mais estreito no alto)
  const lua = []; for (let g = -30; g <= 150; g += 12) { const t = g * Math.PI / 180; const m = .55 + .25 * Math.sin((g + 30) / 180 * Math.PI); lua.push([cx - 3 + Math.cos(t) * Ro * m, cy - 2 + Math.sin(t) * Ro * .92 * m]); }
  const ordena = somb1.sort((p, q) => Math.atan2((p[1] - cy) / .92, p[0] - cx) - Math.atan2((q[1] - cy) / .92, q[0] - cx));
  // poros
  let poros = ''; for (let i = 0; i < 45; i++) { const t = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * (Ro - 2); poros += `M${f(cx + Math.cos(t) * d)} ${f(cy + Math.sin(t) * d * .92)}h.01`; }
  // metade cortada, em três quartos
  const hx = 70, hy = 71, rot = -9 * Math.PI / 180;
  const P = (x, y) => [hx + x * Math.cos(rot) - y * Math.sin(rot), hy + x * Math.sin(rot) + y * Math.cos(rot)];
  const anel = (rx, ry, de = 0, ate = 360, passo = 15) => { const p = []; for (let g = de; g <= ate; g += passo) { const t = g * Math.PI / 180; p.push(P(rx * Math.cos(t), ry * Math.sin(t))); } return p; };
  const corpoMetade = suave([...anel(21.5, 19.5, 0, 180, 15), ...anel(21.5, 12.2, 195, 345, 15)]);
  const face = suave(anel(21.5, 12.2, 0, 345, 15));
  const albedo = suave(anel(19.4, 10.9, 0, 345, 15));
  const polpa = suave(anel(18.2, 10.1, 0, 345, 15));
  let gomos = '', membranas = '', vesiculas = '';
  semente(33);
  for (let i = 0; i < 11; i++) {
    const t0 = (i / 11) * Math.PI * 2 + .12, t1 = ((i + 1) / 11) * Math.PI * 2 + .12 - .09;
    const pts = [P(Math.cos(t0) * 2.2, Math.sin(t0) * 1.3)];
    for (let k = 0; k <= 4; k++) { const t = t0 + (t1 - t0) * k / 4; pts.push(P(Math.cos(t) * 17.2, Math.sin(t) * 9.5)); }
    pts.push(P(Math.cos(t1) * 2.2, Math.sin(t1) * 1.3));
    gomos += suave(pts);
    membranas += `M${f(P(0, 0)[0])} ${f(P(0, 0)[1])}L${f(P(Math.cos(t0 - .045) * 18, Math.sin(t0 - .045) * 10)[0])} ${f(P(Math.cos(t0 - .045) * 18, Math.sin(t0 - .045) * 10)[1])}`;
    for (let v = 0; v < 3; v++) { const t = t0 + (t1 - t0) * (.25 + rnd() * .5), d1 = 6 + rnd() * 8; const p1 = P(Math.cos(t) * d1, Math.sin(t) * d1 * .55), p2 = P(Math.cos(t) * (d1 + 2.5), Math.sin(t) * (d1 + 2.5) * .55); vesiculas += `M${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}`; }
  }
  const sombraMetade = suave([...anel(21.5, 19.5, -5, 100, 15), ...anel(14, 13, 100, -5, -15).map(([x, y]) => [x + 2, y + 3])]);
  const laranja = {
    nome: 'Laranja',
    cores: { main: 'var(--p-laranja)', polpa: 'oklch(0.80 0.14 66)', albedo: 'oklch(0.95 0.03 85)', folha: 'oklch(0.55 0.10 148)', talo: 'oklch(0.50 0.06 60)' },
    camadas: [
      { tipo: 'linha', cor: 'talo', d: 'M42.5 22.5C42.5 18.5 44.5 15.5 47.5 13.5', w: 1.3, mini: 1 },
      { tipo: 'forma', cor: 'folha', d: 'M47 14.5C52 7.5 61 5 69 8.5C66 12 63 14.5 58 16C54 17.2 50 16.5 47 14.5Z', mini: 1 },
      { tipo: 'forma', cor: 'folha', d: 'M69 8.5C66 12 63 14.5 58 16C61 13 64 11 69 8.5Z', tom: 'escuro', contorno: false },
      { tipo: 'linha', d: 'M48.5 14.3C54 11.5 60 9.8 67 8.8', w: .45, det: 1 },
      { tipo: 'forma', cor: 'main', d: suave(inteira), id: 'inteira', mini: 1 },
      { tipo: 'sombra', cor: 'main', d: suave([...ordena, ...lua.reverse()]), clip: 'inteira' },
      { tipo: 'linha', cor: 'main', d: poros, w: .9, det: 1, tom: 'escuro', pontos: 1 },
      { tipo: 'forma', cor: 'talo', d: 'M40 23.5L42.8 21.2L45.6 23.6L43 25.6Z', contorno: false },
      { tipo: 'forma', cor: 'main', d: corpoMetade, id: 'metade', mini: 1 },
      { tipo: 'sombra', cor: 'main', d: sombraMetade, clip: 'metade' },
      { tipo: 'forma', cor: 'main', d: face, tom: 'claro', contorno: false, mini: 1 },
      { tipo: 'forma', cor: 'albedo', d: albedo, contorno: false, mini: 1 },
      { tipo: 'forma', cor: 'polpa', d: gomos, contorno: false, mini: 1 },
      { tipo: 'linha', cor: 'polpa', d: vesiculas, w: .45, det: 1, tom: 'escuro' },
      { tipo: 'linha', d: face, w: .55 },
    ],
    silhueta: suave(inteira.map(([x, y]) => [x * 1.05 + 1, y * 1.05 + 4])),
    silhuetaLinha: 'M44 26C48 18 56 14 64 14',
  };

  // ───────── LATA DE MILHO (genérica, sem marca) ─────────
  const meiaElipse = (y, rx = 23, ry = 7.5, x = 50) => `C${x - rx} ${f(y + ry * .552)} ${f(x - rx * .552)} ${f(y + ry)} ${x} ${f(y + ry)}C${f(x + rx * .552)} ${f(y + ry)} ${x + rx} ${f(y + ry * .552)} ${x + rx} ${y}`;
  const amassado = 'L73 64C72 61 71.3 58 71.6 55C72 52.5 73 51 73 49';
  const Em = espiga({ B: [47.5, 70], L: 25, ang: Math.atan2(-24, 4.5), R: 4.6, sem: 4, falhas: .05 });
  const lata = {
    nome: 'Milho em conserva',
    cores: { metal: 'oklch(0.80 0.012 250)', rotulo: 'oklch(0.94 0.03 90)', faixa: 'oklch(0.52 0.10 150)', main: 'var(--p-milho)', palha: 'oklch(0.70 0.09 125)' },
    camadas: [
      { tipo: 'forma', cor: 'metal', d: `M27 20L27 83${meiaElipse(83).replace(/^C/, 'C')}L73 64${'C72 61 71.3 58 71.6 55C72 52.5 73 51 73 49'.replace(/.*/, m => '')}L73 20Z`, id: 'corpo', mini: 1 },
      { tipo: 'forma', cor: 'rotulo', d: `M27 29${meiaElipse(29)}L73 49C73 51 72 52.5 71.6 55C71.3 58 72 61 73 64L73 75C73 79.14 62.7 82.5 50 82.5C37.3 82.5 27 79.14 27 75Z`, id: 'rotulo', mini: 1 },
      { tipo: 'forma', cor: 'faixa', d: `M27 29${meiaElipse(29)}L73 34C73 38.14 62.7 41.5 50 41.5C37.3 41.5 27 38.14 27 34Z`, contorno: false, mini: 1 },
      { tipo: 'forma', cor: 'faixa', d: `M27 70C27 74.14 37.3 77.5 50 77.5C62.7 77.5 73 74.14 73 70L73 75C73 79.14 62.7 82.5 50 82.5C37.3 82.5 27 79.14 27 75Z`, contorno: false, mini: 1 },
      // espiga desenhada no rótulo
      { tipo: 'forma', cor: 'palha', d: 'M46 71C42 67 39.5 62 38.5 56C41 60 44 63.5 47.5 66ZM49 71C53 67.5 55.5 62.5 56.5 57C54 61 51 64 47.5 66Z' },
      { tipo: 'forma', cor: 'main', d: Em.contorno, id: 'mini-espiga', mini: 1 },
      { tipo: 'forma', cor: 'main', d: Em.graos, clip: 'mini-espiga', contorno: false, det: 1, tom: 'medio' },
      { tipo: 'sombra', cor: 'main', d: Em.sombra, clip: 'mini-espiga' },
      // sombra do cilindro: faixa da direita e do amassado; luz da esquerda fica no papel
      { tipo: 'sombra', cor: 'metal', d: 'M63 20L63 90C68 89 73 86 73 83L73 64C72 61 71.3 58 71.6 55C72 52.5 73 51 73 49L73 20Z', clip: 'corpo' },
      { tipo: 'sombra', cor: 'rotulo', d: 'M64 30L64 81.5C69 80.5 73 78 73 75L73 64C72 61 71.3 58 71.6 55C72 52.5 73 51 73 49L73 29Z', clip: 'rotulo' },
      { tipo: 'sombra', cor: 'metal', d: 'M71.6 55C71.3 58 72 61 73 64L69 61C68 58.5 68.3 56.5 69.5 54.5Z' },
      // tampa
      { tipo: 'forma', cor: 'metal', d: elipse(50, 20, 23, 7.5), tom: 'claro', mini: 1 },
      { tipo: 'linha', d: elipse(50, 20, 20.6, 6.3) + elipse(50, 20.4, 16.5, 4.8), w: .45, det: 1 },
      { tipo: 'linha', d: 'M30 36V78M27 24.5C27 28 37 31 50 31C63 31 73 28 73 24.5M27 86.5C29 89.5 39 91.8 50 91.8', w: .4, det: 1 },
    ],
    silhueta: 'M32 30L32 76C32 80 40 83 50 83C60 83 68 80 68 76L68 30Z',
    silhuetaLinha: 'M32 30C32 26 68 26 68 30',
  };
  // corrige o corpo da lata (com o amassado à direita)
  lata.camadas[0].d = `M27 20L27 83C27 87.14 37.3 91.5 50 91.5C62.7 91.5 73 87.14 73 83L73 64C72 61 71.3 58 71.6 55C72 52.5 73 51 73 49L73 20Z`;

  window.ITENS18 = { milho, laranja, 'milho-em-conserva': lata };
})();
