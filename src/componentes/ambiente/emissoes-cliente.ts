// Aba Emissões no navegador: o ano a ano (player, estado, lista que troca de lugar) e a busca da cidade.
import { P, buscaCidade, reordenar, textos } from './comum-cliente';
import { ligarPlayer } from '../player/player-cliente';
import { areas, bruta, linhaCidade, ordem, quanto, type CtxCidade, type Gases, type GasesCidade } from '../../lib/ambiente-emissoes-forma';

type Estado = { uf: Gases; c: Record<string, GasesCidade> };
const guardados = new Map<string, Promise<Estado>>();
const baixar = (pasta: string, uf: string) => {
  if (!guardados.has(uf)) guardados.set(uf, fetch(`${pasta}/emissoes/${uf}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { guardados.delete(uf); throw e; }));
  return guardados.get(uf)!;
};

function tempo(raiz: HTMLElement) {
  const d = JSON.parse(raiz.dataset.emTempo!) as { br: Gases; ini: number; pasta: string; T: { aria: string; erro: string } };
  const um = <E extends Element = HTMLElement>(s: string) => raiz.querySelector<E>(s)!, svg = um<SVGSVGElement>('[data-em-svg]'), frente = um('[data-em-frente]'), lista = um('[data-em-lista]'), sel = um<HTMLSelectElement>('[data-am-uf]'), erro = um('[data-em-erro]');
  const linhas = [...lista.querySelectorAll<HTMLElement>('[data-k]')].sort((a, b) => Number(a.dataset.k) - Number(b.dataset.k)), n = d.br.r.length - 1;
  let g = d.br, visto = n, fila = [...lista.children].map((e) => (e as HTMLElement).dataset.k).join(), pedido = 0;
  function escrever(i: number) {
    visto = i; const v = g.f.map((x) => x[i]), mx = Math.max(1, ...v), t = bruta(g, i), nova = ordem(v);
    textos(raiz, { t: quanto(t), r: quanto(-g.r[i]), l: quanto(t + g.r[i]), ano: d.ini + i });
    linhas.forEach((e, k) => { e.querySelector('[data-n]')!.textContent = quanto(v[k]); e.querySelector<HTMLElement>('s')!.style.width = `${(Math.max(v[k], 0) / mx) * 100}%`; e.classList.toggle('zero', v[k] === 0); });
    if (nova.join() !== fila) { fila = nova.join(); reordenar(lista, linhas, nova); }
  }
  const player = ligarPlayer(raiz, { ms: 500, continuo: true, ir: (y) => { frente.style.left = `${(y / n) * 100}%`; const i = Math.floor(y + 1e-6); if (i !== visto) escrever(i); } });
  function trocar(novo: Gases) {
    g = novo; const a = areas(g);
    a.d.forEach((x, k) => svg.querySelector(`[data-em-s="${k}"]`)!.setAttribute('d', x));
    svg.querySelector('[data-em-rem]')!.setAttribute('d', a.rem); svg.querySelector('[data-em-liq]')!.setAttribute('d', a.liq);
    const z = svg.querySelector('[data-em-zero]')!; z.setAttribute('y1', String(a.zero)); z.setAttribute('y2', String(a.zero));
    um('[data-em-marcas]').replaceChildren(...a.marcas.map((m) => { const s = document.createElement('span'); s.style.top = `${m.y}%`; s.textContent = m.t; return s; }));
    svg.setAttribute('aria-label', P(d.T.aria, { lugar: g.n })); escrever(Math.floor(player.agora() + 1e-6));
  }
  let certo = 'BR';
  sel.addEventListener('change', async () => {
    const eu = ++pedido, uf = sel.value; erro.textContent = '';
    if (uf === 'BR') { certo = uf; trocar(d.br); return; }
    try { const e = await baixar(d.pasta, uf); if (eu === pedido) { certo = uf; trocar(e.uf); } } catch { if (eu === pedido) { sel.value = certo; erro.textContent = d.T.erro; } }
  });
  svg.parentElement!.addEventListener('click', (e) => { const r = svg.getBoundingClientRect(); player.escolher(Math.max(0, Math.min(n, Math.round(((e.clientX - r.left) / r.width) * n)))); });
}

function cidade(raiz: HTMLElement) {
  const d = JSON.parse(raiz.dataset.emCidade!) as { pasta: string; ctx: CtxCidade; nada: string; erro: string; semCidade: string }, onde = raiz.querySelector<HTMLElement>('[data-am-minha]')!;
  let pedido = 0;
  buscaCidade(raiz, `${d.pasta}/cidades.json`, d, async (c) => {
    const eu = ++pedido, nome = `${c.n} (${c.uf})`; let t: GasesCidade | undefined;
    try { t = (await baixar(d.pasta, c.uf)).c[c.c]; } catch { if (eu === pedido) onde.textContent = d.erro; return; }
    if (eu !== pedido) return;
    if (t) onde.innerHTML = linhaCidade(nome, t, d.ctx, true); else onde.textContent = P(d.semCidade, { cidade: nome });
  });
}
document.querySelectorAll<HTMLElement>('[data-em-tempo]').forEach(tempo);
document.querySelectorAll<HTMLElement>('[data-em-cidade]').forEach(cidade);
