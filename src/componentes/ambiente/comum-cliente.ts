// Peças do navegador usadas por todas as abas de Meio ambiente: ▶, textos que mudam e a busca de cidade.
export const P = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ''));
export const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const marcar = (el: Element, nome: string, on: boolean) => el.toggleAttribute(nome, on);

// ▶ comum: anda de 0 ao fim; qualquer escolha da pessoa para. Com movimento reduzido, vai direto ao fim.
export function tocador(raiz: HTMLElement, n: number, ms: number, ir: (i: number, tocando: boolean) => void) {
  const b = raiz.querySelector<HTMLButtonElement>('[data-am-play]')!;
  let t: number | null = null, i = 0;
  const parar = () => {
    if (t) clearInterval(t);
    t = null; b.parentElement!.classList.remove('fm-tocando'); b.setAttribute('aria-label', b.dataset.rotTocar!);
  };
  b.addEventListener('click', () => {
    if (t) { parar(); ir(i, false); return; }
    if (parado()) { ir(n - 1, false); return; }
    i = 0; ir(0, true); b.parentElement!.classList.add('fm-tocando'); b.setAttribute('aria-label', b.dataset.rotPausar!);
    t = window.setInterval(() => { if (i >= n - 1) { parar(); ir(i, false); } else ir(++i, true); }, ms);
  });
  return parar;
}
export const textos = (raiz: HTMLElement, v: Record<string, any>) => raiz.querySelectorAll<HTMLElement>('[data-am-t]').forEach((el) => { el.textContent = String(v[el.dataset.amT!] ?? ''); });

// Põe as linhas na ordem nova; quem troca de lugar desliza até ele (a que sobe vai por cima). Não desliza com movimento reduzido.
export function reordenar(lista: HTMLElement, linhas: HTMLElement[], nova: number[], deslizar = true) {
  const de = linhas.map((e) => e.getBoundingClientRect().top), f = document.activeElement as HTMLElement | null;
  linhas.forEach((e) => e.getAnimations().forEach((a) => a instanceof CSSTransition || a.cancel()));
  lista.append(...nova.map((k) => linhas[k])); if (f && f !== document.activeElement && lista.contains(f)) f.focus({ preventScroll: true });
  if (!deslizar || parado() || document.hidden) return;
  linhas.forEach((e, k) => { const d = de[k] - e.getBoundingClientRect().top, z = d > 0 ? 1 : 0; if (d) e.animate([{ transform: `translateY(${d}px)`, zIndex: z }, { transform: 'none', zIndex: z }], { duration: 450, easing: 'cubic-bezier(.3, .7, .3, 1)' }); });
}

export type Cidade = { c: string; n: string; uf: string; a: number };
// Campo "buscar cidade" com sugestões; a lista de cidades só é baixada quando a pessoa usa o campo.
export function buscaCidade(raiz: HTMLElement, arquivo: string, T: { nada: string; erro: string }, escolhida: (c: Cidade) => void) {
  const lista = raiz.querySelector<HTMLElement>('[data-am-sugestoes]')!, campo = raiz.querySelector<HTMLInputElement>('[data-am-busca]')!;
  const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let cidades: Promise<(Cidade & { b: string })[]> | null = null;
  const baixar = () => (cidades ??= fetch(arquivo).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((xs: [string, string, string, number][]) => xs.map(([c, n, uf, a]) => ({ c, n, uf, a, b: norm(n) }))).catch((e) => { cidades = null; throw e; }));
  const aviso = (t: string) => { lista.innerHTML = ''; const li = document.createElement('li'); li.className = 'am-aviso'; li.textContent = t; lista.append(li); lista.hidden = false; };
  const escolher = (c: Cidade) => { escolhida(c); campo.value = `${c.n} (${c.uf})`; lista.hidden = true; };
  campo.addEventListener('focus', () => { campo.select(); baixar().catch(() => {}); });
  campo.addEventListener('input', async () => {
    const t = norm(campo.value.trim());
    if (t.length < 2) { lista.hidden = true; return; }
    let todas; try { todas = await baixar(); } catch { aviso(T.erro); return; }
    if (norm(campo.value.trim()) !== t) return;
    const achadas = todas.filter((c) => c.b.includes(t)).sort((x, y) => Number(y.b === t) - Number(x.b === t) || Number(y.b.startsWith(t)) - Number(x.b.startsWith(t)) || x.n.localeCompare(y.n)).slice(0, 7);
    if (!achadas.length) { aviso(T.nada); return; }
    lista.innerHTML = '';
    for (const c of achadas) { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = `${c.n} (${c.uf})`; b.addEventListener('click', () => escolher(c)); li.append(b); lista.append(li); }
    lista.hidden = false;
  });
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') lista.hidden = true;
    if (e.key === 'Enter') { e.preventDefault(); lista.querySelector('button')?.click(); }
  });
  document.addEventListener('click', (e) => { if (!raiz.contains(e.target as Node)) lista.hidden = true; });
}
