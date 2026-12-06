// Navegador: contadores ao vivo, "Ver o ano se desenhar" e a troca de contador em "Como o contador acerta".
import { valorEm, type ContadorConta } from './agora-conta';

const nf = (casas: number) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const inteiro = nf(0);
function compacto(v: number, prefixo = '') {
  const a = Math.abs(v);
  const [d, s] = a >= 1e12 ? [1e12, ' tri'] : a >= 1e9 ? [1e9, ' bi'] : a >= 1e6 ? [1e6, ' mi'] : a >= 1e3 ? [1e3, ' mil'] : [1, ''];
  return prefixo + nf(d === 1 ? (a < 10 ? 1 : 0) : a / d < 10 ? 2 : 1).format(v / d) + s;
}
const P = (m: string, vars: Record<string, string>) => m.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);

// ---------- contadores ----------
interface Contador extends ContadorConta { rotulo: string; ancoras: Record<string, string>; prefixo: string; sufixo: string; faixaRel: number | null }
const lento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const caixas = [...document.querySelectorAll<HTMLElement>('[data-fm-contador]')].map((el) => ({
  el,
  c: JSON.parse(el.dataset.fmContador!) as Contador,
  T: JSON.parse(el.dataset.textos!) as Record<string, string>,
  num: el.querySelector<HTMLElement>('[data-num]')!,
  rot: el.querySelector<HTMLElement>('[data-rot]')!,
  leitor: el.querySelector<HTMLElement>('[data-leitor]')!,
  faixa: el.querySelector<HTMLElement>('[data-faixa]')!,
  ritmo: el.querySelector<HTMLElement>('[data-ritmo]')!,
  ritmoRot: el.querySelector<HTMLElement>('[data-ritmo-rot]')!,
  ancora: el.querySelector<HTMLElement>('[data-ancora]')!,
}));

function atualizar(minuto: boolean) {
  const agora = Date.now();
  for (const k of caixas) {
    const { c, T } = k;
    const r = valorEm(c, agora);
    const txt = c.prefixo + inteiro.format(Math.floor(r.valor));
    k.num.textContent = txt;
    if (!minuto) continue;
    const rotulo = c.rotulo.replace('{ano}', String(r.ano));
    k.rot.textContent = rotulo;
    const anc = c.ancoras[String(r.ano)] ?? c.ancoras['*'];
    if (anc) k.ancora.textContent = anc;
    const porMin = r.porMs * 60000;
    const [rot, v] = porMin >= 1 ? [T.porMinuto, porMin] : [T.porHora, porMin * 60];
    k.ritmoRot.textContent = rot;
    k.ritmo.textContent = '+' + compacto(v, c.prefixo) + (c.sufixo && v < 1e3 ? c.sufixo : '');
    k.leitor.textContent = P(T.leitor, { rotulo, valor: compacto(r.valor, c.prefixo) + c.sufixo });
    if (c.faixaRel && r.estimado > 0) {
      const d = r.estimado * c.faixaRel;
      k.faixa.textContent = P(T.faixa, { min: compacto(r.valor - d, c.prefixo), max: compacto(r.valor + d, c.prefixo), erro: nf(0).format(c.faixaRel * 100) + '%' });
      k.faixa.hidden = false;
    } else k.faixa.hidden = true;
  }
}
if (caixas.length) {
  atualizar(true);
  if (lento) caixas.forEach((k) => (k.el.querySelector<HTMLElement>('[data-lento]')!.hidden = false));
  let seg = 0;
  setInterval(() => {
    seg += lento ? 60 : 1;
    const minuto = seg >= 60;
    if (minuto) seg = 0;
    atualizar(minuto);
  }, lento ? 60000 : 1000);
}

// ---------- ano até agora: "Ver o ano se desenhar" ----------
for (const el of document.querySelectorAll<HTMLElement>('[data-fm-ano]')) {
  const botao = el.querySelector<HTMLButtonElement>('[data-tocar]')!;
  const rect = el.querySelector<SVGRectElement>('[data-clip]')!;
  const rotulo = botao.querySelector<HTMLElement>('[data-tocar-rot]')!;
  const fim = Number(rect.getAttribute('width'));
  let t: number | undefined;
  const parar = () => {
    if (t) clearInterval(t);
    t = undefined;
    rect.setAttribute('width', String(fim));
    el.classList.remove('fm-aa-tocando');
    rotulo.textContent = botao.dataset.tocarTxt!;
  };
  botao.addEventListener('click', () => {
    if (t) return parar();
    if (lento) return; // com movimento reduzido o desenho já está inteiro
    el.classList.add('fm-aa-tocando');
    rotulo.textContent = botao.dataset.pausarTxt!;
    const ini = Date.now(), dur = Number(el.dataset.dur);
    rect.setAttribute('width', '0');
    t = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - ini) / dur);
      rect.setAttribute('width', String(fim * p));
      if (p >= 1) parar();
    }, 30);
  });
}

// ---------- como o contador acerta: escolher o contador ----------
for (const grupo of document.querySelectorAll<HTMLElement>('[data-fm-chips]')) {
  const raiz = grupo.closest('[data-fm-acerta]')!;
  grupo.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-id]');
    if (!b) return;
    grupo.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    raiz.querySelectorAll<HTMLElement>('[data-painel]').forEach((p) => (p.hidden = p.dataset.painel !== b.dataset.id));
  });
}
