// Comportamento das formas do molde novo (rodada 14), no navegador.
// Foco único por página: "fixo" (clique/toque) e "prévia" (mouse em cima); foco = prévia ou fixo.
// Todo elemento com data-foco="<id>" acende junto; o cartão [data-cartao="<id>"] aparece ao lado
// (no celular, sobe de baixo como folha, só depois de um toque).

const celular = () => window.matchMedia('(max-width: 900px)').matches;
const comMouse = () => window.matchMedia('(hover: hover)').matches;

function iniciar() {
  const pagina = document.querySelector<HTMLElement>('[data-fm-pagina]');
  if (!pagina) return;
  let fixo: string | null = celular() ? null : pagina.dataset.fixoInicial || null;
  let previa: string | null = null;
  const lado = document.querySelector<HTMLElement>('[data-fm-lado]');
  const fundo = document.querySelector<HTMLElement>('[data-fm-fundo]');

  function aplicar() {
    const f = previa ?? fixo;
    document.querySelectorAll<HTMLElement | SVGElement>('[data-foco]').forEach((el) => {
      el.classList.toggle('fm-ativo', el.dataset.foco === f);
      if (el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', String(el.dataset.foco === fixo));
    });
    let achou = false;
    document.querySelectorAll<HTMLElement>('[data-cartao]').forEach((c) => {
      const on = c.dataset.cartao === f;
      c.hidden = !on;
      achou ||= on;
    });
    document.querySelectorAll<HTMLElement>('[data-fm-vazio]').forEach((v) => { v.hidden = achou; });
    const aberta = achou && celular();
    lado?.classList.toggle('fm-aberta', aberta);
    fundo?.classList.toggle('fm-aberta', aberta);
    document.dispatchEvent(new CustomEvent('fm:foco', { detail: f }));
  }
  const fixar = (id: string) => { fixo = fixo === id ? null : id; previa = null; aplicar(); };
  const fechar = () => { fixo = null; previa = null; aplicar(); };

  document.addEventListener('click', (e) => {
    const alvo = e.target as Element;
    if (alvo.closest('[data-fm-fechar]') || alvo.closest('[data-fm-fundo]')) return fechar();
    const el = alvo.closest<HTMLElement | SVGElement>('[data-foco]');
    if (el) fixar(el.dataset.foco!);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (fixo || previa)) return fechar();
    const el = (e.target as Element).closest?.<SVGElement>('svg [data-foco]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fixar(el.dataset.foco!); }
  });
  // Prévia: só com mouse (no toque, o "passar por cima" atrapalharia o toque que fixa).
  document.querySelectorAll<HTMLElement>('[data-fm-area]').forEach((area) => {
    area.addEventListener('mouseover', (e) => {
      if (!comMouse()) return;
      const el = (e.target as Element).closest<HTMLElement | SVGElement>('[data-foco]');
      const id = el?.dataset.foco ?? null;
      if (id && id !== previa) { previa = id; aplicar(); }
    });
    area.addEventListener('mouseleave', () => { if (previa) { previa = null; aplicar(); } });
    area.addEventListener('focusin', (e) => {
      const el = (e.target as Element).closest<HTMLElement | SVGElement>('[data-foco]');
      if (el && (e.target as HTMLElement).matches(':focus-visible')) { previa = el.dataset.foco!; aplicar(); }
    });
  });
  // Arrastar a alça da folha para baixo fecha.
  let y0: number | null = null;
  lado?.addEventListener('touchstart', (e) => { if ((e.target as Element).closest('.fm-alca')) y0 = e.touches[0].clientY; }, { passive: true });
  lado?.addEventListener('touchend', (e) => { if (y0 != null && e.changedTouches[0].clientY - y0 > 50) fechar(); y0 = null; });
  // Passou de computador para celular (ou o contrário): reaplica a folha.
  window.matchMedia('(max-width: 900px)').addEventListener('change', aplicar);

  // Seletor de forma: mostra o painel escolhido dentro do mesmo grupo.
  document.querySelectorAll<HTMLElement>('[data-fm-seletor]').forEach((sel) => {
    sel.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-forma]');
      if (!b) return;
      const grupo = sel.closest<HTMLElement>('[data-forma-grupo]');
      sel.querySelectorAll('[data-forma]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      grupo?.querySelectorAll<HTMLElement>('[data-forma-painel]').forEach((p) => { p.hidden = p.dataset.formaPainel !== b.dataset.forma; });
    });
  });

  // "Ver todos" / "Mostrar menos".
  document.querySelectorAll<HTMLElement>('[data-fm-todos]').forEach((b) => {
    b.addEventListener('click', () => {
      const lista = b.closest('.fm-lista');
      const todos = !lista?.classList.contains('fm-todos');
      lista?.classList.toggle('fm-todos', todos);
      b.textContent = todos ? b.dataset.rotMenos! : b.dataset.rotMais!;
    });
  });

  document.querySelectorAll<HTMLElement>('[data-fm-anda]').forEach(rankingQueAnda);
  aplicar();
}

