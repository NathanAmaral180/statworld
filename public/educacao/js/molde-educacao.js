// Molde do tema Educação, no desenho da rodada 13 do Claude Design (design/rodada-13-educacao/) e no mesmo molde da Saúde
// (public/saude/js/molde-saude.js): o design usa outro motor (DCLogic/React) e foi reescrito aqui em JS simples.
// Os números vêm de window.SW_EDU, montado no servidor por src/lib/educacao-design.ts a partir de dados/educacao/.
// Textos e abas: window.SW_CFG (src/config/temas/educacao-design.json). A aba e o nível vêm do endereço (window.SW_PAGE).
// Diferenças do design: mapas reais (estados e municípios) no lugar dos quadradinhos; sem números de exemplo.
(function(){
const H = window.SWH = {};
const Q = new URLSearchParams(location.search||location.hash.slice(1));
const PG = window.SW_PAGE||{};
const S = {p:PG.p||'geral', lv:PG.lv||'BR', v:Q.get('v')||'', u:Q.get('u')||Q.get('m')||'', m:''};
const D = () => window.SW_EDU;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MOB = () => document.documentElement.clientWidth<=640;
const t2 = (l,s) => MOB()&&s?s:l;
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const ARW = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const OUT = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="font-size:.85em"><path d="M8 16 16 8M10 8h6v6"/></svg>';
let C, L;

/* ---------- selos e carimbos ---------- */
const FQ = {censo:'Censo',anual:'Anual',bienal:'A cada 2 anos',estimativa:'Estimativa'};
const fq = f => `<span class="freq" title="Frequência de atualização">${FQ[f]||f}</span>`;
const stamp = (src,ref,f,o={}) => `<div class="stamp">${fq(f)}${o.est?fq('estimativa'):''}<span>${esc(C.src[src]||src)}${ref?' '+ref:''}${D().datas[src]?' · '+D().datas[src]:''}</span></div>`;
const mstamp = (m,o={}) => stamp(m.src,m.ref,m.f,Object.assign({est:m.est},o));
const note = html => `<p class="mnote"><em class="i" aria-hidden="true">i</em><span>${html}</span></p>`;

/* ---------- valores ---------- */
// V(lugar, chave): número do lugar ("__BR" = país, "__p" = o estado nas páginas do estado), ou null = sem dado.
const V = (id,key) => { const r=D().v[id]; if(!r) return null; const x=r[key]; return x==null?null:x; };
const fmtPh = (ph,v) => { if(v==null) return 'sem dado'; const dec=((ph.split(',')[1]||'').match(/0/g)||[]).length; return (ph.startsWith('R$')?'R$ ':'')+SW.num(v,dec)+(ph.endsWith('%')?'%':''); };
const fmt = (m,v) => fmtPh(m.ph,v);
const pct = (v,dec=0) => v==null?'sem dado':SW.num(v,dec)+'%';
const int = v => v==null?'sem dado':SW.num(v,0);
const n1 = v => v==null?'sem dado':SW.num(v,1);
// Números grandes: "46,0 mi", "178,8 mil".
const big = v => v==null?'sem dado':v>=1e6?SW.num(v/1e6,1)+' mi':v>=1e4?SW.num(v/1e3,1)+' mil':SW.num(v,0);
const CUT={};
const cutsOf = k => { const key=L.key+k; if(CUT[key]) return CUT[key];
  const a=L.ids.map(id=>V(id,k)).filter(x=>x!=null).sort((x,y)=>x-y), b=[];
  for(let i=1;i<6;i++){ const q=a[Math.min(a.length-1,Math.floor(i*a.length/6))]; if(q!=null&&(!b.length||q>b[b.length-1])) b.push(q); }
  return CUT[key]=b; };
const clsOf = (k,v) => { if(v==null) return 0; const b=cutsOf(k); let c=0; b.forEach(x=>{ if(v>=x) c++; }); return Math.min(5,c); };
const at = (v,hi) => v==null||!hi?0:Math.max(0,Math.min(100,v/hi*100));
const soma = a => a.reduce((s,x)=>s+(x||0),0);

/* ---------- nível: país por estado ou estado por município ---------- */
function mkLevel(){
  const sb = C.sub[S.lv];
  if(!sb){ const U=SW_DATA.UNITS, G=SW_GEO.states, units={};
    Object.keys(U).sort((a,b)=>U[a][0].localeCompare(U[b][0],'pt')).forEach(k=>units[k]={n:U[k][0],r:U[k][1],c:G[k].c});
    return {key:'BR',units,ids:Object.keys(units),regions:C.country.regions,regionLabel:C.country.regionLabel,Unit:C.country.Unit,unit:C.country.unit,units_:C.country.units,name:C.country.name,title:C.country.title,ramp:'r',parent:null,def:C.country.def,flag:()=>''}; }
  const G=SW_GEO_MUN, units={};
  Object.keys(G.units).sort((a,b)=>G.units[a].n.localeCompare(G.units[b].n,'pt')).forEach(k=>{ const p=V(k,'pop'); units[k]=Object.assign({},G.units[k],p!=null?{p}:{}); });
  return {key:sb.key,sb,units,ids:Object.keys(units),regions:G.regions,regionLabel:sb.regionLabel,Unit:sb.Unit,unit:sb.unit,units_:sb.units,name:sb.name,title:sb.title,ramp:'g',parent:C.country.name,def:sb.def,
    // Municípios pequenos: poucos alunos, a taxa muda muito de um ano para outro (só nas medidas marcadas com "few").
    flag:(id,m)=>{ if(!m||!m.few) return ''; return V(id,'pequeno')?'few':''; }};
}
const pname = id => id==='__p'?L.name:id==='__BR'?C.country.name:(L.units[id]?L.units[id].n:id);
const cmpOf = id => { const a=[]; if(id!=='__p'&&id!=='__BR') a.push({k:id,n:pname(id),c:L.key==='BR'?'pt':'pt f'}); if(L.parent) a.push({k:'__p',n:L.name,c:'rg'}); a.push({k:'__BR',n:C.country.name,c:'tk'}); return a; };
const cmpLegend = list => `<div class="lgd">${list.map(p=>`<span><i class="${p.c}"></i>${esc(p.n)}</span>`).join('')}</div>`;

/* ---------- endereços ---------- */
const href = (k,o={}) => { if(C.links[k]) return C.links[k]; const lv=o.lv||S.lv, base=(C.rotas[lv]||{})[k]; if(!base) return null;
  const p=new URLSearchParams(); if(o.u) p.set(k==='ficha'?'m':'u',o.u); if(o.v) p.set('v',o.v); const s=p.toString(); return base+(s?'?'+s:''); };

/* ---------- mapas ---------- */
// fill(lugar) -> {k: faixa 0–5} | {f: cor} (categorias) | {nd:true} (sem dado) | {few:true} (poucos alunos)
class BRMap{ constructor(el,o){ this.m=new SW.Map(el,{aria:o.aria,onHover:o.onHover,onClick:o.onClick}); this.svg=this.m.svg; }
  update(fill){ this.m.update({fill:u=>{const r=fill(u); return r.nd?{hatch:true}:r.f?{f:r.f}:{f:`var(--r${r.k})`,k:r.k};}}); }
  mark(s,h){ this.m.mark(s,h); } }
let mseq=0;
class MunMap{
  constructor(el,o){ const G=SW_GEO_MUN, id='mm'+(++mseq); this.id=id; this.o=o;
    el.innerHTML=`<svg class="map mun" viewBox="-4 -4 ${G.w+8} ${G.h+8}" role="img" aria-label="${esc(o.aria||'Mapa por município')}"><defs>
      <pattern id="${id}h" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" style="fill:var(--bg)"/><line x1="0" y1="0" x2="0" y2="4" style="stroke:var(--hatch);stroke-width:1.1"/></pattern>
      <pattern id="${id}d" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" style="fill:var(--bg)"/><circle cx="2" cy="2" r=".85" style="fill:var(--sub)"/></pattern></defs>
      <g class="g-m">${L.ids.map(k=>`<path data-u="${k}" d="${G.units[k].d}"><title>${esc(G.units[k].n)}</title></path>`).join('')}</g>
      <path class="hov" d=""/><path class="sel" d=""/><g class="g-lab"></g></svg>`;
    this.svg=el.querySelector('svg'); this.p={}; this.svg.querySelectorAll('[data-u]').forEach(p=>this.p[p.dataset.u]=p);
    if(o.static){ this.svg.style.pointerEvents='none'; return; }
    const hit=e=>{const t=e.target.closest('[data-u]'); return t&&t.dataset.u;};
    this.svg.addEventListener('mouseover',e=>{const u=hit(e); if(u) o.onHover&&o.onHover(u);});
    this.svg.addEventListener('mouseleave',()=>o.onHover&&o.onHover(null));
    this.svg.addEventListener('click',e=>{const u=hit(e); if(u) o.onClick&&o.onClick(u);});
  }
  update(fill){ for(const k in this.p){ const r=fill(k); this.p[k].style.fill = r.nd?`url(#${this.id}h)`: r.few?`url(#${this.id}d)`: r.f?r.f:`var(--g${r.k})`; } }
  mark(sel,hov){ const G=SW_GEO_MUN.units; this.svg.querySelector('.sel').setAttribute('d',sel&&G[sel]?G[sel].d:''); this.svg.querySelector('.hov').setAttribute('d',hov&&hov!==sel&&G[hov]?G[hov].d:'');
    const show=hov||sel, g=this.svg.querySelector('.g-lab'); if(!show||!G[show]||this.o.nolabel){ g.innerHTML=''; return; }
    const [x,y]=G[show].c, W=SW_GEO_MUN.w, right=x>W*.72; g.innerHTML=`<text class="lab out" x="${right?x-10:x+10}" y="${y+4}" text-anchor="${right?'end':'start'}" style="font-size:${MOB()?22:14}px">${esc(G[show].n)}</text>`; }
}
const mkMap = (el,o) => L.key==='BR'? new BRMap(el,o) : new MunMap(el,o);
const mapSvg = m => m.svg||m.m&&m.m.svg;

const legend = (m,{nd=0,few=0,k}={}) => { const b=cutsOf(k), f=v=>fmt(m,v), sh=v=>f(v).replace('R$ ','');
  const labs=!b.length?[]:[`até ${f(b[0])}`,...b.slice(1).map((x,i)=>`${sh(b[i])}–${sh(x)}`),`${sh(b[b.length-1])} ou mais`];
  return `<div class="legend"><div class="ramp">${labs.map((l,i)=>`<div><i style="background:var(--${L.ramp}${i})"></i>${l}</div>`).join('')}</div>
  ${few?`<div class="lg-h lg-d"><i></i>Poucos alunos (${few})</div>`:''}${nd?`<div class="lg-h"><i></i>Sem dado (${nd})</div>`:''}</div>
  <p class="srcnote" style="padding:6px 0 0">${t2(`Cada cor reúne o mesmo número de ${L.units_}.`,'Cores com o mesmo número de lugares.')}</p>`; };
// Legenda de categorias (mapa que mostra "o quê", não "quanto").
const catLegend = (cats,cnt={},nd=0) => `<div class="legend"><div class="keys" style="margin:0">${cats.map(c=>`<div class="key"><i style="background:${c.c}"></i><span>${esc(c.n)}</span>${cnt[c.k]!=null?`<em>${cnt[c.k]}</em>`:''}</div>`).join('')}</div>${nd?`<div class="lg-h" style="margin-top:8px"><i></i>Sem dado (${nd})</div>`:''}</div>`;

/* ---------- ranking com busca e filtro por região ---------- */
class Rank{
  constructor(el,o){ this.el=el; this.o=o; this.exp=false; this.q=''; this.rg='';
    el.innerHTML=`<div class="rk-tools"><label class="fld"><span class="sr">Buscar ${L.unit}</span><input type="search" placeholder="Buscar ${L.unit}" autocomplete="off"></label>
      <label class="fld"><span class="sr">${L.regionLabel}</span><select><option value="">Todas as regiões</option>${L.regions.map(r=>`<option>${esc(r)}</option>`).join('')}</select></label></div><div class="rk-b"></div>`;
    this.b=el.querySelector('.rk-b');
    el.querySelector('input').addEventListener('input',e=>{this.q=norm(e.target.value.trim()); this.render(this.last);});
    el.querySelector('select').addEventListener('change',e=>{this.rg=e.target.value; this.render(this.last);});
    this.b.addEventListener('mouseover',e=>{const li=e.target.closest('li[data-u]'); if(li) o.onHover(li.dataset.u);});
    this.b.addEventListener('mouseleave',()=>o.onHover(null));
    this.b.addEventListener('click',e=>{ if(e.target.closest('.more')){ this.exp=!this.exp; this.render(this.last); return; } const li=e.target.closest('li[data-u]'); if(li) o.onClick(li.dataset.u); });
    this.b.addEventListener('keydown',e=>{ if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key)) return; e.preventDefault();
      const ord=[...this.b.querySelectorAll('li[data-u]')].map(li=>li.dataset.u); let i=ord.indexOf(this.last.sel);
      i=e.key==='Home'?0:e.key==='End'?ord.length-1:Math.max(0,Math.min(ord.length-1,i+(e.key==='ArrowDown'?1:-1)));
      o.onClick(ord[i]); requestAnimationFrame(()=>{const li=this.b.querySelector(`li[data-u="${ord[i]}"]`); li&&li.focus();}); });
  }
  render(st){ this.last=st; const n=8, nm=id=>L.units[id].n, byN=(a,b)=>nm(a.id).localeCompare(nm(b.id),'pt');
    const val=st.rows.filter(r=>!r.nd&&!r.few).sort((a,b)=>b.v-a.v); val.forEach((r,i)=>r.rank=i+1);
    const few=st.rows.filter(r=>r.few&&!r.nd).sort((a,b)=>b.v-a.v), nd=st.rows.filter(r=>r.nd).sort(byN);
    const ok=r=>(!this.q||norm(nm(r.id)).includes(this.q))&&(!this.rg||L.units[r.id].r===this.rg), filt=!!(this.q||this.rg);
    const max=Math.max(...val.map(r=>r.v),...few.map(r=>r.v),1);
    const row=r=>`<li data-u="${r.id}" role="option" tabindex="${r.id===st.sel?0:-1}" aria-selected="${r.id===st.sel}" class="${r.id===st.sel?'on':''} ${r.id===st.hov?'hv':''} ${r.few?'small':''}">
      <span class="n">${r.rank||'—'}</span><span class="nm">${esc(nm(r.id))}</span>
      <span class="bar ${r.nd?'h':''}">${r.nd?'':`<i style="width:${Math.max(3,r.v/max*100)}%;${r.few?'opacity:.45':''}"></i>`}</span>
      <span class="v ${r.nd?'nd':''}">${r.nd?'sem dado':r.txt}</span></li>`;
    const grp=(t,i)=>`<li class="grp" aria-hidden="true">${i}${t}</li>`;
    let html='';
    if(filt||this.exp){ const a=val.filter(ok), b=few.filter(ok), c=nd.filter(ok);
      html=a.map(row).join('')+(b.length?grp(`Poucos alunos para comparar · ${b.length}`,'<i class="sw-h dots" style="background-color:transparent"></i>')+b.map(row).join(''):'')+(c.length?grp(`Sem dado · ${c.length}`,'<i class="sw-h"></i>')+c.map(row).join(''):'');
      if(!a.length&&!b.length&&!c.length) html=`<li class="empty">Nenhum ${L.unit} encontrado.</li>`; }
    else { html=val.slice(0,n).map(row).join(''); const all=[...val,...few,...nd], s=all.find(r=>r.id===st.sel);
      if(s&&!(s.rank&&s.rank<=n)) html+=`<li class="gap" aria-hidden="true">···</li>`+row(s); }
    this.b.innerHTML=`<div class="rk-h"><span>${L.Unit}</span><span>${st.col}</span></div>
      <div class="${(this.exp||filt)&&st.rows.length>14?'rk-scroll':''}"><ul class="rk" role="listbox" aria-label="${L.units_} por ${esc(st.col)}">${html}</ul></div>
      <div class="rk-more">${filt?`<span>${[val,few,nd].flat().filter(ok).length} de ${st.rows.length} ${L.units_}</span>`:`<button class="more" type="button" aria-expanded="${this.exp}">${this.exp?`Mostrar só os ${n} primeiros`:`Ver todos os ${st.rows.length} ${L.units_}`}</button>`}<span>${[few.length?`${few.length} com poucos alunos`:'',nd.length?`${nd.length} sem dado`:''].filter(Boolean).join(' · ')}</span></div>`;
  }
}

