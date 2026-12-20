// Chuva e calor: o que é desenhado igual no site gerado e no navegador (troca de cidade e de ano). Textos vêm de ambiente.json (clima).
export const P = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? `{${k}}`));

export type Ano = { p: (number | null)[]; x: (number | null)[]; q: [number, string] | null; f: [number, string] | null; c: [number, string] | null; s: [number, string, string] | null; d: number };
export type Estacao = { c: string; nome: string; uf: string; cidade: string; alt: number; desde: number; normal?: string; anos: Record<string, Ano> };
export type Normal = { p: (number | null)[]; x: (number | null)[]; x1?: (number | null)[]; x2?: (number | null)[] };
export type Ctx = { T: Record<string, any>; meses: string[]; curtos: string[]; atual: number; n: number; semDado: string };
/** A cidade escolhida: a estação mais perto dela e, se essa não tem o normal, a mais perto que tem. */
export type Lugar = { cidade: string; codigo: string; e: Estacao; km: number; n: Normal | null; alt?: { nome: string; uf: string; km: number } | null; trocada?: boolean };

const f1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), f0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
export const graus = (v: number) => `${f1.format(v).replace('-', '−')} °C`;
export const mm = (v: number) => (v > 0 && v < 1 ? 'menos de 1 mm' : `${f0.format(v)} mm`);
export const sinal = (v: number) => `${v > 0 ? '+' : ''}${graus(v)}`;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const dia = (k: string, C: Ctx) => { const [m, d] = k.split('-').map(Number); return `${d === 1 ? '1º' : d} de ${C.meses[m - 1]}`; };
const tem = (v: number | null | undefined): v is number => v != null;
const nomeEst = (e: { nome: string; uf: string }) => `${e.nome} (${e.uf})`.replace(') (', ', ');

// Só os meses em que os dois lados têm valor entram na comparação.
function contas(a: Ano | undefined, n: Normal | null) {
  const p = a?.p ?? [], x = a?.x ?? [], medP = p.map((_, i) => i).filter((i) => tem(p[i])), ambP = medP.filter((i) => tem(n?.p[i])), ambX = x.map((_, i) => i).filter((i) => tem(x[i]) && tem(n?.x[i]));
  const s = (xs: number[], de: (number | null)[]) => xs.reduce((t, i) => t + (de[i] as number), 0);
  return { medP, chuva: s(medP, p), ambP, chuvaAmb: s(ambP, p), normalP: n ? s(ambP, n.p) : 0, ambX, dx: ambX.length ? ambX.reduce((t, i) => t + (x[i] as number) - (n!.x[i] as number), 0) / ambX.length : null };
}
const quaisMeses = (is: number[], C: Ctx) => {
  const seguido = is.every((v, i) => i === 0 || v === is[i - 1] + 1);
  return is.length === 1 ? C.meses[is[0]] : seguido ? P(C.T.deA, { a: C.meses[is[0]], b: C.meses[is.at(-1)!] }) : P(C.T.nMeses, { n: is.length });
};

export function aviso(l: Lugar, C: Ctx) {
  const T = C.T, dela = l.e.cidade === l.codigo, est = `<b>${esc(nomeEst(l.e))}</b>`, km = `<b>${f0.format(l.km)} km</b>`, cidade = esc(l.cidade);
  const longe = l.km > T.longeKm ? ` ${T.avisoLonge}` : '', txt = dela ? P(T.avisoTem, { cidade, est, km }) : `<b>${P(T.avisoNao, { cidade, ano: C.atual })}</b> ${P(l.trocada ? T.avisoTrocada : T.avisoPerto, { cidade, est, km })}${longe}`;
  const alt = !l.n ? ` ${T.semNormal}${l.alt ? ` <button type="button" class="cl-troca" data-cl-alt>${P(T.verAlt, { est: esc(nomeEst(l.alt)), km: f0.format(l.alt.km) })}</button>` : ''}` : '';
  return `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg><p>${txt}${alt}</p>`;
}

export function frase(l: Lugar, ano: number, m: number, C: Ctx) {
  const T = C.T, a = l.e.anos[ano], x = a?.x[m], p = a?.p[m], nx = l.n?.x[m], np = l.n?.p[m];
  if (ano === C.atual && m >= C.n) return P(T.mesFuturo, { mes: C.meses[m], ano });
  const parte = (v: number | null | undefined, n: number | null | undefined, f: (v: number) => string) => (tem(v) ? `<b>${f(v)}</b>${tem(n) ? ` (${P(T.normal, { v: f(n) })})` : ''}` : `<b>${C.semDado}</b>`);
  return `<b>${C.meses[m]}:</b> ${T.fraseX} ${parte(x, nx, graus)} · ${T.fraseP} ${parte(p, np, mm)}`;
}

