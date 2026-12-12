// Tira prints das páginas do site no ar (computador e celular) para o Design System StatWorld.
// Usa o Microsoft Edge do próprio computador, sem janela (modo "headless"), controlado pelo protocolo do navegador.
// Saída: design/telas-atuais/<id>-pc-1.jpg, <id>-pc-2.jpg, <id>-cel-1.jpg, <id>-cel-2.jpg (+ <id>-pc-1-escuro.jpg).
// Uso: node scripts/prints-design-system/tirar-prints.mjs            (todas as páginas)
//      SO=saude,educacao node scripts/prints-design-system/tirar-prints.mjs   (só as que mudaram)
// Ver LEIA-ME.md nesta pasta.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const AQUI = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const RAIZ = path.resolve(AQUI, '../..');
const SAIDA = path.join(RAIZ, 'design', 'telas-atuais');
const cfg = JSON.parse(fs.readFileSync(path.join(AQUI, 'paginas.json'), 'utf8'));
const SITE = process.env.SITE || cfg.site;
const so = process.env.SO ? process.env.SO.split(',').map((s) => s.trim()) : null;
const paginas = cfg.paginas.filter((p) => !so || so.includes(p.id));

const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find((f) => fs.existsSync(f));
if (!EDGE) { console.error('Não achei o Microsoft Edge neste computador.'); process.exit(1); }

const TELAS = {
  pc: { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false, partes: 2 },
  cel: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, partes: 2 },
};
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

fs.mkdirSync(SAIDA, { recursive: true });
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'statworld-prints-'));
const PORTA = 9333 + Math.floor(Math.random() * 500);
const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORTA}`, `--user-data-dir=${perfil}`, '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });

let alvo;
for (let i = 0; i < 50 && !alvo; i++) {
  await espera(200);
  try { alvo = (await (await fetch(`http://127.0.0.1:${PORTA}/json/list`)).json()).find((t) => t.type === 'page'); } catch {}
}
if (!alvo) { console.error('O Edge não respondeu.'); edge.kill(); process.exit(1); }

const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise((r, e) => { ws.onopen = r; ws.onerror = e; });
let n = 0; const pendentes = new Map(); const ouvintes = [];
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pendentes.has(d.id)) { const { r, e } = pendentes.get(d.id); pendentes.delete(d.id); d.error ? e(new Error(d.error.message)) : r(d.result); }
  else if (d.method) ouvintes.forEach((f) => f(d));
};
const cdp = (method, params = {}) => new Promise((r, e) => { const id = ++n; pendentes.set(id, { r, e }); ws.send(JSON.stringify({ id, method, params })); });
const avaliar = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
const carregar = (url) => new Promise(async (r) => {
  const f = (d) => { if (d.method === 'Page.loadEventFired') { ouvintes.splice(ouvintes.indexOf(f), 1); r(); } };
  ouvintes.push(f); await cdp('Page.navigate', { url });
  setTimeout(() => { const i = ouvintes.indexOf(f); if (i >= 0) { ouvintes.splice(i, 1); r(); } }, 30000);
});

await cdp('Page.enable');
await cdp('Network.enable');
// Não conta como visita no contador do site.
await cdp('Network.setBlockedURLs', { urls: ['*/api/*'] });

// Escolha de cookies e tema guardadas antes, para o aviso não cobrir o print.
async function prepararTema(tema) {
  await carregar(SITE + '/privacidade');
  await avaliar(`localStorage.setItem('consentimento', JSON.stringify({anuncios:false,data:'2026-01-01'})); localStorage.setItem('tema', '${tema}'); 1`);
}

async function fotografar(p, tela, sufixo = '') {
  const t = TELAS[tela];
  await cdp('Emulation.setDeviceMetricsOverride', { width: t.width, height: t.height, deviceScaleFactor: t.deviceScaleFactor, mobile: t.mobile });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: t.mobile });
  await carregar(SITE + p.caminho);
  await espera(3000); // telas montadas no navegador (Saúde, Educação, Demografia)
  await avaliar('document.fonts ? document.fonts.ready.then(() => 1) : 1');
  const altura = await avaliar('Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)');
  const feitos = [];
  for (let i = 0; i < t.partes; i++) {
    const y = i * t.height;
    if (y >= altura - 40) break;
    const { data } = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 72, captureBeyondViewport: true, clip: { x: 0, y, width: t.width, height: Math.min(t.height, altura - y), scale: 1 } });
    const nome = `${p.id}-${tela}-${i + 1}${sufixo}.jpg`;
    fs.writeFileSync(path.join(SAIDA, nome), Buffer.from(data, 'base64'));
    feitos.push(nome);
  }
  return feitos;
}

const feitos = [];
await prepararTema('light');
for (const p of paginas) {
  for (const tela of ['pc', 'cel']) {
    try { const f = await fotografar(p, tela); feitos.push(...f); console.log('ok', p.id, tela, f.length); }
    catch (e) { console.error('ERRO', p.id, tela, e.message); }
  }
}
const escuras = paginas.filter((p) => (cfg.escuro ?? []).includes(p.id));
if (escuras.length) {
  await prepararTema('dark');
  for (const p of escuras) {
    try {
      const t = TELAS.pc; TELAS.pc = { ...t, partes: 1 };
      feitos.push(...(await fotografar(p, 'pc', '-escuro'))); TELAS.pc = t;
      console.log('ok', p.id, 'escuro');
    } catch (e) { console.error('ERRO', p.id, 'escuro', e.message); }
  }
}
fs.writeFileSync(path.join(SAIDA, 'lista.json'), JSON.stringify({ tiradoEm: new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }), site: SITE, paginas: cfg.paginas.map((p) => ({ ...p, arquivos: fs.readdirSync(SAIDA).filter((f) => f.startsWith(p.id) && /^-(pc|cel)-\d(-escuro)?\.jpg$/.test(f.slice(p.id.length))).sort() })) }, null, 2));
console.log(`\n${feitos.length} prints em design/telas-atuais/`);
ws.close(); edge.kill();
try { fs.rmSync(perfil, { recursive: true, force: true }); } catch {}