/* ---------- gráficos ---------- */
const niceTop=(v,n)=>{ const x=v*1.05/n, p=10**Math.floor(Math.log10(x)), f=x/p; return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p*n; };
const CH=[]; const reg=(el,f)=>{ el._r=f; if(!CH.includes(el)) CH.push(el); f(); };
H.reflow=()=>CH.forEach(el=>el.isConnected&&el._r());
// linha: {n, series:[{n,vals,main,dash}], xl(i), ticks:[i], h, aria, yu, fy, hi}
function line(el,o){ reg(el,()=>{
  const W=Math.max(240,Math.round(el.clientWidth||600)), Hh=o.h||(MOB()?200:260), L0=2, T=10, B=22, n=o.n;
  const hv0=o.hi||Math.max(...o.series.flatMap(s=>s.vals.filter(v=>v!=null))), hi=o.hi||niceTop(Number.isFinite(hv0)&&hv0>0?hv0:1,4);
  const fy=o.fy||(v=>SW.num(v,v%1===0?0:1));
  const R=Math.max(34,String(fy(hi)).length*7+12);
  const x=i=>L0+(n<2?0:i/(n-1))*(W-L0-R), y=v=>T+(1-v/hi)*(Hh-T-B), st=(W-L0-R)/Math.max(1,n-1);
  let g=''; const gl=o.gl||4;
  for(let j=0;j<=gl;j++){ const v=hi*j/gl; g+=`<line class="${j?'gl':'ax'}" x1="${L0}" x2="${W-R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="${W-R+6}" y="${(y(v)+4).toFixed(1)}">${j?fy(v):'0'}</text>`; }
  const tk=o.ticks||[0,Math.round((n-1)/2),n-1];
  tk.forEach((i,k)=>g+=`<text x="${x(i).toFixed(1)}" y="${Hh-5}" text-anchor="${k===0?'start':k===tk.length-1?'end':'middle'}">${o.xl(i)}</text>`);
  const path=v=>{let d='',m=true; for(let i=0;i<n;i++){ if(v[i]==null){m=true;continue;} d+=(m?'M':'L')+x(i).toFixed(1)+' '+y(v[i]).toFixed(1); m=false;} return d;};
  o.series.slice().reverse().forEach(s=>{ g+=`<path class="${s.main?'ln':'ln2'}" d="${path(s.vals)}" ${s.dash?'style="stroke-dasharray:5 4"':''}/>`;
    if(s.dots) s.vals.forEach((v,i)=>{ if(v!=null) g+=`<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${s.main?3.5:3}" style="fill:${s.main?'var(--accent)':'var(--bg)'};stroke:${s.main?'var(--accent)':'var(--sub)'};stroke-width:1.5"/>`; }); });
  const tw=o.series.length>1?220:160, th=22+18*o.series.length;
  el.innerHTML=`<svg class="chart" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}" role="img" aria-label="${esc(o.aria||'Série')}">${g}
    <g class="hv" style="display:none;pointer-events:none"><line class="xh" y1="${T}" y2="${Hh-B}"/><g class="tip"><rect rx="4" width="${tw}" height="${th}"/>${['',...o.series].map((s,i)=>`<text x="10" y="${18+18*i}" ${i?'':'style="font-weight:600"'}></text>`).join('')}</g></g>
    <rect class="hit" width="${W}" height="${Hh}" fill="transparent"/></svg>`;
  const svg=el.querySelector('svg'), hv=svg.querySelector('.hv'), tx=hv.querySelectorAll('text');
  svg.querySelector('.hit').onmousemove=e=>{ const r=svg.getBoundingClientRect(), i=Math.max(0,Math.min(n-1,Math.round(((e.clientX-r.left)/r.width*W-L0)/st))); hv.style.display='';
    const X0=x(i), l=hv.querySelector('line'); l.setAttribute('x1',X0); l.setAttribute('x2',X0);
    hv.querySelector('.tip').setAttribute('transform',`translate(${X0>W-tw-30?X0-tw-10:X0+10},${T})`);
    tx[0].textContent=(o.tipx||o.xl)(i); o.series.forEach((s,k)=>tx[k+1].textContent=(o.series.length>1?s.n+': ':'')+(s.vals[i]==null?'sem dado':fy(s.vals[i])+(o.yu?' '+o.yu:''))); };
  svg.querySelector('.hit').onmouseleave=()=>hv.style.display='none';
});}
// colunas: {n, vals, xl, ticks, tipx, aria, h, fy, yu, hl}
function cols(el,o){ reg(el,()=>{
  const W=Math.max(240,Math.round(el.clientWidth||600)), Hh=o.h||(MOB()?200:240), L0=2, T=8, B=22, n=o.n;
  const fy=o.fy||(v=>SW.num(v,v>=100?0:1));
  const hi=o.hi||niceTop(Math.max(...o.vals.filter(v=>v!=null))||1,4), R=Math.max(34,String(fy(hi)).length*7+12), bw=(W-L0-R)/n, x=i=>L0+i*bw, y=v=>T+(1-v/hi)*(Hh-T-B);
  let g='';
  for(let j=0;j<=4;j++){ const v=hi*j/4; g+=`<line class="${j?'gl':'ax'}" x1="${L0}" x2="${W-R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text x="${W-R+6}" y="${(y(v)+4).toFixed(1)}">${j?fy(v):'0'}</text>`; }
  o.vals.forEach((v,i)=>{ if(v==null) return; g+=`<rect class="col${o.hl&&o.hl(i)?' hl':''}" data-i="${i}" x="${(x(i)+bw*.15).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(bw*.7).toFixed(1)}" height="${(y(0)-y(v)).toFixed(1)}"/>`; });
  (o.ticks||[...Array(n).keys()]).forEach(i=>g+=`<text x="${(x(i)+bw/2).toFixed(1)}" y="${Hh-5}" text-anchor="middle">${o.xl(i)}</text>`);
  el.innerHTML=`<svg class="chart" viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}" role="img" aria-label="${esc(o.aria||'Colunas')}">${g}<g class="tip" style="display:none;pointer-events:none"><rect rx="4" width="200" height="44"/><text class="t1" x="10" y="18" style="font-weight:600"></text><text class="t2" x="10" y="36"></text></g></svg>`;
  const svg=el.querySelector('svg'), tip=svg.querySelector('.tip');
  svg.onmousemove=e=>{ const r=e.target.closest('rect[data-i]'); if(!r){tip.style.display='none';return;} const i=+r.dataset.i; tip.style.display='';
    tip.setAttribute('transform',`translate(${x(i)>W-240?x(i)-205:x(i)+bw+4},${T+4})`); tip.querySelector('.t1').textContent=o.tipx(i); tip.querySelector('.t2').textContent=o.vals[i]==null?'sem dado':fy(o.vals[i])+(o.yu?' '+o.yu:''); };
  svg.onmouseleave=()=>tip.style.display='none';
});}