const passos = (max: number, alvos: number[]) => alvos.find((s) => max / s <= 6) ?? alvos.at(-1)!;
export function grafico(l: Lugar, ano: number, C: Ctx) {
  const T = C.T, a = l.e.anos[ano], n = l.n;
  if (!a) return `<p class="cl-vazio">${P(T.semAno, { est: esc(nomeEst(l.e)), ano })}</p>`;
  const xs = [...a.x, ...(n?.x ?? [])].filter(tem), ps = [...a.p, ...(n?.p ?? [])].filter(tem);
  const lo = Math.floor(Math.min(...(xs.length ? xs : [20])) - 1), hi = Math.ceil(Math.max(...(xs.length ? xs : [30])) + 1), y = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const st = passos(hi - lo, [1, 2, 5, 10]), tx: number[] = []; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) tx.push(v);
  const pm = Math.max(50, ...ps) * 1.12, sp = passos(pm, [20, 50, 100, 200, 400]), tp: number[] = []; for (let v = 0; v <= pm; v += sp) tp.push(v);
  const regua = (vs: number[], pos: (v: number) => number) => `<div class="cl-regua" aria-hidden="true">${vs.map((v) => `<i style="bottom:${pos(v).toFixed(1)}%"><span>${v}</span></i>`).join('')}</div>`;
  const falta = `<s title="${C.semDado}"></s>`;
  const col = (m: number) => {
    const x = a.x[m], nx = n?.x[m], p = a.p[m], np = n?.p[m], fut = ano === C.atual && m >= C.n, lado = tem(x) && tem(nx) && x < nx ? 'f' : 'q';
    const temp = `${tem(nx) ? `<i class="cl-nx" style="bottom:${y(nx).toFixed(1)}%"></i>` : ''}${tem(x) && tem(nx) ? `<i class="cl-liga" data-s="${lado}" style="bottom:${y(Math.min(x, nx)).toFixed(1)}%;height:${Math.abs(y(x) - y(nx)).toFixed(1)}%"></i>` : ''}${tem(x) ? `<i class="cl-pt" data-s="${lado}" style="bottom:${y(x).toFixed(1)}%"></i><em style="bottom:${y(Math.max(x, nx ?? x)).toFixed(1)}%">${f0.format(x)}</em>` : fut ? '' : falta}`;
    const chuva = `${tem(np) ? `<i class="cl-np" style="height:${((np / pm) * 100).toFixed(1)}%"></i>` : ''}${tem(p) ? `<i class="cl-pb" style="height:${((p / pm) * 100).toFixed(1)}%"></i><em style="bottom:${((Math.max(p, np ?? 0) / pm) * 100).toFixed(1)}%">${p > 0 && p < 1 ? '&lt;1' : f0.format(p)}</em>` : fut ? '' : falta}`;
    return `<button type="button" data-cl-mes="${m}" aria-label="${frase(l, ano, m, C).replace(/<[^>]+>/g, '')}"><span class="cl-x">${temp}</span><span class="cl-p">${chuva}</span><span class="cl-m"><span class="so-pc">${C.curtos[m]}</span><span class="so-cel">${C.curtos[m][0].toUpperCase()}</span></span></button>`;
  };
  return `<div class="cl-graf"><div class="cl-eixo cl-eixo-x"><b>${T.eixoX}</b>${regua(tx, y)}</div><div class="cl-eixo cl-eixo-p"><b>${T.eixoP}</b>${regua(tp, (v) => (v / pm) * 100)}</div><div class="cl-cols">${C.meses.map((_, m) => col(m)).join('')}</div></div>`;
}

export function cartao(l: Lugar, ano: number, C: Ctx) {
  const T = C.T, k = contas(l.e.anos[ano], l.n), linhas: [string, string][] = [], pct = k.normalP > 0 ? Math.round((k.chuvaAmb / k.normalP - 1) * 100) : null;
  if (k.ambP.length) {
    linhas.push([k.ambP.length === k.medP.length ? T.normalMesmos : P(T.normalDe, { m: quaisMeses(k.ambP, C) }), mm(k.normalP)]);
    if (pct != null) linhas.push([T.diferenca, pct === 0 ? T.igual : P(pct > 0 ? T.mais : T.menos, { v: Math.abs(pct) })]);
  }
  if (k.dx != null) linhas.push([T.maxima, sinal(Math.round(k.dx * 10) / 10)]);
  linhas.push([T.estacao, esc(nomeEst(l.e))], [T.distancia, `${f0.format(l.km)} km`], [T.altitude, `${f0.format(l.e.alt)} m`], [T.desde, String(l.e.desde)]);
  const num = k.medP.length ? `<div class="am-num">${f0.format(k.chuva)} <small>mm</small></div><div class="am-rot">${P(T.rotulo, { ano, m: quaisMeses(k.medP, C) })}</div>` : `<div class="am-num cl-sem">${C.semDado}</div><div class="am-rot">${P(T.semChuva, { ano })}</div>`;
  return `<div class="am-cartao-topo"><span>${T.sobre}</span><span class="fm-selo">${T.selo}</span></div><h3>${esc(l.cidade)}</h3>${num}<dl class="am-fatos">${linhas.map(([r, v]) => `<div><dt>${r}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}

