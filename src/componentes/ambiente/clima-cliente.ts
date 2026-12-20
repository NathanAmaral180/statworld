// Aba Chuva e calor no navegador: o mapa das estações mês a mês, a cidade escolhida (estação mais perto) e os avisos de hoje do INMET.
import { buscaCidade, parado } from './comum-cliente';
import { ligarPlayer } from '../player/player-cliente';
import { P, aviso, avisosHtml, cartao, extremos, frase, grafico, lado, periodos, pontas, raio, resumo, valor, type Aviso, type Ctx, type Estacao, type Lugar, type Normal, type Ponto, type Que } from '../../lib/ambiente-clima-forma';

type Base = { estacoes: Estacao[]; normais: Record<string, Normal>; cidades: Record<string, [number, number, number, number]> };
type Outro = { est: { nome: string; uf: string }; km: number; n: Normal };
let abrirEstacao: ((c: string) => void) | null = null;

function mapa(raiz: HTMLElement) {
  const d = JSON.parse(raiz.dataset.clMapa!) as { pontos: Ponto[]; longos: string[]; T: Record<string, string> }, um = <E extends Element = HTMLElement>(s: string) => raiz.querySelector<E>(s)!;
  const bolas = [...raiz.querySelectorAll<SVGCircleElement>('circle[data-k]')], listas = [um('[data-cl-l="0"]'), um('[data-cl-l="1"]')], dica = um('[data-cl-dica]'), svg = um<SVGSVGElement>('[data-cl-svg]');
  let q: Que = 't', i = d.longos.length - 1, foco: number | null = null;
  const falar = () => {
    const x = foco == null ? null : d.pontos[foco], v = x?.[q][i]; dica.hidden = v == null;
    if (x && v != null) { const b = document.createElement('b'); b.textContent = valor(v, q); dica.replaceChildren(`${x.nome}, ${x.uf}: `, b); }
  };
  function pintar() {
    bolas.forEach((b, k) => { const v = d.pontos[k][q][i]; b.setAttribute('data-s', v == null ? 'v' : lado(v, q)); b.setAttribute('r', String(v == null ? 0 : raio(v, q))); });
    um('[data-cl-resumo]').textContent = resumo(d.pontos, i, q, d.longos[i], d.T);
    pontas(d.pontos, i, q).forEach((h, k) => { listas[k].innerHTML = h; }); falar();
  }
  ligarPlayer(raiz, { ms: 900, ir: (y) => { i = y; pintar(); } });
  const botoes = raiz.querySelectorAll<HTMLButtonElement>('[data-cl-q]');
  botoes.forEach((b) => b.addEventListener('click', () => {
    q = b.dataset.clQ as Que; botoes.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    raiz.querySelectorAll<HTMLElement>('[data-cl-leg]').forEach((l) => { l.hidden = l.dataset.clLeg !== q; });
    um('[data-cl-t="alto"]').textContent = q === 't' ? d.T.altoT : d.T.altoP; um('[data-cl-t="baixo"]').textContent = q === 't' ? d.T.baixoT : d.T.baixoP; pintar();
  }));
  const qual = (e: Event) => { const c = (e.target as Element).closest<SVGElement>('circle[data-k]'); return c ? Number(c.dataset.k) : null; };
  svg.addEventListener('pointerover', (e) => { foco = qual(e); falar(); });
  svg.addEventListener('pointerleave', () => { foco = null; falar(); });
  svg.addEventListener('click', (e) => { const k = qual(e); if (k != null) abrirEstacao?.(d.pontos[k].c); });
  um('.cl-pontas').addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-cl-est]'); if (b) abrirEstacao?.(b.dataset.clEst!); });
}