/* ---------- formas em HTML ---------- */
const segBg = c => c==='hatch'?'':`background:${c}`;
const pctTxt = p => p<1&&p>0?'menos de 1%':SW.num(p,0)+'%';
const b100 = (parts,o={}) => `<div class="b100 ${o.sm?'sm':''} ${o.dim?'dimmable':''}" role="img" aria-label="${esc(o.aria||'Barra que soma 100%')}">${parts.map(p=>`<i data-k="${p.k}" class="${p.c==='hatch'?'h':''}" style="width:${p.p.toFixed(2)}%;${segBg(p.c)}" title="${esc(p.s||p.n)}: ${pctTxt(p.p)}"></i>`).join('')}</div>`;
const keys = (parts,o={}) => `<div class="keys" ${o.id?`id="${o.id}"`:''} ${o.style?`style="${o.style}"`:''}>${parts.map(p=>`<div class="key" data-k="${p.k}"><i class="${p.c==='hatch'?'hatch':''}" style="${segBg(p.c)};${p.c==='hatch'?'box-shadow:inset 0 0 0 1px var(--line2)':''}${p.c==='var(--track)'?';box-shadow:inset 0 0 0 1px var(--line2)':''}"></i><span>${esc(o.long?p.n:(p.s||p.n))}</span>${o.noval||p.p==null?'':`<em>${pctTxt(p.p)}</em>`}</div>`).join('')}</div>`;
const bindKeys = root => { root.querySelectorAll('.key').forEach(k=>{ k.onmouseenter=()=>{ root.querySelectorAll('.dimmable').forEach(b=>{b.classList.add('dim'); b.querySelectorAll('i').forEach(i=>i.classList.toggle('hi',i.dataset.k===k.dataset.k));}); k.classList.add('on'); };
  k.onmouseleave=()=>{ root.querySelectorAll('.dimmable').forEach(b=>b.classList.remove('dim')); k.classList.remove('on'); }; }); };
// Partes de contagens: cada uma com a sua % do total.
const parts = (base,cnt) => { const tot=base.reduce((s,b)=>s+(cnt&&cnt[b.k]||0),0); return base.map(b=>({...b,p:tot?(cnt[b.k]||0)/tot*100:0})); };
const trk = (list,get,o={}) => { const vals=list.map(p=>{ const x=get(p); return x==null?null:typeof x==='number'?{v:x}:x; });
  const hi=o.hi||Math.max(...vals.filter(Boolean).map(x=>x.v),0)*1.25||1;
  return `<span class="trk" aria-hidden="true">${list.map((p,i)=>[p,vals[i]]).reverse().map(([p,x])=>!x||x.v==null?'':`<span class="${p.c}" style="left:${at(x.v,hi).toFixed(1)}%"></span>`).join('')}</span>`; };
const sit = (kind,title,text) => { const sw=kind==='state'?'background:var(--r2)':kind==='soon'?'background:var(--track)':'';
  return `<div class="sit" role="note"><i class="sw ${kind==='nodata'?'hatch':''}" style="${sw}"></i><div><h3>${title}</h3><p>${text}</p></div></div>`; };
const placeSel = (id,cur,label='Lugar') => `<label class="fld"><span>${label}</span><select id="${id}"><option value="${L.key==='BR'?'__BR':'__p'}" ${cur==='__p'||cur==='__BR'?'selected':''}>${esc(L.name)}${L.parent?' (estado)':''}</option>${L.ids.map(k=>`<option value="${k}" ${k===cur?'selected':''}>${esc(L.units[k].n)}</option>`).join('')}</select></label>`;
const startPlace = (def) => (S.u&&L.units[S.u])?S.u:(def||(L.key==='BR'?'__BR':'__p'));
// 100 quadradinhos com partes (contagens de 0 a 100, arredondadas para somar 100).
// A 1ª parte é arredondada como no mapa e no ranking; as outras dividem o resto pelas maiores frações.
const r100 = vals => { const r=vals.map((v,i)=>i?Math.floor(v||0):Math.round(v||0)); let rest=100-soma(r); const fr=vals.map((v,i)=>[(v||0)-r[i],i]).filter(x=>x[1]).sort((a,b)=>b[0]-a[0]); for(const [,i] of fr){ if(rest<=0) break; r[i]++; rest--; } return r; };
const waffle = (vals,colors,o={}) => { const r=r100(vals);
  const cells=[]; r.forEach((n,i)=>{ for(let j=0;j<n;j++) cells.push(colors[i]); });
  return `<div class="edu-wf ${o.sm?'sm':''}" role="img" aria-label="${esc(o.aria||'')}">${cells.map(c=>`<i style="background:${c};${c==='var(--track)'?'box-shadow:inset 0 0 0 1px var(--line2)':''}"></i>`).join('')}</div>`; };

