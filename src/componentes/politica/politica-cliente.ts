// Comportamento do tema Política no navegador:
// - hemiciclo: passar o mouse num partido (cadeira ou legenda) acende as cadeiras dele e apaga as outras;
// - lista de parlamentares: medida, Maiores | Menores e busca sem acento (lista inteira, só pelo número).

function hemiciclos() {
  document.querySelectorAll<HTMLElement>('.hm').forEach((fig) => {
    const marca = (id: string | null) => {
      if (id) fig.setAttribute('data-pp-foco', ''); else fig.removeAttribute('data-pp-foco');
      fig.querySelectorAll<Element>('[data-foco-p]').forEach((el) => el.classList.toggle('pp-ativo', el.getAttribute('data-foco-p') === id));
    };
    fig.querySelectorAll<Element>('[data-foco-p]').forEach((el) => {
      el.addEventListener('mouseenter', () => marca(el.getAttribute('data-foco-p')));
      el.addEventListener('mouseleave', () => marca(null));
    });
  });
}

const tirarAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function parlamentares() {
  const raiz = document.querySelector<HTMLElement>('[data-pr]');
  if (!raiz) return;
  const lista = raiz.querySelector<HTMLElement>('[data-pr-lista]')!;
  const linhas = [...lista.querySelectorAll<HTMLElement>('li')];
  let medida = 'cota', ordem = 'desc', busca = '';
  const desenhar = () => {
    const val = (l: HTMLElement) => { const v = l.dataset[medida]; return v === '' || v == null ? null : +v; };
    // Sem dado fica sempre no fim, nunca como zero.
    const ord = [...linhas].sort((a, b) => {
      const x = val(a), y = val(b);
      if (x == null) return y == null ? 0 : 1;
      if (y == null) return -1;
      return ordem === 'desc' ? y - x : x - y;
    });
    let pos = 0, ant: number | null = null, n = 0;
    for (const l of ord) {
      n++;
      const v = val(l);
      if (v !== ant) { pos = n; ant = v; }
      l.querySelector<HTMLElement>('.pr-pos')!.textContent = v == null ? '' : `${pos}º`;
      l.hidden = !!busca && !l.dataset.busca!.includes(busca);
      l.querySelectorAll<HTMLElement>('[data-v]').forEach((s) => { s.hidden = s.dataset.v !== medida; });
      lista.appendChild(l);
    }
  };
  raiz.querySelectorAll<HTMLButtonElement>('[data-pr-medida]').forEach((b) => b.addEventListener('click', () => {
    medida = b.dataset.prMedida!;
    raiz.querySelectorAll('[data-pr-medida]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    desenhar();
  }));
  raiz.querySelectorAll<HTMLButtonElement>('[data-pr-ordem]').forEach((b) => b.addEventListener('click', () => {
    ordem = b.dataset.prOrdem!;
    raiz.querySelectorAll('[data-pr-ordem]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    desenhar();
  }));
  raiz.querySelector<HTMLInputElement>('[data-pr-busca]')!.addEventListener('input', (e) => {
    busca = tirarAcento((e.target as HTMLInputElement).value.trim());
    desenhar();
  });
  desenhar();
}

hemiciclos();
parlamentares();