function lugar(raiz: HTMLElement) {
  const d = JSON.parse(raiz.dataset.clLugar!) as { lugar: Lugar; ctx: Ctx; pasta: string; outro: Outro; nada: string; erro: string }, C = d.ctx, parte = (n: string) => raiz.querySelector<HTMLElement>(`[data-cl="${n}"]`)!, anos = raiz.querySelectorAll<HTMLElement>('[data-cl-ano]');
  let L = d.lugar, outro = d.outro, ano = C.atual, mes = C.n - 1, pedido = 0, base: Promise<Base> | null = null;
  const baixar = () => (base ??= fetch(`${d.pasta}/clima.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { base = null; throw e; }));
  const marcarMes = () => { parte('frase').innerHTML = frase(L, ano, mes, C); raiz.querySelectorAll<HTMLElement>('[data-cl-mes]').forEach((b) => b.classList.toggle('on', Number(b.dataset.clMes) === mes)); };
  const marcarAno = () => anos.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.clAno) === ano)));
  function pintar(tudo: boolean) {
    parte('grafico').innerHTML = grafico(L, ano, C); parte('cartao').innerHTML = cartao(L, ano, C); parte('extremos').innerHTML = extremos(L, ano, C); parte('ano').textContent = String(ano); marcarMes();
    if (!tudo) return;
    parte('aviso').innerHTML = aviso(L, C); parte('cidade').textContent = L.cidade;
    parte('periodos').innerHTML = periodos(L.n ? { cidade: L.cidade, est: L.e, km: L.km, n: L.n } : { cidade: L.cidade, ...outro }, C); avisos();
  }
  const erro = (t: string) => { parte('aviso').innerHTML = '<p></p>'; parte('aviso').firstChild!.textContent = t; };
  /** Abre uma cidade na estação mais perto; comNormal = na mais perto que tem o normal. */
  async function ir(codigo: string, nome: string, comNormal = false) {
    const eu = ++pedido; let b: Base;
    try { b = await baixar(); } catch { if (eu === pedido) erro(d.erro); return; }
    if (eu !== pedido) return;
    const x = b.cidades[codigo]; if (!x) { erro(P(C.T.semCidade, { cidade: nome })); return; }
    const [i, km, j, kmN] = x, e = b.estacoes[comNormal ? j : i], en = b.estacoes[j]; outro = { est: en, km: kmN, n: b.normais[en.normal!] };
    L = { cidade: nome, codigo, e, km: comNormal ? kmN : km, n: e.normal ? b.normais[e.normal] : null, alt: e.normal ? null : { nome: en.nome, uf: en.uf, km: kmN }, trocada: comNormal && i !== j };
    if (!e.anos[ano]) { ano = C.atual; mes = C.n - 1; marcarAno(); } pintar(true);
  }
  anos.forEach((b) => b.addEventListener('click', () => { ano = Number(b.dataset.clAno); if (ano === C.atual && mes >= C.n) mes = C.n - 1; marcarAno(); pintar(false); }));
  for (const t of ['click', 'pointerover', 'focusin']) parte('grafico').addEventListener(t, (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-cl-mes]'); if (b && Number(b.dataset.clMes) !== mes) { mes = Number(b.dataset.clMes); marcarMes(); } });
  parte('aviso').addEventListener('click', (e) => { if ((e.target as Element).closest('[data-cl-alt]')) ir(L.codigo, L.cidade, true); });
  buscaCidade(raiz, `${d.pasta}/cidades.json`, d, (c) => ir(c.c, c.n));

  // Tocar numa estação do mapa (todas têm normal) abre a cidade dela.
  abrirEstacao = async (cod) => {
    const eu = ++pedido; let b: Base, cs: [string, string][];
    try { [b, cs] = await Promise.all([baixar(), fetch(`${d.pasta}/cidades.json`).then((r) => r.json())]); } catch { if (eu === pedido) erro(d.erro); return; }
    if (eu !== pedido) return;
    const e = b.estacoes.find((x) => x.c === cod)!, n = cs.find(([c]) => c === e.cidade)?.[1]; if (!n) return;
    raiz.querySelector<HTMLInputElement>('[data-am-busca]')!.value = n;
    raiz.scrollIntoView({ behavior: parado() ? 'auto' : 'smooth', block: 'start' });
    await ir(e.cidade, n, true);
  };

  // Avisos: lidos direto do INMET, só quando o bloco chega perto da tela.
  let lidos: Promise<{ hoje?: Aviso[]; futuro?: Aviso[] }> | null = null, perto = false;
  async function avisos() {
    if (!perto) return;
    const { codigo, cidade } = L, A = C.T.avisos; let html: string;
    try {
      lidos ??= fetch(A.url, { signal: AbortSignal.timeout(20000), referrerPolicy: 'no-referrer', credentials: 'omit' }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
      const j = await lidos, fut = j.futuro ?? []; html = avisosHtml([...(j.hoje ?? []), ...fut], new Set(fut), codigo, cidade, C);
    } catch { lidos = null; html = `<p class="cl-av-nada">${A.erro}</p>`; }
    if (L.codigo === codigo) parte('avisos').innerHTML = html;
  }
  new IntersectionObserver((xs, o) => { if (xs.some((x) => x.isIntersecting)) { o.disconnect(); perto = true; avisos(); } }, { rootMargin: '300px' }).observe(parte('avisos'));
  marcarMes();
}
document.querySelectorAll<HTMLElement>('[data-cl-lugar]').forEach(lugar);
document.querySelectorAll<HTMLElement>('[data-cl-mapa]').forEach(mapa);