/* ---------- página ---------- */
const setFlag=()=>{ const sb=L.sb; if(sb&&sb.flag) document.documentElement.style.setProperty('--flag',sb.flag[SW.theme()]||sb.flag.light); };
function shell(){
  const T=C.TABS, lab=(T.flatMap(g=>g.items).find(i=>i[0]===S.p)||[])[1];
  SW.onTheme.push(setFlag); setFlag();
  const cr=[`<a href="${href('geral',{lv:'BR'})}">${C.theme}</a>`]; const sep='<span>/</span>';
  if(L.key==='BR') cr.push(S.p==='geral'?`<span>${C.country.name}</span>`:`<a href="${href('geral')}">${C.country.name}</a>`);
  else { cr.push(`<a href="${href('geral',{lv:'BR'})}">${C.country.name}</a>`); cr.push(S.p==='geral'?`<span>${L.name}</span>`:`<a href="${href('geral')}">${L.name}</a>`); }
  if(S.p==='ficha'){ cr.push(`<span>${esc(pname(fichaId()))}</span>`); } else if(S.p!=='geral') cr.push(`<span>${lab||''}</span>`);
  $('crumb').innerHTML=cr.join(sep);
  $('title').textContent=S.p==='ficha'?pname(fichaId()):L.title;
  document.title=`${S.p==='ficha'?pname(fichaId()):(lab||'Visão geral')} · ${L.title} · StatWorld`;
  if(S.p!=='ficha'){
    const subs=Object.values(C.sub);
    $('lvl').innerHTML=`<div class="lvl">${L.key==='BR'?`<b>${C.country.name} por ${C.country.unit}</b>${subs.map(s=>`<span aria-hidden="true">·</span><a href="${href(S.p,{lv:s.key})||href('geral',{lv:s.key})}">${s.name} por ${s.unit}</a>`).join('')}<span aria-hidden="true">·</span><span>outros estados por município <em class="soon">em breve</em></span>`
      :`<a href="${href(S.p,{lv:'BR'})||href('geral',{lv:'BR'})}">${C.country.name} por ${C.country.unit}</a><span aria-hidden="true">·</span><b>${L.name} por ${L.unit}</b>`}</div>`;
    SW2.href=k=>href(k); const nav=SW2.mountNav($('tabs'),S.p,T); nav.setAttribute('aria-label','Seções de '+C.theme);
  }
}
H.mount=()=>{ C=window.SW_CFG; L=mkLevel();
  // Período de cada medida: o dos nossos arquivos.
  const R=D().refs; Object.values(C.measures).forEach(m=>{ if(!m.ref) m.ref=R[m.src]; });
  const G=C.measures.gasto; G.h=`Gasto público em educação por aluno em ${R.siconfi}`;
  if(L.key!=='BR'){ G.long=G.longMun; G.what=G.whatMun; G.h=`Gasto da prefeitura com educação por aluno em ${R.siconfi}`; G.l='Gasto da prefeitura'; }
  shell(); (TAB[S.p]||TAB.geral)();
  let w=document.documentElement.clientWidth; new ResizeObserver(()=>{ const n=document.documentElement.clientWidth; if(n!==w){ w=n; clearTimeout(H._t); H._t=setTimeout(H.reflow,120); } }).observe(document.body); };

/* ---------- "Barras em ordem | Mapa" ----------
   Mapa só quando o lugar é a história (decisão do dono, 6 dez 2026): a aba abre nas barras em ordem
   (o ranking vai para o lugar do mapa) e o mapa fica num botão. o.mapa=true abre no mapa. */
let FORMA=null; const LARGO=matchMedia('(min-width:1101px)');
function formaMapa(o){
  const body=$('body'), grid=body.querySelector('.grid'), side=grid.querySelector('.side'), rk=$('rank');
  let ctrl=body.querySelector('.ctrl');
  if(!ctrl){ ctrl=document.createElement('div'); ctrl.className='ctrl'; grid.before(ctrl); }
  const box=document.createElement('div'); box.className='seg forma'; box.setAttribute('role','group'); box.setAttribute('aria-label','Ver como'); ctrl.append(box);
  const ver=v=>{ FORMA=v; const barras=v==='barras';
    box.innerHTML=[['barras','Barras em ordem'],['mapa','Mapa']].map(([k,n])=>`<button type="button" data-f="${k}" class="${k===v?'on':''}" aria-pressed="${k===v}">${n}</button>`).join('');
    $('map').hidden=barras; $('legend').hidden=barras; grid.classList.toggle('so-barras',barras);
    // Só no computador o ranking vai para o lugar do mapa; no celular fica embaixo do cartão.
    if(barras&&LARGO.matches) $('legend').after(rk); else side.append(rk); };
  LARGO.onchange=()=>ver(FORMA);
  box.onclick=e=>{ const b=e.target.closest('button'); if(b) ver(b.dataset.f); };
  ver(FORMA||(o.mapa?'mapa':'barras'));
}

/* ---------- molde mapa + ficha + ranking ---------- */
// o: {measures, cur, facts, chips, pre, below, side(id), onSel(st), cat:{cats, of(id)} (mapa de categorias)}
function mapTab(o){
  const st={m:(o.measures.includes(S.m)?S.m:o.cur), sel:(S.u&&L.units[S.u])?S.u:L.def, hov:null};
  $('body').innerHTML=`${o.pre||''}${o.measures.length>1?`<div class="ctrl">${o.chips?`<div class="prods" id="seg" role="tablist" aria-label="Medida"></div>`:`<div class="seg" id="seg" role="tablist" aria-label="Medida"></div>`}</div>`:''}
    <div class="grid"><div><div class="vh"><div><h2 id="mh"></h2><p id="ms"></p></div></div><div id="mst" style="margin-top:8px"></div><div id="mnote"></div>
      <div id="map" style="margin-top:16px"></div><div id="legend"></div></div>
      <aside class="side"><div id="sideTop"></div><div id="card"></div><div id="rank"></div></aside></div>${o.below?`<div class="blk" id="below"></div>`:''}`;
  const hov=u=>{st.hov=u;draw()}, clk=u=>{st.sel=u;draw();o.onSel&&o.onSel(st)};
  const map=mkMap($('map'),{aria:'',onHover:hov,onClick:clk}), rank=new Rank($('rank'),{onHover:hov,onClick:clk});
  formaMapa(o);
  let rows=[];
  const measure=()=>{ const m=C.measures[st.m];
    $('mh').textContent=t2(m.h,m.l); $('ms').textContent=m.long+(L.key==='BR'?', por estado.':', por município.');
    $('mst').innerHTML=mstamp(m);
    $('mnote').innerHTML=note(`${m.what}${L.key!=='BR'&&m.few?` <b>Em ${L.units_} com menos de ${SW.num(C.small.few/1000,0)} mil habitantes há poucos alunos em cada série e o número muda muito de um ano para outro; eles aparecem pontilhados.</b>`:''}`);
    const sv=mapSvg(map); sv&&sv.setAttribute('aria-label',m.long);
    rows=L.ids.map(id=>{ const fl=L.flag(id,m), v=V(id,st.m); return {id,v,nd:v==null,few:fl==='few'&&v!=null,txt:fmt(m,v)}; });
    const K=o.cat;
    if(K){ // mapa de categorias: a cor diz "o quê"; o ranking continua pela medida
      $('mh').textContent=t2(K.h,K.s||K.h); $('ms').textContent=K.sub; $('mst').innerHTML=K.stamp; $('mnote').innerHTML=note(K.what);
      sv&&sv.setAttribute('aria-label',K.h);
      const cnt={}; let nd=0; L.ids.forEach(id=>{ const c=V(id,K.key); if(c==null) nd++; else cnt[c]=(cnt[c]||0)+1; });
      map.update(id=>{ const x=K.cats.find(z=>z.k===V(id,K.key)); return x?{f:x.c}:{nd:true}; });
      $('legend').innerHTML=catLegend(K.cats,cnt,nd); }
    else { map.update(id=>{ const r=rows.find(x=>x.id===id); return {k:clsOf(st.m,r.v),nd:r.nd,few:r.few}; });
      $('legend').innerHTML=legend(m,{k:st.m,nd:rows.filter(r=>r.nd).length,few:rows.filter(r=>r.few).length}); }
    draw(); o.onSel&&o.onSel(st); };
  const draw=()=>{ const m=C.measures[st.m], show=st.hov||st.sel, u=L.units[show], r=rows.find(x=>x.id===show)||{};
    map.mark(st.sel,st.hov);
    const facts=(o.facts||[]).filter(k=>k!==st.m).map(k=>{const f=C.measures[k]; return `<div class="fact"><span>${f.long}</span><b>${fmt(f,V(show,k))}</b></div>`;}).join('');
    const bigv=r.nd?`<div class="nodata"><i class="sw-h"></i>Sem dado para este ${L.unit}</div>`:`<div class="big">${fmt(m,r.v).replace(/^R\$ /,()=>'R$&nbsp;')}<small${m.ph.startsWith('R$')?' style="display:block"':''}>${m.unit}</small></div>`;
    const sub=C.sub[show];
    const link=L.key==='BR'?(sub?`<a class="lnk" href="${href(S.p,{lv:sub.key})||href('geral',{lv:sub.key})}">Ver os ${sub.units} de ${sub.name} ${ARW}</a>`:`<span class="line" style="color:var(--sub)">Municípios de ${esc(u.n)} <em class="soon">em breve</em></span>`)
      :`<a class="lnk" href="${href('ficha',{u:show})}">Abrir a ficha de educação de ${esc(u.n)} ${ARW}</a>`;
    $('card').innerHTML=`<div class="card" aria-live="polite"><div class="meta">${L.key==='BR'?u.r:`${L.regionLabel} de ${esc(u.r)}`}</div>
      <div class="nm">${esc(u.n)}</div>${o.cat?o.cat.card(show):''}${bigv}
      ${r.few?`<div class="line" style="color:var(--sub);font-size:14px">Poucos alunos: este número muda muito de um ano para outro. Compare com ${L.name}: ${fmt(m,V('__p',st.m))}.</div>`:''}
      <div class="facts">${L.parent?`<div class="fact"><span>${L.name}</span><b>${fmt(m,V('__p',st.m))}</b></div>`:''}<div class="fact"><span>${C.country.name}</span><b>${fmt(m,V('__BR',st.m))}</b></div>${facts}</div>
      <div style="margin-top:8px">${mstamp(m)}</div><div style="margin-top:10px">${link}</div></div>`;
    $('sideTop').innerHTML=o.side?o.side(show,st):''; $('sideTop').hidden=!o.side;
    rank.render({rows,sel:st.sel,hov:st.hov,col:m.col});
  };
  if(o.measures.length>1){ if(o.chips){ const el=$('seg'), paint=c=>el.innerHTML=o.measures.map(k=>`<button class="prod ${k===c?'on':''}" role="tab" aria-selected="${k===c}" data-k="${k}">${C.measures[k].l}</button>`).join('');
      paint(st.m); el.onclick=e=>{const b=e.target.closest('button'); if(b){st.m=b.dataset.k; paint(st.m); measure();}}; }
    else SW2.seg($('seg'),o.measures.map(k=>[k,t2(C.measures[k].l,C.measures[k].s)]),st.m,k=>{st.m=k;measure();}); }
  measure(); return st;
}
const viewSeg=()=>`<div class="ctrl"><div class="seg" id="vseg" role="tablist" aria-label="Vista"></div></div>`;
const bindViews=(views,cur,on)=>SW2.seg($('vseg'),views,cur,on);

