// Player único no navegador. Uso: const pl = ligarPlayer(raiz, { ms, ir }) com o Player.astro dentro de raiz.
// ms = tempo em cada posição na velocidade 1×. ir(y, tocando) desenha a posição; y é inteiro, ou quebrado com continuo: true (o desenho desliza).
// antes() roda antes de tocar (ex.: baixar os anos) e devolve false para desistir.
// Com movimento reduzido, nada desliza: anda de uma posição para a outra, no mesmo tempo.
const VELOCIDADES = [1, 2, 4];
export interface OpcoesPlayer { ms: number; ir: (y: number, tocando: boolean) => void; continuo?: boolean; antes?: () => Promise<boolean> }
export function ligarPlayer(raiz: ParentNode, { ms, ir, continuo = false, antes }: OpcoesPlayer) {
  const el = raiz.querySelector<HTMLElement>('[data-pl]')!, q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const play = q('[data-pl-play]'), faixa = q<HTMLInputElement>('[data-pl-faixa]'), agora = q('[data-pl-agora]'), vel = q('[data-pl-vel]');
  const pos = JSON.parse(el.dataset.pl!) as string[], calmo = matchMedia('(prefers-reduced-motion: reduce)');
  let a = 0, b = pos.length - 1, y = Number(faixa.value), v = 1, on = false, quadro = 0, vez = 0, mexeu = false;
  const inteiro = () => Math.floor(y + 1e-6);
  function pintar() {
    const i = inteiro(), reto = calmo.matches ? i : y;
    el.style.setProperty('--p', String(b > a ? (reto - a) / (b - a) : 1));
    if (agora.textContent !== pos[i]) agora.textContent = pos[i];
    faixa.value = String(i); faixa.setAttribute('aria-valuetext', pos[i]);
  }
  const nomear = () => play.setAttribute('aria-label', (on ? play.dataset.pausar : mexeu && y >= b ? play.dataset.denovo : play.dataset.tocar)!);
  function estado(novo: boolean) { on = novo; vez++; cancelAnimationFrame(quadro); el.classList.toggle('pl-tocando', on); nomear(); }
  /** Para onde está, sem redesenhar. */
  const parar = () => { if (on) { estado(false); y = inteiro(); pintar(); } };
  /** Mostra a posição i no player, sem chamar ir (quem chama já desenhou). */
  const por = (i: number) => { y = i; pintar(); if (!on) nomear(); };
  async function tocar() {
    if (!mexeu || y >= b) y = a; // na primeira vez, e depois do fim, começa do começo
    mexeu = true; estado(true); const eu = vez;
    if (antes && !(await antes())) { if (eu === vez) estado(false); return; }
    if (eu !== vez) return; // pausado enquanto esperava
    let ultimo = -1, t0 = performance.now();
    const mostrar = () => { pintar(); const x = continuo && !calmo.matches ? y : inteiro(); if (x !== ultimo) { ultimo = x; ir(x, true); } };
    mostrar();
    const anda = (t: number) => {
      // aba escondida não acumula tempo: continua de onde estava
      y = Math.min(b, y + (Math.min(250, Math.max(0, t - t0)) / ms) * v); t0 = t; mostrar();
      if (eu !== vez) return;
      if (y >= b) { estado(false); ir(b, false); } else quadro = requestAnimationFrame(anda);
    };
    quadro = requestAnimationFrame(anda);
  }
  play.addEventListener('click', () => { if (on) { parar(); ir(y, false); } else tocar(); });
  faixa.addEventListener('input', () => { const i = Number(faixa.value); mexeu = true; parar(); por(i); ir(i, false); });
  vel.addEventListener('click', () => {
    v = VELOCIDADES[(VELOCIDADES.indexOf(v) + 1) % VELOCIDADES.length]; vel.textContent = `${v}×`;
    vel.setAttribute('aria-label', vel.dataset.plVel!.replace('{v}', String(v)));
  });
  return {
    parar, tocando: () => on, agora: inteiro,
    /** A pessoa escolheu a posição i fora do player (ex.: clicou numa barra). */
    escolher: (i: number) => { mexeu = true; parar(); por(i); ir(i, false); },
    por,
    /** Só as posições de i a j valem (ex.: medida que começa mais tarde). */
    limites: (i: number, j: number) => { a = i; b = j; faixa.min = String(a); faixa.max = String(b); q('[data-pl-de]').textContent = pos[a]; q('[data-pl-ate]').textContent = pos[b]; faixa.setAttribute('aria-label', faixa.dataset.rot!.replace('{a}', pos[a]).replace('{b}', pos[b])); y = Math.min(b, Math.max(a, y)); pintar(); },
  };
}