// Ranking que anda ano a ano: reordena as linhas, troca barras e valores; ▶ passa os anos sozinho.
function rankingQueAnda(raiz: HTMLElement) {
  const cfg = JSON.parse(raiz.dataset.fmAnda!) as { anos: string[]; top: number; H: number; max: number };
  const linhas = [...raiz.querySelectorAll<HTMLElement>('.fm-anda')].map((el) => ({
    el, id: el.dataset.foco!, nome: el.querySelector('.fm-nome')!.textContent!,
    serie: JSON.parse(el.dataset.serie!) as (number | null)[], rots: JSON.parse(el.dataset.rots!) as string[],
  }));
  const faixa = raiz.querySelector<HTMLInputElement>('[data-fm-ano-faixa]')!;
  const rotAno = raiz.querySelector<HTMLElement>('[data-fm-ano]')!;
  const play = raiz.querySelector<HTMLButtonElement>('[data-fm-play]')!;
  const fora = raiz.querySelector<HTMLElement>('[data-fm-anda-fora]')!;
  const n = cfg.anos.length;
  const ordem = (k: number) => [...linhas].sort((a, b) => (b.serie[k] ?? -Infinity) - (a.serie[k] ?? -Infinity)).map((x) => x.id);
  const antes = ordem(0);
  let i = n - 1, foco: string | null = null, timer: number | null = null;

  function desenhar() {
    const agora = ordem(i);
    for (const x of linhas) {
      const pos = agora.indexOf(x.id), vis = pos < cfg.top, v = x.serie[i];
      const d = antes.indexOf(x.id) - pos;
      x.el.style.transform = `translateY(${(vis ? pos : cfg.top) * cfg.H}px)`;
      x.el.style.opacity = vis ? '1' : '0';
      x.el.style.pointerEvents = vis ? 'auto' : 'none';
      x.el.tabIndex = vis ? 0 : -1;
      x.el.querySelector('.fm-pos')!.textContent = `${pos + 1}º`;
      (x.el.querySelector('.fm-barra') as HTMLElement).style.width = `${v == null ? 0 : (v / cfg.max) * 100}%`;
      x.el.querySelector('.fm-val')!.textContent = x.rots[i];
      const delta = x.el.querySelector<HTMLElement>('.fm-delta')!;
      delta.textContent = d > 0 ? `▲${d}` : d < 0 ? `▼${-d}` : '=';
      delta.dataset.sinal = d > 0 ? 'sobe' : d < 0 ? 'desce' : 'igual';
      x.el.setAttribute('aria-label', `${pos + 1}º ${x.nome}, ${x.rots[i]}`);
    }
    const fp = foco ? agora.indexOf(foco) : -1;
    const fx = linhas.find((x) => x.id === foco);
    fora.hidden = !(fx && fp >= cfg.top);
    if (fx && fp >= cfg.top) {
      fora.querySelector('[data-c="pos"]')!.textContent = `${fp + 1}º`;
      fora.querySelector('[data-c="nome"]')!.textContent = fx.nome;
      fora.querySelector('[data-c="rot"]')!.textContent = fx.rots[i];
    }
    faixa.value = String(i);
    faixa.setAttribute('aria-valuetext', cfg.anos[i]);
    rotAno.textContent = cfg.anos[i];
  }
  const parar = () => {
    if (timer) clearInterval(timer);
    timer = null;
    raiz.classList.remove('fm-tocando');
    play.setAttribute('aria-label', play.dataset.rotTocar!);
  };
  play.addEventListener('click', () => {
    if (timer) return parar();
    if (i >= n - 1) i = 0;
    desenhar();
    raiz.classList.add('fm-tocando');
    play.setAttribute('aria-label', play.dataset.rotPausar!);
    timer = window.setInterval(() => { if (i >= n - 1) parar(); else { i++; desenhar(); } }, 700);
  });
  faixa.addEventListener('input', () => { parar(); i = Number(faixa.value); desenhar(); });
  document.addEventListener('fm:foco', (e) => { foco = (e as CustomEvent).detail; desenhar(); });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
else iniciar();
