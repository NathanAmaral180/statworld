// Tema Transporte no navegador: ligar e desligar camadas do mapa de linhas e pontos, "Ver todas" nas fitas das BRs
// e aproximar um estado (teste de 15 dez 2026, para levar depois a outros mapas).
// O foco (cartão do estado ou da BR) é o mesmo das outras formas: formas-cliente.ts.
//
// Aproximar: 1º clique num estado → o mapa anda até ele (os outros ficam apagados) e baixa o traçado detalhado do estado
// (/dados/<país>/transporte/detalhe/<UF>.json); 2º clique no mesmo estado → abre a página dele no tema, se existir
// (senão, avisa "em breve"). No celular, o 2º toque abre o cartão do estado. Voltar: botão "← Brasil inteiro", Esc, ou clicar fora dos estados.
type Zoom = { detalhe: string; abrir: Record<string, string>; classes: Record<string, Record<string, string>>; textos: Record<string, string> };
const NS = 'http://www.w3.org/2000/svg';
const P = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const toque = () => matchMedia('(hover: none)').matches;

function aproximar(rede: HTMLElement) {
  const z: Zoom = JSON.parse(rede.dataset.trZoom!);
  const svg = rede.querySelector<SVGSVGElement>('svg')!;
  const barra = rede.querySelector<HTMLElement>('[data-tr-zoom-barra]')!;
  const txt = rede.querySelector<HTMLElement>('[data-tr-zoom-txt]')!;
  const vb0 = svg.dataset.vb!.split(' ').map(Number);
  let vb = [...vb0], atual: string | null = null, anim = 0;
  const cache: Record<string, Promise<any>> = {};
  const pontos = [...svg.querySelectorAll<SVGElement>('[data-r]')];

  // Pontos (aeroportos, portos) não crescem junto com o zoom: crescem só um pouco (raiz da escala).
  function pontosNaEscala(esc: number) {
    const k = 1 / Math.sqrt(esc);
    for (const el of pontos) {
      const r = Number(el.dataset.r) * k;
      if (el.tagName === 'circle') el.setAttribute('r', String(r));
      else { const x = Number(el.dataset.x), y = Number(el.dataset.y); el.setAttribute('x', String(x - r)); el.setAttribute('y', String(y - r)); el.setAttribute('width', String(r * 2)); el.setAttribute('height', String(r * 2)); }
    }
  }
  function irPara(alvo: number[]) {
    cancelAnimationFrame(anim);
    const de = [...vb], t0 = performance.now(), dur = parado() ? 0 : 650;
    const passo = (t: number) => {
      const a = dur ? Math.min(1, (t - t0) / dur) : 1, e = a < 0.5 ? 4 * a * a * a : 1 - Math.pow(-2 * a + 2, 3) / 2;
      vb = de.map((v, i) => v + (alvo[i] - v) * e);
      svg.setAttribute('viewBox', vb.join(' '));
      pontosNaEscala(vb0[2] / vb[2]);
      if (a < 1) anim = requestAnimationFrame(passo);
    };
    anim = requestAnimationFrame(passo);
  }
  // Caixa do estado com folga, na mesma proporção do mapa (para não deformar).
  function caixaDe(uf: string) {
    const b = svg.querySelector<SVGPathElement>(`.tr-uf[data-uf="${uf}"]`)!.getBBox();
    const folga = Math.max(b.width, b.height) * 0.12 + 6;
    let w = b.width + folga * 2, h = b.height + folga * 2;
    const prop = vb0[2] / vb0[3];
    if (w / h > prop) h = w / prop; else w = h * prop;
    return [b.x + b.width / 2 - w / 2, b.y + b.height / 2 - h / 2, w, h];
  }
  function detalhe(uf: string, nome: string) {
    svg.querySelectorAll('.tr-det').forEach((g) => g.remove());
    txt.textContent = P(z.textos.carregando, { estado: nome });
    (cache[uf] ??= fetch(z.detalhe.replace('{uf}', uf)).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }))
      .then((d) => {
        if (atual !== uf) return;
        for (const [camada, grupos] of Object.entries<Record<string, string>>({ trilhos: d.trilhos, estradas: d.estradas, rios: d.rios })) {
          const g = svg.querySelector(`g[data-tr-g="${camada}"]`); if (!g) continue;
          const det = document.createElementNS(NS, 'g'); det.setAttribute('class', 'tr-det');
          // Na mesma ordem do traçado simples (o que vem por cima continua por cima), e só as situações que o mapa mostra.
          for (const p of g.querySelectorAll<SVGPathElement>('path.tr-grosso')) {
            const sit = p.dataset.trSit!, dd = grupos[sit]; if (!dd) continue;
            const n = document.createElementNS(NS, 'path');
            n.setAttribute('class', `tr-l ${z.classes[camada][sit]}`); n.setAttribute('d', dd); n.setAttribute('vector-effect', 'non-scaling-stroke');
            det.appendChild(n);
          }
          g.appendChild(det);
        }
        rede.classList.add('tr-com-detalhe');
        txt.textContent = P(toque() ? z.textos.dicaToque : z.textos.dica, { estado: nome });
      })
      .catch(() => { if (atual === uf) txt.textContent = z.textos.erro; delete cache[uf]; });
  }
  function entrar(uf: string, nome: string) {
    atual = uf;
    rede.classList.add('tr-aproximado'); rede.classList.remove('tr-com-detalhe');
    svg.querySelectorAll('.tr-uf').forEach((p) => p.classList.toggle('tr-este', (p as SVGElement).dataset.uf === uf));
    barra.hidden = false;
    irPara(caixaDe(uf));
    detalhe(uf, nome);
  }
  function sair() {
    if (!atual) return;
    atual = null;
    rede.classList.remove('tr-aproximado', 'tr-com-detalhe');
    svg.querySelectorAll('.tr-det').forEach((g) => g.remove());
    svg.querySelectorAll('.tr-este').forEach((p) => p.classList.remove('tr-este'));
    barra.hidden = true; txt.textContent = '';
    irPara(vb0);
  }
  function clicar(el: SVGElement, e: Event) {
    const uf = el.dataset.uf!, nome = el.dataset.nome!;
    // No celular o cartão sobe por cima do mapa: o 1º toque só aproxima, o 2º abre o cartão (o foco cuida dele).
    if (toque() && rede.querySelector('[data-foco]')) {
      if (atual !== uf) { e.stopPropagation(); entrar(uf, nome); }
      return;
    }
    if (atual === uf) {
      // 2º clique: abrir o estado. Não deixa o clique chegar ao foco (que soltaria o cartão).
      e.stopPropagation();
      if (z.abrir[uf]) location.href = z.abrir[uf];
      else txt.textContent = P(z.textos.breve, { estado: nome });
      return;
    }
    entrar(uf, nome);
  }
  svg.addEventListener('click', (e) => {
    const el = (e.target as Element).closest<SVGElement>('.tr-uf');
    if (el) clicar(el, e); else if (atual) sair();
  });
  svg.addEventListener('keydown', (e) => {
    const el = (e.target as Element).closest<SVGElement>('.tr-uf');
    if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); clicar(el, e); }
  });
  rede.querySelector('[data-tr-zoom-volta]')!.addEventListener('click', (e) => { e.stopPropagation(); sair(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') sair(); });
  // O × do cartão (foco solto) também volta ao Brasil.
  document.addEventListener('fm:foco', (e) => { if ((e as CustomEvent).detail == null && atual && svg.querySelector('[data-foco]')) sair(); });
}

function iniciar() {
  document.querySelectorAll<HTMLElement>('[data-tr-rede]').forEach((rede) => {
    rede.querySelectorAll<HTMLInputElement>('[data-tr-camada]').forEach((cx) => {
      cx.addEventListener('change', () => {
        const id = cx.dataset.trCamada!;
        rede.querySelectorAll<SVGGElement | HTMLElement>(`[data-tr-g="${id}"], [data-tr-leg="${id}"]`).forEach((g) => { g.hidden = !cx.checked; });
      });
    });
    if (rede.dataset.trZoom) aproximar(rede);
  });
  document.querySelectorAll<HTMLButtonElement>('[data-tr-ver]').forEach((b) => {
    let aberto = false;
    b.addEventListener('click', () => {
      aberto = !aberto;
      b.closest('.tr-fitas')?.querySelectorAll<HTMLElement>('[data-tr-extra]').forEach((f) => { f.hidden = !aberto; });
      b.textContent = (aberto ? b.dataset.menos : b.dataset.mais) ?? '';
    });
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
