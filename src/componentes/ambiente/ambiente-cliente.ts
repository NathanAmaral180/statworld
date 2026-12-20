// Tema Meio ambiente no navegador: ▶ e faixa dos anéis e das barras do PRODES, mês e período do calendário,
// e a comparação da área desmatada com uma cidade. O foco (cartão do estado) é de formas-cliente.ts.
import { P, buscaCidade, marcar, textos, tocador, type Cidade } from './comum-cliente';

function aneis(raiz: HTMLElement) {
  const { anos } = JSON.parse(raiz.dataset.amAneis!) as { anos: any[] };
  const grupos = [...raiz.querySelectorAll<SVGGElement>('[data-am-ano]')], aros = [...raiz.querySelectorAll<SVGCircleElement>('[data-am-anel]')];
  const faixa = raiz.querySelector<HTMLInputElement>('[data-am-faixa]')!, meses = [...raiz.querySelectorAll<HTMLElement>('[data-am-meses] span')];
  function ir(i: number, tocando = false) {
    const a = anos[i];
    grupos.forEach((g, k) => g.querySelectorAll('path').forEach((p) => p.classList.toggle('am-fora', tocando && k > i)));
    aros[0].setAttribute('r', a.r1); aros[1].setAttribute('r', a.r2);
    faixa.value = String(i); faixa.setAttribute('aria-valuetext', String(a.ano));
    textos(raiz, a);
    meses.forEach((m, k) => { const x = a.meses[k]; m.style.height = `${x.h ?? 0}%`; m.title = x.rot; marcar(m, 'data-ext', x.ext); marcar(m, 'data-vazio', x.h == null); });
  }
  const parar = tocador(raiz, anos.length, 320, ir);
  faixa.addEventListener('input', () => { parar(); ir(Number(faixa.value)); });
  grupos.forEach((g, i) => g.addEventListener('click', () => { parar(); ir(i); }));
}

