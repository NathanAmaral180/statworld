// Faz a Serra e o Planetinha andarem. Recebe os números de um lugar (um vetor por ano) e o ano, que pode ser quebrado durante o ▶:
// o desenho desliza entre dois anos medidos, mas o número escrito é sempre o de um ano medido.
import { P } from './comum-cliente';
import type { Lugar } from '../../lib/ambiente-terra-forma';
import { SERRA, aparece, arco, fatia, morro, numero, ordemDaLista, passo, silhueta, voltas } from '../../lib/ambiente-terra-desenho';
export function ligarDesenhos(raiz: HTMLElement, classes: { id: string; nome: string }[], ini: number, T: any) {
  const todos = <T extends Element = HTMLElement>(s: string, e: Element = raiz) => [...e.querySelectorAll<T>(s)];
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const morros = todos('[data-ts="serra"] .ts-m'), lista = raiz.querySelector<HTMLElement>('[data-ts-lista]');
  const linhas = todos('[data-ts-lista] [data-k]').sort((a, b) => Number(a.dataset.k) - Number(b.dataset.k)); // na ordem das classes, como os morros
  const globos = todos<SVGGElement>('[data-globo] > g[data-k]'), clips = todos<SVGPathElement>('[data-clip]');
  // A volta inteira de cada silhueta fica pronta; o ▶ só muda o recorte e quais aparecem.
  const sil = globos.map((g, k) => { const { n, d } = passo(classes[k].id), e = g.querySelector('[data-sil]')!; e.innerHTML = Array.from({ length: n }, (_, i) => silhueta(classes[k].id, i)).join(''); return { d, pecas: [...e.children] as SVGGElement[] }; });
  let L: Lugar, ano = 0, agora: number[] = [], quadro = 0, foco = -1;
  const noAno = (y: number) => { const i = Math.floor(y), u = y - i, a = L.s[i]; return u ? a.map((v, k) => v + (L.s[i + 1][k] - v) * u) : a; };
  function pintar(v: number[]) {
    agora = v;
    morros.forEach((m, k) => { m.querySelector('[data-ds]')!.setAttribute('d', morro(v[k], SERRA.s)); m.querySelector('[data-d]')!.setAttribute('d', morro(v[k])); m.querySelector<HTMLElement>('[data-n]')!.style.bottom = `${v[k]}%`; });
    if (globos.length) voltas(v).forEach(([a0, a1], k) => {
      globos[k].querySelector('[data-arco]')!.setAttribute('d', arco(a0, a1)); clips[k].setAttribute('d', fatia(a0, a1));
      sil[k].pecas.forEach((p, i) => { const sim = aparece(i, sil[k].d, a0, a1); if ((p.style.display !== 'none') !== sim) p.style.display = sim ? '' : 'none'; });
    });
  }
  const num = (i: number, k: number) => numero(L.s[i][k], L.dec, L.x.includes(k));
  const porExtenso = (i: number, k: number) => num(i, k).replace('<0,1', T.menosDec).replace('<1', T.menos);
  const frase = (i: number, k: number) => P(T.valor, { uso: classes[k].nome, v: porExtenso(i, k), ano: ini + i }) + (i ? ' ' + P(T.antes, { ini, v: porExtenso(0, k) }) : '');
  // Lista do maior para o menor: quando um uso passa outro, as linhas deslizam até o lugar novo (a que sobe vai por cima).
  let fila = lista ? [...lista.children].map((e) => (e as HTMLElement).dataset.k).join() : '';
  function ordenar(i: number) {
    if (!lista) return;
    const nova = ordemDaLista(classes, L.s[i], L.x); if (nova.join() === fila) return;
    const primeira = !agora.length, de = linhas.map((e) => e.getBoundingClientRect().top), f = document.activeElement as HTMLElement | null;
    fila = nova.join(); linhas.forEach((e) => e.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel()));
    lista.append(...nova.map((k) => linhas[k])); if (f && f !== document.activeElement && lista.contains(f)) f.focus({ preventScroll: true });
    if (primeira || calmo() || document.hidden) return;
    linhas.forEach((e, k) => { const d = de[k] - e.getBoundingClientRect().top, z = d > 0 ? 1 : 0; if (d) e.animate([{ transform: `translateY(${d}px)`, zIndex: z }, { transform: 'none', zIndex: z }], { duration: 450, easing: 'cubic-bezier(.3, .7, .3, 1)' }); });
  }
  function escrever() {
    const i = Math.floor(ano + 1e-6), v = L.s[i];
    [morros, linhas].forEach((g) => g.forEach((e, k) => { e.querySelector('[data-n]')!.textContent = num(i, k); e.classList.toggle('zero', v[k] < 0.05); e.setAttribute('aria-label', frase(i, k)); })); ordenar(i);
    todos('[data-ts-ano]').forEach((e) => (e.textContent = String(ini + i))); todos('[data-ts-lugar]').forEach((e) => (e.textContent = L.n)); raiz.querySelector('[data-globo]')?.setAttribute('aria-label', P(T.aria, { lugar: L.n, ano: ini + i }));
    const dica = foco < 0 ? P(T.dica, { ini }) : frase(i, foco);
    todos('[data-ts-dica]').forEach((e) => (e.textContent = dica));
  }
  function focar(k: number) {
    if (k === foco) return; foco = k;
    todos('[data-ts]').forEach((t) => { t.classList.toggle('ts-foco', k >= 0); todos<Element>('[data-k]', t).forEach((e) => e.classList.toggle('ts-sim', Number((e as HTMLElement).dataset.k) === k)); }); escrever();
  }
  todos<HTMLElement>('[data-ts] [data-k]').forEach((e) => {
    const k = Number(e.dataset.k);
    e.addEventListener('pointerenter', (x) => { if ((x as PointerEvent).pointerType === 'mouse') focar(k); }); e.addEventListener('pointerleave', (x) => { if ((x as PointerEvent).pointerType === 'mouse') focar(-1); });
    e.addEventListener('focus', () => { if (e.matches(':focus-visible')) focar(k); }); e.addEventListener('blur', () => focar(-1));
    e.addEventListener('click', (x) => { if ((x as PointerEvent).pointerType !== 'mouse') focar(foco === k ? -1 : k); });
  });
  return {
    /** Troca de lugar ou salto de ano: desliza em meio segundo. No ▶ (direto), desenha na hora. */
    mostrar(lugar: Lugar, y: number, direto = false) {
      const troca = lugar !== L; L = lugar; ano = y; cancelAnimationFrame(quadro);
      if (troca) todos('[data-ts="serra"] .ts-m').forEach((m, k) => m.querySelector('[data-d0]')!.setAttribute('d', morro(L.s[0][k])));
      escrever(); const alvo = noAno(y);
      if (direto || !agora.length || calmo() || document.hidden) return pintar(alvo);
      const de = agora, t0 = performance.now(), anda = (t: number) => { const u = Math.min(1, Math.max(0, (t - t0) / 450)), f = 1 - (1 - u) ** 3; pintar(alvo.map((v, k) => de[k] + (v - de[k]) * f)); if (u < 1) quadro = requestAnimationFrame(anda); };
      quadro = requestAnimationFrame(anda);
    },
    calmo,
  };
}