/* ---------- abas ---------- */
const TAB={};
const soonTab=k=>()=>{ $('body').innerHTML=`<div style="margin-top:24px">${sit('soon','Em breve',`Esta parte ainda não tem dado no StatWorld. Fonte prevista: ${esc(C.emBreve[k]||'a definir')}`)}</div>`; };
TAB.alfa=soonTab('alfa'); TAB.enem=soonTab('enem'); TAB.superior=soonTab('superior');
// 'no Brasil', 'na Bahia', 'em São Paulo', 'em Campinas'.
const emL = id => `${(id==='__BR'?C.prep.__BR:id==='__p'?C.prep[L.key]:L.key==='BR'?C.prep[id]:'em')||'em'} ${esc(pname(id))}`;
const TOP = () => L.key==='BR'?'__BR':'__p';
const ANO = k => D().refs[k];
const swatch = c => `<i class="edu-sw" style="${segBg(c)}${c==='var(--track)'?';box-shadow:inset 0 0 0 1px var(--line2)':''}"></i>`;
const trilhaParts = m => C.trilha.map((t,i)=>({...t,p:m?m[i]:0}));
const sumOr = a => a&&a.some(x=>x!=null)?soma(a):null;

/* Visão geral: o caminho (100 crianças), o mapa de categorias e os números de partida */
TAB.geral=()=>{
  const id0=TOP(), tr=V(id0,'trilha'), cam=V(id0,'caminho'), fim=tr&&tr[3], BR=L.key==='BR';
  const pre=`<section class="edu-hero">
    <div><p class="edu-k">O caminho escolar · ${esc(L.name)}</p>
      <h2 class="edu-h">${cam==null?`Sem dado do caminho escolar para ${esc(L.name)}.`:`De cada 100 crianças que entram no 1º ano, <b>${r100(fim)[0]}</b> terminam o ensino médio na idade certa.`}</h2>
      <p class="edu-p">${t2(`Uma turma de 100 crianças, seguindo as taxas de aprovação, reprovação e abandono de cada série em ${ANO('rend')}, do 1º ano do fundamental à 3ª série do médio. Não são alunos reais: é o que aconteceria se as taxas de hoje valessem para a trajetória toda.`,`Turma simulada de 100 crianças com as taxas de ${ANO('rend')}.`)}</p>
      <div style="margin-top:10px">${mstamp(C.measures.caminho)}</div>
      <a class="lnk" style="margin-top:12px" href="${href('caminho')}">Ver o caminho passo a passo ${ARW}</a></div>
    <div>${fim?waffle(fim,C.trilha.map(t=>t.c),{aria:`De cada 100 crianças: ${SW.num(fim[0],0)} na idade certa, ${SW.num(fim[1],0)} atrasadas ainda na escola, ${SW.num(fim[2],0)} saíram da escola`}):''}
      ${fim?`<div class="edu-tri">${C.trilha.map((t,i)=>`<div>${swatch(t.c)}<b>${r100(fim)[i]}</b><span>${esc(t.n.toLowerCase())}</span></div>`).join('')}</div>`:''}</div></section>`;
  const cat=BR?{key:'perde',cats:C.perde,h:'Onde o caminho perde mais gente',s:'Onde mais se perde',sub:'Etapa com mais alunos reprovados ou que abandonaram a escola, por estado.',stamp:stamp('rend',ANO('rend'),'anual'),
      what:`Para cada estado, somamos reprovação e abandono dos anos iniciais, dos anos finais e do ensino médio e mostramos a etapa com a maior soma. O ranking mostra o caminho inteiro: de cada 100 crianças, quantas terminam o médio na idade certa.`,
      card:id=>{ const k=V(id,'perde'), c=C.perde.find(x=>x.k===k), p=V(id,'perdas'); return c?`<div class="edu-cl">${swatch(c.c)} Perde mais no <b>${esc(c.n.toLowerCase())}</b>: ${SW.num(p[k],1)}% reprovam ou abandonam</div>`:''; }}
    :{key:'quem',cats:C.quemCuida,h:'Quem cuida dos anos finais',s:'Quem cuida do 6º ao 9º',sub:'Rede que atende a maior parte dos alunos públicos do 6º ao 9º ano, por município.',stamp:stamp('censo',ANO('censo'),'anual'),
      what:`Nos anos finais do fundamental (6º ao 9º ano), a escola pública pode ser da prefeitura ou do estado. Marcamos a rede que atende mais de 60% dos alunos das escolas públicas; quando nenhuma passa disso, “dividido”. O ranking mostra a parte de todos os alunos da etapa que está na prefeitura.`,
      card:id=>{ const c=C.quemCuida.find(x=>x.k===V(id,'quem')); return c?`<div class="edu-cl">${swatch(c.c)} ${esc(c.n)}</div>`:''; }};
  mapTab({pre,measures:[BR?'caminho':'munEF2'],cur:BR?'caminho':'munEF2',facts:BR?['idebAI','publica']:['caminho','idebAF'],cat,below:true,onSel:()=>{
    const cards=C.overview.map(k=>{ const m=C.measures[k], tab={caminho:'caminho',idebAI:'ideb',publica:'rede',analf:'geracoes'}[k], v=V(id0,k);
      return `<div class="card"><div class="meta">${esc(m.l)}</div><div class="big">${v==null?'<span class="nd">sem dado</span>':fmt(m,v)}<small>${m.unit}</small></div>
        <p class="line" style="color:var(--sub);font-size:14px">${esc(m.long)}</p>
        ${L.parent?`<div class="facts"><div class="fact"><span>${C.country.name}</span><b>${fmt(m,V('__BR',k))}</b></div></div>`:''}
        <div style="margin-top:8px">${mstamp(m)}</div>${tab&&href(tab)?`<a class="lnk" style="margin-top:8px" href="${href(tab)}">Ver mais ${ARW}</a>`:''}</div>`; }).join('');
    $('below').innerHTML=`<h2 class="sec-h">Os números de partida · ${esc(L.name)}</h2><div class="edu-cards">${cards}</div>`; }});
};

