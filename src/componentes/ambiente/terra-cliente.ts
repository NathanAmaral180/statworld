// O que ocupa a terra no navegador: Planetinha e Serra (player, estado, cidade), clique nas faixas dos estados e o que virou o quê.
import { P, buscaCidade, parado, textos } from './comum-cliente';
import { ligarPlayer } from '../player/player-cliente';
import { ligarDesenhos } from './terra-desenho-cliente';
import { abrir, virou, type Medido } from '../../lib/ambiente-terra-forma';

const mudou = document.querySelector<HTMLElement>('[data-am-virou]');
function virarPara(uf: string) {
  if (!mudou) return;
  const d = JSON.parse(mudou.dataset.amVirou!);
  mudou.querySelector('[data-am-onde]')!.innerHTML = virou(d.mudou[uf], d.classes, d.menos);
  mudou.querySelector<HTMLSelectElement>('[data-am-uf]')!.value = uf;
}
mudou?.querySelector('[data-am-uf]')!.addEventListener('change', (e) => virarPara((e.target as HTMLSelectElement).value));

function terra(raiz: HTMLElement) {
  const d = JSON.parse(raiz.dataset.amTerra!) as { lugares: Record<string, Medido>; classes: { id: string; nome: string }[]; ini: number; fim: number; pasta: string; nada: string; erro: string; T: any };
  const sel = raiz.querySelector<HTMLSelectElement>('[data-am-uf]')!, campo = raiz.querySelector<HTMLInputElement>('[data-am-busca]')!;
  const n = d.fim - d.ini + 1, guardados = new Map<string, Promise<Record<string, Omit<Medido, 'n'>>>>();
  let aqui = abrir(d.lugares.BR, n), pedido = 0;
  const des = ligarDesenhos(raiz, d.classes, d.ini, d.T), player = ligarPlayer(raiz, { ms: 500, continuo: true, ir: (y, tocando) => des.mostrar(aqui, y, tocando) });
  des.mostrar(aqui, n - 1, true);
  function trocar(m: Medido) {
    aqui = abrir(m, n);
    textos(raiz, { vale: P(d.T.vale, { lugar: aqui.n, v: aqui.km }) });
    if (!player.tocando()) des.mostrar(aqui, player.agora());
  }

  const botoes = [...raiz.querySelectorAll<HTMLElement>('[data-am-lugar],[data-am-cid]')];
  const marcar = (b: Element | null, uf: string, cidade = '') => { botoes.forEach((o) => o.setAttribute('aria-pressed', String(o === b))); sel.value = uf; campo.value = cidade; };
  function lugar(s: string) { pedido++; trocar(d.lugares[s]); marcar(s === 'BR' ? botoes[0] : null, s); virarPara(s); }
  const baixar = (uf: string) => {
    if (!guardados.has(uf)) guardados.set(uf, fetch(`${d.pasta}/terra/${uf}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch((e) => { guardados.delete(uf); throw e; }));
    return guardados.get(uf)!;
  };
  async function cidade(c: { c: string; n: string; uf: string }, b: Element | null = null) {
    const eu = ++pedido, nome = `${c.n} (${c.uf})`, avisar = (t: string) => textos(raiz, { vale: t });
    let t; try { t = (await baixar(c.uf))[c.c]; } catch { if (eu === pedido) avisar(d.erro); return; }
    if (eu !== pedido) return;
    if (!t) { avisar(P(d.T.semDado, { lugar: nome })); return; }
    trocar({ n: nome, ...t }); marcar(b, 'BR', b ? '' : nome); virarPara(c.uf);
  }
  botoes.forEach((b) => b.addEventListener('click', () => (b.dataset.amCid ? cidade(JSON.parse(b.dataset.amCid), b) : lugar('BR'))));
  sel.addEventListener('change', () => lugar(sel.value));
  buscaCidade(raiz, `${d.pasta}/cidades.json`, d, (c) => cidade(c));
  document.querySelectorAll<HTMLElement>('[data-am-ir]').forEach((b) => b.addEventListener('click', () => {
    lugar(b.dataset.amIr!); raiz.scrollIntoView({ behavior: parado() ? 'auto' : 'smooth', block: 'start' });
  }));
}
document.querySelectorAll<HTMLElement>('[data-am-terra]').forEach(terra);
