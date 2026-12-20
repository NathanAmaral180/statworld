// Desastres, Áreas protegidas e Bichos ameaçados no navegador: busca da cidade, áreas nascendo (▶) e o agrupar dos bichos.
import { buscaCidade, textos, tocador } from './comum-cliente';
import { linhaDoTempo, listaDeAreas } from '../../lib/ambiente-cidade';

function cidade(raiz: HTMLElement) {
  const d = JSON.parse(raiz.dataset.amCidade!) as { modo: 'desastres' | 'areas'; pasta: string; ctx: any; nada: string; erro: string };
  const onde = raiz.querySelector<HTMLElement>('[data-am-minha]')!, guardados = new Map<string, Promise<any>>();
  const baixar = (uf: string) => {
    if (!guardados.has(uf)) guardados.set(uf, fetch(`${d.pasta}/${d.modo}/${uf}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { guardados.delete(uf); throw e; }));
    return guardados.get(uf)!;
  };
  let pedido = 0;
  buscaCidade(raiz, `${d.pasta}/cidades.json`, d, async (c) => {
    const eu = ++pedido, nome = `${c.n} (${c.uf})`;
    let t; try { t = await baixar(c.uf); } catch { if (eu === pedido) onde.textContent = d.erro; return; }
    if (eu !== pedido) return;
    onde.innerHTML = d.modo === 'desastres' ? linhaDoTempo(nome, t[c.c] ?? [], d.ctx) : listaDeAreas(nome, t[c.c] ?? [], d.ctx);
  });
}

function nascer(raiz: HTMLElement) {
  const anos = JSON.parse(raiz.dataset.amNascer!) as any[], corte = raiz.querySelector<SVGRectElement>('[data-am-corte]')!;
  const faixa = raiz.querySelector<HTMLInputElement>('[data-am-faixa]')!, w = raiz.querySelector<HTMLElement>('[data-am-w]')!;
  function ir(i: number) {
    const a = anos[i], x = (i / (anos.length - 1)) * 1000;
    corte.setAttribute('x', String(x)); corte.setAttribute('width', String(1000 - x));
    faixa.value = String(i); faixa.setAttribute('aria-valuetext', `${a.ano}: ${a.total}`);
    w.style.width = `${a.w}%`; textos(raiz, a);
  }
  const parar = tocador(raiz, anos.length, 110, ir);
  faixa.addEventListener('input', () => { parar(); ir(Number(faixa.value)); });
}

function bichos(raiz: HTMLElement) {
  const d = JSON.parse(raiz.dataset.amBichos!) as { e: [string | null, number, number][]; g: string[]; r: { nome: string; cor: string; id: string }[]; especies: string; dica: string; aria: string; semDado: string };
  const onde = raiz.querySelector<HTMLElement>('[data-am-pontos]')!, qual = raiz.querySelector<HTMLElement>('[data-am-qual]')!;
  const el = (t: string, c = '', txt = '') => { const x = document.createElement(t); if (c) x.className = c; x.textContent = txt; return x; };
  function agrupar(por: 1 | 2) {
    const nomes = por === 1 ? d.g : d.r.map((r) => r.nome), linhas = nomes.map((nome, k) => ({ nome, k, xs: d.e.map((e, i) => ({ e, i })).filter((x) => x.e[por] === k) }));
    if (por === 1) linhas.sort((a, b) => b.xs.length - a.xs.length); else linhas.reverse();
    onde.replaceChildren(...linhas.map((l) => {
      const linha = el('div', 'am-bi-l'), cab = el('div'), p = el('div', 'am-bi-p'), n = String(l.xs.length);
      cab.append(el('b', '', l.nome), el('span', '', n === '1' ? '1 espécie' : d.especies.replace('{n}', n)));
      p.setAttribute('role', 'img'); p.setAttribute('aria-label', d.aria.replace('{grupo}', l.nome).replace('{n}', n));
      for (const x of l.xs) { const i = el('i', 'am-bp'); i.dataset.r = d.r[x.e[2]].id; i.dataset.i = String(x.i); p.append(i); }
      linha.append(cab, p); return linha;
    }));
    qual.textContent = d.dica;
  }
  raiz.querySelectorAll<HTMLElement>('[data-am-por]').forEach((b) => b.addEventListener('click', () => {
    raiz.querySelectorAll('[data-am-por]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); agrupar(Number(b.dataset.amPor) as 1 | 2);
  }));
  const mostrar = (e: Event) => {
    const p = (e.target as Element).closest<HTMLElement>('[data-i]'); if (!p) return;
    const [nome, g, r] = d.e[Number(p.dataset.i)];
    raiz.querySelector('.am-bp[data-on]')?.removeAttribute('data-on'); p.setAttribute('data-on', '');
    const n = el('i', '', nome ?? d.semDado); n.lang = 'la'; qual.replaceChildren(n, ` · ${d.g[g]} · ${d.r[r].nome}`);
  };
  onde.addEventListener('click', mostrar); onde.addEventListener('mouseover', mostrar);
}

document.querySelectorAll<HTMLElement>('[data-am-cidade]').forEach(cidade);
document.querySelectorAll<HTMLElement>('[data-am-nascer]').forEach(nascer);
document.querySelectorAll<HTMLElement>('[data-am-bichos]').forEach(bichos);