/* Quem está na escola */
TAB.matriculas=()=>{
  const st={pl:startPlace()};
  $('body').innerHTML=`<div class="ctrl2" style="margin-top:24px">${placeSel('pl',st.pl)}</div><div id="mb"></div>`;
  $('pl').onchange=e=>{st.pl=e.target.value;render();};
  const render=()=>{ const list=cmpOf(st.pl), pn=esc(pname(st.pl)), en=emL(st.pl), me=V(st.pl,'matEtapa');
    const bars=list.map(p=>({p,parts:parts(C.etapas,V(p.k,'matEtapa'))}));
    const esp=me&&me.esp, srs=V(st.pl,'serie');
    $('mb').innerHTML=`<div class="two"><div>
      <div class="vh"><div><h2>${t2(`Quem está na escola ${en}`,`Matrículas, ${pn}`)}</h2><p>${t2(`Matrículas da educação básica no Censo Escolar ${ANO('censo')}, por etapa. Cada barra soma 100% dos alunos do lugar.`,`Cada barra soma 100%.`)}</p></div>${stamp('censo',ANO('censo'),'anual')}</div>
      <div class="kv" style="margin-top:16px"><b>${big(V(st.pl,'mat'))}</b><span>matrículas em ${int(V(st.pl,'escolas'))} escolas</span></div>
      <div class="blk" style="margin-top:20px"><div style="display:grid;gap:12px">${bars.map(({p,parts})=>`<div class="b100-r"><div><b>${esc(p.n)}</b><span>${p.k===st.pl?'':big(V(p.k,'mat'))+' alunos'}</span></div>${V(p.k,'matEtapa')?b100(parts,{dim:true,aria:`Matrículas por etapa em ${p.n}`}):'<span class="nd">sem dado</span>'}</div>`).join('')}</div>
        <ul class="dm edu-et" style="margin-top:18px">${bars[0].parts.map(e=>`<li data-k="${e.k}"><span class="nm">${swatch(e.c)}<span>${esc(e.n)}<small>${esc(e.idade)} · ${esc(e.isced)}</small></span></span><span class="v">${me?int(me[e.k]):'sem dado'}</span><span class="v s">${me?pctTxt(e.p):''}</span></li>`).join('')}</ul></div>
      <div class="blk"><div class="vh"><div><h2>${t2('Alunos em cada série','Alunos por série')}</h2><p>Do 1º ano do fundamental à 3ª série do médio, ${en}. Quando uma série tem menos alunos que a anterior, parte da turma ficou para trás ou saiu.</p></div></div><div id="sr" style="margin-top:12px"></div></div>
      </div><aside class="what"><h3>O que estes números medem</h3>
        <div class="kv"><b>${pct(V(st.pl,'integral'),1)}</b><span>dos alunos estudam em tempo integral (7 horas ou mais por dia)</span></div>
        <p>O Censo Escolar conta cada matrícula na última quarta-feira de maio, pela cidade da escola. Um aluno em dois cursos conta duas vezes.</p>
        ${esp?`<p class="s">Educação especial: ${int(esp)} alunos com deficiência. Eles já estão contados nas etapas (em classes comuns ou exclusivas), por isso não aparecem como uma parte da barra.</p>`:''}
        <p class="s">Educação profissional fora do médio: cursos técnicos feitos depois ou ao lado do ensino médio, e qualificação. O técnico integrado ao médio está dentro do ensino médio.</p>
        <p class="s">ISCED é a classificação internacional da UNESCO, para comparar etapas entre países.</p>${stamp('censo',ANO('censo'),'anual')}</aside></div>`;
    bindKeys($('mb'));
    if(srs) cols($('sr'),{n:12,vals:srs,xl:i=>C.series[i],tipx:i=>i<9?`${C.series[i]} ano do fundamental`:`${C.series[i]} série do médio`,aria:'Alunos em cada série',fy:v=>big(v),yu:'alunos',hl:i=>i>=9});
    else $('sr').innerHTML='<span class="nd">sem dado</span>'; };
  render();
};

/* Pública e privada */
TAB.rede=()=>mapTab({measures:['publica','munEF1','munEF2'],cur:'publica',facts:['publica','munEF1','munEF2'],below:true,onSel:st=>{
  const id=st.sel, mr=V(id,'matRede'), pn=esc(pname(id)), en=emL(id), R=C.redes;
  const rows=C.etapas.filter(e=>mr&&mr[e.k==='profFora'?'prof':e.k]).map(e=>{ const a=mr[e.k==='profFora'?'prof':e.k]; return {e,parts:R.map((r,i)=>({...r,p:soma(a)?a[i]/soma(a)*100:0}))}; });
  $('below').innerHTML=`<div class="vh"><div><h2>${t2(`Quem cuida de cada etapa ${en}`,`Quem cuida de cada etapa`)}</h2><p>Parte das matrículas de cada etapa em escolas federais, estaduais, municipais e privadas, em ${ANO('censo')}.</p></div>${stamp('censo',ANO('censo'),'anual')}</div>
    ${keys(R.map(r=>({...r,p:null})),{noval:true})}
    ${mr?`<div style="display:grid;gap:12px;margin-top:16px">${rows.map(({e,parts})=>`<div class="b100-r"><div><b>${esc(e.k==='profFora'?'Educação profissional':e.n)}</b><span>${parts.filter(p=>p.p>=50).map(p=>`${p.n}: ${pctTxt(p.p)}`).join('')}</span></div>${b100(parts,{dim:true,aria:`${e.n}: matrículas por rede`})}</div>`).join('')}</div>`:sit('nodata','Sem dado',`O Censo Escolar não tem matrículas para ${pn}.`)}
    <p class="srcnote" style="padding:10px 0 0">Educação profissional aqui inclui o técnico integrado ao ensino médio.</p>`;
  bindKeys($('below')); }});

/* O caminho */
TAB.caminho=()=>mapTab({measures:['caminho'],cur:'caminho',facts:[],below:true,onSel:st=>{
  const id=st.sel, pn=esc(pname(id)), en=emL(id), tr=V(id,'trilha'), few=L.flag(id,C.measures.caminho)==='few', rd=V(id,'rend'), ap=V(id,'aprovSerie');
  const list=cmpOf(id);
  $('below').innerHTML=`<div class="vh"><div><h2>${t2(`100 crianças entram no 1º ano ${en}`,`100 crianças, ${pn}`)}</h2><p>${t2(`Onde estão depois de 4, 8 e 12 anos, se as taxas de ${ANO('rend')} valessem para a trajetória toda. Um quadrado é uma criança.`,`Um quadrado é uma criança.`)}</p></div>${mstamp(C.measures.caminho)}</div>
    ${few?note(`${pn} tem poucos alunos em cada série: as taxas, e por isso o caminho, mudam muito de um ano para outro.`):''}
    ${tr?`${keys(trilhaParts(tr[3]).map(p=>({...p,p:null})),{noval:true,long:true})}<div class="edu-c4">${C.marcos.map((mc,i)=>`<div><h3>${t2(mc.n,mc.s)}</h3>${waffle(tr[i],C.trilha.map(t=>t.c),{sm:true,aria:`${mc.n}: ${SW.num(tr[i][0],0)} na idade certa`})}
      <div class="n"><b>${r100(tr[i])[0]}</b><span>${i?'na idade certa':'crianças'}</span></div>${i?`<p class="s">${r100(tr[i])[1]} atrasadas · ${r100(tr[i])[2]} saíram</p>`:''}</div>`).join('')}</div>`:sit('nodata','Sem dado',`O INEP não publicou as taxas de todas as séries para ${pn}.`)}
    <div class="two" style="margin-top:40px"><div>
      <h3 class="sec-h" style="margin-bottom:12px">O que acontece com os alunos em cada etapa, ${ANO('rend')}</h3>
      ${keys(C.rendPartes.map(p=>({...p,p:null})),{noval:true})}
      <div style="display:grid;gap:12px;margin-top:14px">${C.idebEtapas.map(([k,n,d])=>{ const x=rd&&rd.total&&rd.total[k]; const ok=x&&x[0]!=null; const pp=C.rendPartes.map((p,i)=>({...p,p:ok?(x[i]||0):0}));
        return `<div class="b100-r"><div><b>${n}</b><span>${ok?`${SW.num(x[1],1)}% reprovam · ${SW.num(x[2],1)}% abandonam`:d}</span></div>${ok?b100(pp,{dim:true,aria:`${n}: aprovação, reprovação e abandono`}):'<span class="nd">sem dado</span>'}</div>`; }).join('')}</div>
      <h3 class="sec-h" style="margin:28px 0 8px">Aprovação em cada série, ${pn}</h3><div id="ap"></div></div>
      <aside class="what"><h3>Como o caminho é calculado</h3><p>${esc(C.measures.caminho.what)}</p>
        <p class="s">Na idade certa: chegou à série esperada sem nenhuma reprovação. Atrasados: ainda na escola, mas uma ou mais séries atrás. Saíram: abandonaram a escola em algum ano.</p>
        <p class="s">As taxas são do INEP (aprovação, reprovação e abandono em cada série do ano). O caminho é uma conta do StatWorld.</p>
        ${list.slice(1).map(p=>`<div class="fact"><span>${esc(p.n)}</span><b>${fmt(C.measures.caminho,V(p.k,'caminho'))}</b></div>`).join('')}${stamp('rend',ANO('rend'),'anual')}</aside></div>`;
  bindKeys($('below'));
  if(ap&&ap.some(x=>x!=null)) cols($('ap'),{n:12,vals:ap,xl:i=>C.series[i],tipx:i=>i<9?`${C.series[i]} ano do fundamental`:`${C.series[i]} série do médio`,aria:'Aprovação em cada série',hi:100,fy:v=>SW.num(v,0)+'%',hl:i=>i>=9});
  else $('ap').innerHTML='<span class="nd">sem dado</span>'; }});