function calendario(raiz: HTMLElement) {
  const d = JSON.parse(raiz.dataset.amCal!) as { mes: number; meses: string[]; semDado: string; modos: any[] };
  let mes = d.mes, modo = 0;
  const cels = [...raiz.querySelectorAll<HTMLElement>('.am-cel')], mapa = [...raiz.querySelectorAll<SVGPathElement>('[data-am-mapa]')], nota = raiz.querySelector<HTMLElement>('[data-am-nota]')!;
  const cor = (el: Element, c: number) => { if (c) el.setAttribute('data-am-cor', String(c)); else el.removeAttribute('data-am-cor'); marcar(el, 'data-vazio', !c); };
  function ir(m: number) {
    mes = m;
    const M = d.modos[modo];
    raiz.querySelectorAll<HTMLElement>('[data-am-mes]').forEach((e) => { e.textContent = d.meses[m]; });
    raiz.querySelectorAll<HTMLElement>('[data-am-col]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.amCol) === m)));
    for (const p of mapa) { const u = M.uf[p.dataset.amMapa!]; cor(p, u.c[m]); p.querySelector('title')!.textContent = `${p.dataset.nome}: ${u.r[m]}`; }
  }
  function trocar(k: number) {
    modo = k;
    const M = d.modos[k];
    raiz.querySelectorAll<HTMLElement>('[data-am-modo]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.amModo) === k)));
    for (const c of cels) {
      const u = M.uf[c.dataset.amUf!], m = Number(c.dataset.amM);
      cor(c, u.c[m]); marcar(c, 'data-pico', u.p === m); marcar(c, 'data-apur', M.apur === m);
      c.title = `${c.dataset.nome}, ${d.meses[m]}: ${u.r[m]}`;
    }
    nota.textContent = M.nota; nota.hidden = !M.nota;
    ir(mes);
  }
  const parar = tocador(raiz, 12, 650, ir);
  raiz.addEventListener('click', (e) => {
    const el = e.target as Element, col = el.closest<HTMLElement>('[data-am-col]'), cel = el.closest<HTMLElement>('.am-cel'), md = el.closest<HTMLElement>('[data-am-modo]');
    if (md) { parar(); trocar(Number(md.dataset.amModo)); } else if (col || cel) { parar(); ir(Number(col?.dataset.amCol ?? cel!.dataset.amM)); }
  });
}

function prodes(raiz: HTMLElement) {
  const anos = JSON.parse(raiz.dataset.amProdes!) as any[];
  const barras = [...raiz.querySelectorAll<HTMLButtonElement>('[data-am-i]')], faixa = raiz.querySelector<HTMLInputElement>('[data-am-faixa]')!;
  const linhas = [...raiz.querySelectorAll<HTMLElement>('[data-am-lista] li')], selo = raiz.querySelector<HTMLElement>('[data-am-est]')!;
  function ir(i: number) {
    const a = anos[i];
    barras.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    faixa.value = String(i); faixa.setAttribute('aria-valuetext', `${a.ano}: ${a.total} km²`);
    textos(raiz, a); selo.hidden = !a.est;
    linhas.forEach((l, k) => { const u = a.ufs[k]; l.children[0].textContent = u.nome; (l.children[1].firstElementChild as HTMLElement).style.width = `${u.w}%`; l.children[2].textContent = u.v; });
  }
  const parar = tocador(raiz, anos.length, 320, ir);
  faixa.addEventListener('input', () => { parar(); ir(Number(faixa.value)); });
  barras.forEach((b, i) => b.addEventListener('click', () => { parar(); ir(i); }));
}

function tamanho(raiz: HTMLElement) {
  const d = JSON.parse(raiz.dataset.amTamanho!) as { v: number; cidade: Cidade; contorno: string | null; arquivo: string; textos: Record<string, string> };
  const T = d.textos, MAX = 200, q = (s: string) => raiz.querySelector<HTMLElement>(s)!;
  const nf = (v: number, c = 0) => new Intl.NumberFormat('pt-BR', { maximumFractionDigits: c }).format(v);
  const figs = q('[data-am-figs]');
  // O desenho da cidade de referência é o contorno dela; as outras aparecem como quadrados.
  let caixa = '0 0 10 10';
  if (d.contorno) {
    const n = d.contorno.match(/-?\d+(?:\.\d+)?/g)!.map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2 === 1);
    caixa = `${Math.min(...x)} ${Math.min(...y)} ${Math.max(...x) - Math.min(...x)} ${Math.max(...y) - Math.min(...y)}`;
  }
  function mostrar(c: Cidade) {
    const r = d.v / c.a, nome = `${c.n} (${c.uf})`, area = nf(c.a, c.a < 100 ? 1 : 0);
    q('[data-am-frase]').textContent = r >= 1 ? P(T.vezes, { v: nf(r, r < 100 ? 1 : 0), cidade: nome, area }) : P(T.parte, { v: nf(r * 100, r < 0.1 ? 1 : 0), cidade: nome, area });
    const total = Math.ceil(r - 1e-9), n = Math.min(total, MAX), proprio = c.c === d.cidade.c && d.contorno;
    figs.style.setProperty('--t', `${n <= 6 ? 88 : n <= 24 ? 56 : n <= 80 ? 32 : 20}px`);
    figs.style.gap = n > 24 ? '5px' : '';
    figs.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), f = document.createElementNS('http://www.w3.org/2000/svg', proprio ? 'path' : 'rect');
      s.setAttribute('viewBox', proprio ? caixa : '0 0 10 10');
      if (proprio) f.setAttribute('d', d.contorno!); else { f.setAttribute('width', '10'); f.setAttribute('height', '10'); }
      // A última figura mostra só a parte que falta (a figura inteira fica apagada por trás).
      const parte = i === total - 1 ? r - (total - 1) : 1;
      if (parte < 0.999) { const g = f.cloneNode() as SVGElement; g.style.opacity = '.18'; s.append(g); f.style.clipPath = `inset(0 ${(100 - parte * 100).toFixed(1)}% 0 0)`; }
      s.append(f); figs.append(s);
    }
    q('[data-am-limite]').textContent = [T.quadrado, total > MAX ? P(T.limite, { n: MAX, total: nf(total) }) : ''].filter(Boolean).join(' ');
  }
  buscaCidade(raiz, d.arquivo, { nada: T.nada, erro: T.erro }, mostrar);
  mostrar(d.cidade);
}

document.querySelectorAll<HTMLElement>('[data-am-aneis]').forEach(aneis);
document.querySelectorAll<HTMLElement>('[data-am-cal]').forEach(calendario);
document.querySelectorAll<HTMLElement>('[data-am-prodes]').forEach(prodes);
document.querySelectorAll<HTMLElement>('[data-am-tamanho]').forEach(tamanho);