export function extremos(l: Lugar, ano: number, C: Ctx) {
  const T = C.T.ext, a = l.e.anos[ano], est = esc(nomeEst(l.e));
  if (!a) return `<p class="cl-vazio">${P(C.T.semAno, { est, ano })}</p>`;
  const bloco = (t: string, v: string, s: string, g: string) => `<div data-e="${g}"><span>${t}</span><strong>${v}</strong><small>${s}</small></div>`, mes = (k: string) => Number(k.slice(0, 2)) - 1, out: string[] = [];
  const nq = a.q ? l.n?.x[mes(a.q[1])] : null, nc = a.c ? l.n?.p[mes(a.c[1])] : null;
  if (a.q) out.push(bloco(T.quente, graus(a.q[0]), `${dia(a.q[1], C)}${tem(nq) ? ` · ${P(T.normalMax, { v: graus(nq) })}` : ''}`, 'q'));
  if (a.f) out.push(bloco(T.frio, graus(a.f[0]), dia(a.f[1], C), 'f'));
  if (a.c) out.push(bloco(T.chuvoso, mm(a.c[0]), `${dia(a.c[1], C)}${tem(nc) ? ` · ${P(T.normalMes, { v: mm(nc) })}` : ''}`, 'c'));
  if (a.s) out.push(bloco(T.seco, P(a.s[0] === 1 ? T.dia : T.dias, { n: a.s[0] }), P(T.deAte, { a: dia(a.s[1], C), b: dia(a.s[2], C) }), 's'));
  return `<div class="cl-ext">${out.join('')}</div><p class="cl-cob">${P(a.d < 90 ? T.coberturaBaixa : T.cobertura, { v: a.d, est, ano })}</p>`;
}

// O normal em três períodos, na mesma estação (pode ser outra, se a da cidade não tem normal).
export function periodos(l: { cidade: string; est: { nome: string; uf: string }; km: number; n: Normal }, C: Ctx) {
  const T = C.T.per, W = 600, H = 240, s = [l.n.x1, l.n.x2, l.n.x].map((v, i) => ({ i, v: v ?? [] })).filter((o) => o.v.some(tem));
  const todos = s.flatMap((o) => o.v).filter(tem), lo = Math.floor(Math.min(...todos)) - 0.5, hi = Math.ceil(Math.max(...todos)) + 0.5, px = (m: number) => (m + 0.5) * (W / 12), py = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const cam = (v: (number | null)[]) => { let d = '', solto = true; v.forEach((x, m) => { if (!tem(x)) { solto = true; return; } d += `${solto ? 'M' : 'L'}${px(m).toFixed(1)} ${py(x).toFixed(1)}`; solto = false; }); return d; };
  const st = passos(hi - lo, [1, 2, 5]), marcas: number[] = []; for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) marcas.push(v);
  const pri = s[0], ult = s.at(-1)!, amb = C.meses.map((_, m) => m).filter((m) => tem(pri.v[m]) && tem(ult.v[m])), r = amb.length ? Math.round((amb.reduce((t, m) => t + (ult.v[m] as number) - (pri.v[m] as number), 0) / amb.length) * 10) / 10 : 0;
  const fr = s.length < 2 ? T.soUm : P(r > 0 ? T.subiu : r < 0 ? T.desceu : T.igual, { v: graus(Math.abs(r)), a: T.nomes[pri.i], b: T.nomes[ult.i] }), est = esc(nomeEst(l.est));
  const legenda = [0, 1, 2].map((i) => { const v = s.find((z) => z.i === i)?.v.filter(tem); return `<li data-p="${i}"${v ? '' : ' class="falta"'}><i></i>${T.nomes[i]}<b>${!v ? C.semDado : v.length === 12 ? graus(v.reduce((t, z) => t + z, 0) / 12) : T.incompleto}</b></li>`; }).join('');
  return `<p class="cl-per-f">${fr}</p><div class="cl-per"><div class="cl-per-y" aria-hidden="true">${marcas.map((v) => `<span style="top:${((py(v) / H) * 100).toFixed(1)}%">${v}°</span>`).join('')}</div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${P(T.aria, { est })}">${marcas.map((v) => `<line x1="0" x2="${W}" y1="${py(v).toFixed(1)}" y2="${py(v).toFixed(1)}"/>`).join('')}${s.map((o) => `<path data-p="${o.i}" d="${cam(o.v)}"/>`).join('')}</svg><div class="cl-per-x" aria-hidden="true">${C.curtos.map((m) => `<span><span class="so-pc">${m}</span><span class="so-cel">${m[0].toUpperCase()}</span></span>`).join('')}</div></div><ul class="cl-per-l">${legenda}</ul><p class="cl-cob">${P(T.onde, { est: `<b>${est}</b>`, km: f0.format(l.km), cidade: esc(l.cidade) })}</p>`;
}