/* IDEB e metas */
TAB.ideb=()=>{
  mapTab({measures:['idebAI','idebAF','idebEM'],cur:{ef2:'idebAF',em:'idebEM'}[S.v]||'idebAI',facts:['idebAI','idebAF','idebEM'],below:true,onSel:function draw(st){
    const m=C.measures[st.m], et=m.etapa, id=st.sel, pn=esc(pname(id)), en=emL(id), I=V(id,'ideb'), E=I&&I[et];
    const redes=C.idebRedes.filter(([k])=>E&&E[k]&&Object.keys(E[k].obs||{}).length);
    if(!st.rede||!redes.some(r=>r[0]===st.rede)) st.rede=(redes.find(r=>r[0]==='publica')||redes.find(r=>r[0]==='estadual')||redes[0]||[])[0];
    const x=E&&E[st.rede], anos=(L.key==='BR'||id==='__p'?D().anosIdebBR:D().anosIdeb)[et]||D().anosIdebBR[et];
    const BRx=(V('__BR','ideb')||{})[et]; const brR=BRx&&(BRx[st.rede]||BRx.publica||BRx.estadual);
    const n=x&&x.ano!=null&&x.obs[x.ano]!=null&&x.rend?x.obs[x.ano]/x.rend:null;
    $('below').innerHTML=`<div class="vh"><div><h2>${t2(`${m.h} ${en}, desde ${anos[0]}`,`${m.l}, ${pn}`)}</h2><p>${t2(`Nota observada a cada dois anos e a meta que o INEP fixou para aquele ano (as metas foram até 2021).`,`Nota e meta.`)}</p></div>${stamp('ideb',`${anos[0]}–${anos[anos.length-1]}`,'bienal')}</div>
      ${redes.length>1?`<div class="ctrl"><div class="seg" id="rseg" role="tablist" aria-label="Rede"></div></div>`:''}
      ${x?`<div class="edu-math"><div><span>Aprendizado (SAEB)</span><b>${n==null?'—':SW.num(n,1)}</b><small>matemática ${x.mat==null?'—':SW.num(x.mat,0)} · português ${x.port==null?'—':SW.num(x.port,0)} pontos, convertidos para 0 a 10</small></div><em>×</em>
        <div><span>Aprovação (fluxo)</span><b>${x.rend==null?'—':SW.num(x.rend,2)}</b><small>de 0 a 1: quanto mais perto de 1, menos reprovação</small></div><em>=</em>
        <div class="r"><span>IDEB ${x.ano||''}</span><b>${x.ano&&x.obs[x.ano]!=null?SW.num(x.obs[x.ano],1):'—'}</b><small>de 0 a 10</small></div></div>
        <div class="lgd" style="margin-top:20px"><span><i class="ln"></i>${pn}, ${esc((redes.find(r=>r[0]===st.rede)||[])[1]||'')}</span><span><i class="ln d"></i>Meta</span>${id!=='__BR'&&brR?`<span><i class="ln s"></i>${C.country.name}</span>`:''}</div><div id="il" style="margin-top:8px"></div>`
      :sit('nodata','Sem dado',`O INEP não divulga o IDEB desta etapa para ${pn} (poucos alunos avaliados ou escolas sem a etapa).`)}
      <p class="srcnote" style="padding:10px 0 0">Rede pública: escolas estaduais e municipais juntas. Cada edição avalia alunos diferentes: a linha mostra como a rede está, não a mesma turma ao longo do tempo.</p>`;
    if(redes.length>1) SW2.seg($('rseg'),redes.map(([k,n])=>[k,n]),st.rede,k=>{st.rede=k;draw(st);});
    if(x){ const ser=o=>anos.map(a=>o&&o[a]!=null?o[a]:null), series=[{n:pname(id),main:true,dots:true,vals:ser(x.obs)},{n:'Meta',dash:true,vals:ser(x.meta)}];
      if(id!=='__BR'&&brR) series.push({n:C.country.name,vals:ser(brR.obs)});
      line($('il'),{n:anos.length,series,xl:i=>String(anos[i]),ticks:anos.map((a,i)=>i).filter(i=>!MOB()||i%2===0||i===anos.length-1),hi:10,gl:5,aria:`${m.h}: nota e meta por ano`,fy:v=>SW.num(v,v%1?1:0)}); } }});
};

/* As escolas: a planta da escola típica */
TAB.escolas=()=>{
  let lado='pub';
  mapTab({measures:['net','bib','lab','quadra','esgoto','acess'],cur:'net',chips:true,facts:[],below:true,onSel:function draw(st){
    const id=st.sel, pn=esc(pname(id)), en=emL(id), inf=V(id,'infra'), sal=V(id,'salas'), er=V(id,'escRede');
    const items=C.infra.filter(i=>!i.estrutura);
    const room=i=>{ const x=inf&&inf[i.k]&&inf[i.k][lado], v=x?x.escolas:null, o=inf&&inf[i.k]&&inf[i.k][lado==='pub'?'pri':'pub'];
      return `<div class="edu-room ${i.k===st.m?'on':''}" data-a="${i.area}"><div class="f" style="height:${v==null?0:v}%"></div><div class="t"><span>${esc(i.n)}</span><b>${v==null?'sem dado':pct(v,0)}</b><small>${o&&o.escolas!=null?`${lado==='pub'?'privadas':'públicas'}: ${pct(o.escolas,0)}`:''}</small></div></div>`; };
    $('below').innerHTML=`<div class="vh"><div><h2>${t2(`A escola típica ${en}`,`A escola típica, ${pn}`)}</h2><p>${t2(`Cada sala da planta se enche com a parte das escolas ${lado==='pub'?'públicas':'privadas'} que têm aquilo. Escolas em funcionamento no Censo Escolar ${ANO('censo')}.`,`Parte das escolas que têm cada item.`)}</p></div>${stamp('censo',ANO('censo'),'anual')}</div>
      <div class="ctrl"><div class="seg" id="lseg" role="tablist" aria-label="Rede"></div></div>
      ${inf?`<div class="edu-plan">${items.map(room).join('')}<div class="edu-room sala"><div class="t"><span>Salas de aula</span><b>${sal&&sal[lado]!=null?SW.num(sal[lado],0):'sem dado'}</b><small>salas na escola do meio (mediana)</small></div></div></div>
        <p class="srcnote" style="padding:10px 0 0">${er?`${int(er[0]+er[1]+er[2])} escolas públicas e ${int(er[3])} privadas ${en}. `:''}Cada parte conta só as escolas que responderam o item.</p>`:sit('nodata','Sem dado',`O Censo Escolar não tem escolas para ${pn}.`)}`;
    SW2.seg($('lseg'),[['pub','Públicas'],['pri','Privadas']],lado,k=>{lado=k;draw(st);});
  }});
};

/* Professores */
TAB.professores=()=>mapTab({measures:['formEF2','formEM','turmaEF1'],cur:'formEF2',facts:['formEF2','formEM','turmaEF1'],below:true,onSel:st=>{
  const id=st.sel, pn=esc(pname(id)), en=emL(id), F=V(id,'formacao'), T=V(id,'turma');
  const ets=[['inf','Educação infantil'],['ef1','Anos iniciais'],['ef2','Anos finais'],['em','Ensino médio']];
  const fp=g=>{ if(!g||g[0]==null) return null; const v=[(g[0]||0)+(g[1]||0),(g[2]||0)+(g[3]||0),g[4]||0]; return C.formacao.map((f,i)=>({...f,p:v[i]})); };
  const tets=[['creche','Creche'],['pre','Pré-escola'],['ef1','Anos iniciais'],['ef2','Anos finais'],['em','Ensino médio']];
  $('below').innerHTML=`<div class="two" style="margin-top:0"><div>
    <div class="vh"><div><h2>${t2(`De cada 100 professores ${en}`,`Formação, ${pn}`)}</h2><p>${t2(`Formação dos professores em relação à disciplina que ensinam, por etapa, em todas as redes.`,`Por etapa, todas as redes.`)}</p></div>${stamp('formacao',ANO('formacao'),'anual')}</div>
    ${keys(C.formacao.map(f=>({...f,p:null})),{noval:true,long:true})}
    <div style="display:grid;gap:12px;margin-top:14px">${ets.map(([k,n])=>{ const p=fp(F&&F.total&&F.total[k]); return `<div class="b100-r"><div><b>${n}</b><span>${p?`${SW.num(p[0].p,0)} na área`:''}</span></div>${p?b100(p,{dim:true,aria:`${n}: formação dos professores`}):'<span class="nd">sem dado</span>'}</div>`; }).join('')}</div>
    <div class="blk"><div class="vh"><div><h2>${t2(`A turma típica ${en}`,`Alunos por turma`)}</h2><p>Média de alunos por turma em cada etapa, em ${ANO('turma')}. Um ponto é um aluno.</p></div>${stamp('turma',ANO('turma'),'anual')}</div>
      <ul class="edu-turma">${tets.map(([k,n])=>{ const v=T&&T.total&&T.total[k]; return `<li><span class="nm">${n}</span><span class="d" aria-hidden="true">${v==null?'':Array.from({length:Math.round(v)},()=>'<i></i>').join('')}</span><span class="v">${v==null?'sem dado':SW.num(v,1)}</span></li>`; }).join('')}</ul></div></div>
    <aside class="what"><h3>O que estes números medem</h3><p>O INEP olha, para cada professor e cada disciplina que ele ensina, se o curso superior dele é daquela área.</p>
      <p class="s">Na área: licenciatura ou bacharelado na mesma área da disciplina (grupos 1 e 2). Outra área: curso superior em outra área (grupos 3 e 4). Sem superior: grupo 5.</p>
      <p class="s">Na educação infantil e nos anos iniciais, a “área” é a pedagogia ou o curso normal superior.</p>${stamp('formacao',ANO('formacao'),'anual')}</aside></div>`;
  bindKeys($('below')); }});

/* Gasto por aluno */
TAB.gasto=()=>mapTab({measures:['gasto'],cur:'gasto',facts:[],side:id=>{
  const sem=D().refs.siconfi?'':`<p class="line" style="color:var(--sub);font-size:14px">Os dados do Tesouro ainda estão sendo baixados.</p>`;
  if(L.key!=='BR') return `<div class="card"><div class="meta">Só a prefeitura</div>${sem}<p class="line" style="color:var(--sub);font-size:14px;margin-top:6px">Por município, o número é o gasto da prefeitura de ${esc(L.units[id].n)} dividido pelos alunos das escolas municipais. As escolas estaduais da cidade são pagas pelo governo de ${esc(L.name)} e ficam de fora.</p>
    <div class="facts"><div class="fact"><span>${esc(L.name)}: governo do estado e prefeituras, por aluno</span><b>${fmt(C.measures.gasto,V('__p','gasto'))}</b></div><div class="fact"><span>Alunos da rede municipal</span><b>${int(V(id,'totalRede')&&V(id,'totalRede')[2])}</b></div></div>
    <a class="lnk" style="margin-top:8px" href="${C.links.contas}">Educação nas Contas públicas, função COFOG 09 ${OUT}</a></div>`;
  const tr=V(id,'totalRede');
  return `<div class="card"><div class="meta">Quem entra na conta, ${esc(L.units[id].n)}</div>${sem}
    <div class="facts"><div class="fact"><span>Alunos da rede estadual</span><b>${int(tr&&tr[1])}</b></div><div class="fact"><span>Alunos das redes municipais</span><b>${int(tr&&tr[2])}</b></div></div>
    <p class="srcnote" style="margin-top:6px">Prefeituras que não entregaram as contas ao Tesouro ficam de fora da conta, com os alunos delas. Escolas federais (pagas pela União) também ficam de fora.</p>
    <a class="lnk" style="margin-top:8px" href="${C.links.contas}">Educação nas Contas públicas, função COFOG 09 ${OUT}</a></div>`; }});