// ---------- Mapa: cada estação ao lado do seu normal (t = calor, p = chuva) ----------
export type Ponto = { c: string; nome: string; uf: string; xy: [number, number]; t: (number | null)[]; p: (number | null)[] };
export type Que = 't' | 'p';
const PERTO = { t: 0.5, p: 20 }, TOPO = { t: 5, p: 250 };
export const raio = (v: number, q: Que) => (Math.abs(v) < PERTO[q] ? 5 : +(6 + 20 * Math.sqrt(Math.min(Math.abs(v) / TOPO[q], 1))).toFixed(1));
export const lado = (v: number, q: Que) => (Math.abs(v) < PERTO[q] ? 'n' : v > 0 ? (q === 't' ? 'q' : 'm') : q === 't' ? 'f' : 's');
export const valor = (v: number, q: Que) => (q === 't' ? sinal(v) : `${v > 0 ? '+' : v < 0 ? '−' : ''}${f0.format(Math.abs(v))} mm`);
export function resumo(ps: Ponto[], i: number, q: Que, mes: string, T: Record<string, string>) {
  const v = ps.map((o) => o[q][i]).filter(tem), a = v.filter((x) => x >= PERTO[q]).length, b = v.filter((x) => x <= -PERTO[q]).length;
  return v.length ? P(q === 't' ? T.resumoT : T.resumoP, { mes, n: v.length, a, b, c: v.length - a - b }) : P(T.resumoNada, { mes });
}
/** As cinco mais acima e as cinco mais abaixo do normal (só as que passam de "perto do normal"). */
export function pontas(ps: Ponto[], i: number, q: Que) {
  const o = ps.filter((x) => tem(x[q][i])).sort((a, b) => (b[q][i] as number) - (a[q][i] as number)), li = (x: Ponto) => `<li><button type="button" data-cl-est="${x.c}"><span>${esc(nomeEst(x))}</span><b data-s="${lado(x[q][i] as number, q)}">${valor(x[q][i] as number, q)}</b></button></li>`;
  const lista = (xs: Ponto[]) => xs.slice(0, 5).map(li).join('') || '<li class="cl-nenhuma">nenhuma</li>';
  return [lista(o.filter((x) => (x[q][i] as number) >= PERTO[q])), lista(o.filter((x) => (x[q][i] as number) <= -PERTO[q]).reverse())];
}

// ---------- Avisos de hoje ----------
export type Aviso = { descricao: string; severidade: string; inicio: string; fim: string; geocodes: string; riscos?: string[] };
export function avisosHtml(xs: Aviso[], futuros: Set<Aviso>, codigo: string, cidade: string, C: Ctx) {
  const T = C.T.avisos, quando = (s: string) => { const [d, h] = s.split(' '), [, m, dd] = d.split('-').map(Number); return `${h.slice(0, 5).replace(':', 'h').replace('h00', 'h').replace(/^0(?=\d)/, '')} de ${dd}/${m}`; };
  const daqui = xs.filter((a) => String(a.geocodes ?? '').split(',').includes(codigo)).sort((a, b) => a.inicio.localeCompare(b.inicio)), grau = (s: string) => (/grande/i.test(s) ? 3 : /potencial/i.test(s) ? 1 : 2);
  if (!daqui.length) return `<p class="cl-av-nada">${P(T.nada, { cidade: esc(cidade) })}</p>`;
  return `<ul class="cl-av">${daqui.map((a) => `<li data-grau="${grau(a.severidade)}"><i aria-hidden="true"></i><div><b>${esc(a.descricao)} · ${esc(a.severidade.toLowerCase())}</b><span>${P(futuros.has(a) ? T.futuro : T.agora, { a: esc(quando(a.inicio)), b: esc(quando(a.fim)) })}</span>${a.riscos?.[0] ? `<p>${esc(a.riscos[0])}</p>` : ''}</div></li>`).join('')}</ul>`;
}