/* Gerações */
TAB.geracoes=()=>mapTab({measures:['analf'],cur:'analf',facts:[],below:true,onSel:st=>{
  const id=st.sel, pn=esc(pname(id)), en=emL(id), G=V(id,'geracoes'), GB=V('__BR','geracoes'), Y=+ANO('ibge')||2022;
  const hi=Math.max(...C.geracoes.map(g=>Math.max(G&&G[g.k]?G[g.k].pct||0:0,GB&&GB[g.k]?GB[g.k].pct||0:0)),1);
  const nasc=g=>g.ate==null?`antes de ${Y-g.de+1}`:`${Y-g.ate}–${Y-g.de}`;
  $('below').innerHTML=`<div class="vh"><div><h2>${t2(`Quem não sabe ler e escrever ${en}, por idade`,`Por idade, ${pn}`)}</h2><p>${t2(`Parte das pessoas de cada idade que não sabem ler e escrever um bilhete simples, no Censo ${Y}, com o ano em que nasceram. Os mais velhos cresceram quando a escola não chegava a todos.`,`% de cada idade, Censo ${Y}.`)}</p></div>${stamp('ibge',String(Y),'censo')}</div>
    <div class="kv" style="margin-top:16px"><b>${int(V(id,'analfN'))}</b><span>pessoas de 15 anos ou mais não sabem ler e escrever</span></div>
    ${id!=='__BR'?`<div class="lgd" style="margin-top:12px"><span><i class="pt"></i>${pn}</span><span><i class="tk"></i>${C.country.name}</span></div>`:''}
    <ul class="edu-ger">${C.geracoes.map(g=>{ const x=G&&G[g.k], b=GB&&GB[g.k];
      return `<li><span class="nm"><b>${g.n} anos</b><small>nasceram ${nasc(g)}</small></span><span class="bar">${x&&x.pct!=null?`<i style="width:${at(x.pct,hi)}%"></i>`:''}${id!=='__BR'&&b&&b.pct!=null?`<em style="left:${at(b.pct,hi)}%"></em>`:''}</span><span class="v">${x?pct(x.pct,1):'sem dado'}</span><span class="v s">${x&&x.pessoas!=null&&x.pct!=null?int(Math.round(x.pessoas*x.pct/100))+' pessoas':''}</span></li>`; }).join('')}</ul>
    ${G?'':sit('nodata','Sem dado',`O Censo não tem esta conta para ${pn}.`)}`; }});

/* ---------- ficha do município ---------- */
const fichaId=()=>(S.u&&L.units[S.u])?S.u:(L.sb&&L.sb.ficha&&L.units[L.sb.ficha]?L.sb.ficha:L.def);
TAB.ficha=()=>{
  const id=fichaId(), u=L.units[id], list=cmpOf(id), M=C.measures, sn=(l,what)=>({l,what,sit:'soon'});
  const FICHA=[
   {k:'escola',g:'Na escola',rows:[{k:'mat',l:'Matrículas',what:'Alunos da creche ao ensino médio, EJA e educação profissional, nas escolas da cidade.',ph:'0',unit:'alunos',src:'censo',f:'anual',nocmp:true},
     {m:'publica'},{m:'munEF1'},{m:'munEF2'},{k:'integral',l:'Tempo integral',what:'Parte dos alunos com 7 horas ou mais de aula por dia.',ph:'0,0%',unit:'das matrículas',src:'censo',f:'anual'}]},
   {k:'caminho',g:'O caminho',rows:[{m:'caminho'},{k:'aprovEM',l:'Aprovação no ensino médio',what:'Parte dos alunos do médio aprovados no ano.',ph:'0,0%',unit:'dos alunos',src:'rend',f:'anual',few:true}]},
   {k:'aprend',g:'Aprendizagem',rows:[{m:'idebAI'},{m:'idebAF'},{m:'idebEM'},sn('Crianças alfabetizadas no 2º ano','Indicador Criança Alfabetizada (INEP).'),sn('Nota média no ENEM','Microdados do ENEM (INEP).')]},
   {k:'estrut',g:'Estrutura',rows:[{m:'net'},{m:'bib'},{m:'lab'},{m:'quadra'},{m:'esgoto'},{m:'acess'},{m:'formEF2'},{m:'formEM'},{m:'turmaEF1'},{m:'gasto'}]},
   {k:'depois',g:'Depois da escola',rows:[{m:'analf'},sn('Matrículas no ensino superior','Censo da Educação Superior (INEP).')]}];
  const row=r=>{ const m=r.m?{...M[r.m],l:M[r.m].long}:{...r,ref:r.ref||D().refs[r.src]}, fl=(r.m?M[r.m].few:r.few)&&V(id,'pequeno')?'few':'';
    const lab=`<div class="l"><b>${m.l}</b>${r.m?'':`<p>${m.what}</p>`}${m.src?stamp(m.src,m.ref,m.f,{est:m.est}):''}</div>`, ml=t=>`<span class="ml" style="font-size:12px;color:var(--faint)">${t}</span>`;
    if(r.sit==='soon') return `<div class="fr">${lab}<div class="m"><span class="nd"><i style="background:var(--track)"></i>em breve</span></div><div class="e">${ml(L.name)}<span class="nd">em breve</span></div><div class="p">${ml(C.country.name)}<span class="nd">em breve</span></div><span></span></div>`;
    const key=r.m||r.k, get=p=>V(p.k,key), mine=get({k:id});
    const bg=fl==='few'?`<span class="nd"><i class="dots"></i>poucos alunos</span>`:mine==null?`<span class="nd"><i class="sw-h"></i>sem dado</span>`:`<b>${fmt(m,mine)}</b><small>${m.unit}</small>`;
    return `<div class="fr">${lab}<div class="m">${ml(esc(u.n))}${bg}</div><div class="e">${ml(L.name)}${r.nocmp?big(get({k:'__p'})):fmt(m,get({k:'__p'}))}</div><div class="p">${ml(C.country.name)}${r.nocmp?big(get({k:'__BR'})):fmt(m,get({k:'__BR'}))}</div>${r.nocmp||fl==='few'?'<span></span>':trk(list,get)}</div>`; };
  $('lvl').innerHTML=''; $('tabs').innerHTML='';
  $('body').innerHTML=`<div class="fh-top"><div><div class="fh-meta"><span>${L.regionLabel} de ${esc(u.r)}</span><span>${esc(L.name)}</span><span><b style="color:var(--ink);font-weight:600">${int(V(id,'pop'))}</b> habitantes</span><span><b style="color:var(--ink);font-weight:600">${int(V(id,'escolas'))}</b> escolas</span></div>
      <p style="font-size:17px;line-height:1.55;max-width:62ch;margin:20px 0 0;text-wrap:pretty">${t2(`Os números de educação de ${esc(u.n)} ao lado dos números de ${esc(L.name)} e do ${C.country.name}.`,`Educação de ${esc(u.n)} comparada com ${esc(L.name)} e o ${C.country.name}.`)}</p>
      ${cmpLegend(list)}<div class="lgd" style="margin-top:6px"><span><i class="bd" style="background:radial-gradient(circle at 2px 2px,var(--sub) 0.9px,transparent 1.2px) 0 0/5px 5px"></i>Poucos alunos para comparar</span></div>
      <nav class="fh-jump" aria-label="Seções da ficha">${FICHA.map(s=>`<a href="#f-${s.k}">${s.g}</a>`).join('')}</nav></div>
    <div class="loc"><div id="loc"></div><a class="lnk" style="margin-top:8px;font-size:14px" href="${href('geral',{u:id})}">Ver no mapa de ${esc(L.name)} ${ARW}</a></div></div>
    ${FICHA.map(s=>`<section class="fh-sec" id="f-${s.k}" aria-labelledby="h-${s.k}"><h2 id="h-${s.k}">${s.g}</h2><div class="fr-h"><span>Indicador</span><span>${esc(u.n).slice(0,16)}</span><span>${esc(L.name)}</span><span>${C.country.name}</span><span></span></div>${s.rows.map(row).join('')}</section>`).join('')}
    ${note(`Em municípios com menos de ${SW.num(C.small.few/1000,0)} mil habitantes, o caminho e a aprovação aparecem como “poucos alunos”: com poucas crianças em cada série, mudam muito de um ano para outro. Quando o INEP não divulga um número (poucos alunos avaliados no IDEB, por exemplo), aparece “sem dado”. Linhas “em breve” ainda não têm dado no StatWorld.`)}`;
  if(L.key!=='BR'){ const mm=new MunMap($('loc'),{static:true,nolabel:true,aria:`Localização de ${u.n} em ${L.name}`}); mm.update(()=>({k:1})); mm.mark(id,null); }
  else $('loc').parentNode.hidden=true;
};
})();
