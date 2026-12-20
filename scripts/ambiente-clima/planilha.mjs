// Lê a primeira aba de uma planilha .xlsx (nova) ou .xls (antiga, BIFF8), sem programa extra. Devolve as linhas como listas de textos e números.
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

export function arquivosDoZip(b) {
  let f = b.length - 22; while (b.readUInt32LE(f) !== 0x06054b50) f--;
  const r = new Map(); let p = b.readUInt32LE(f + 16);
  for (let n = b.readUInt16LE(f + 10); n > 0; n--) {
    const met = b.readUInt16LE(p + 10), tam = b.readUInt32LE(p + 20), ln = b.readUInt16LE(p + 28), o = b.readUInt32LE(p + 42);
    r.set(b.toString('latin1', p + 46, p + 46 + ln), () => { const i = o + 30 + b.readUInt16LE(o + 26) + b.readUInt16LE(o + 28), d = b.subarray(i, i + tam); return met ? inflateRawSync(d) : d; });
    p += 46 + ln + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  return r;
}
const limpo = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&quot;/g, '"').trim();
function xlsx(b) {
  const z = arquivosDoZip(b), textos = [...z.get('xl/sharedStrings.xml')().toString('utf8').matchAll(/<si>(.*?)<\/si>/gs)].map((m) => limpo(m[1]));
  return [...z.get('xl/worksheets/sheet1.xml')().toString('utf8').matchAll(/<row [^>]*>(.*?)<\/row>/gs)].map((m) => {
    const r = [];
    for (const c of m[1].matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) { const v = c[3] && /<v>([^<]*)<\/v>/.exec(c[3]); if (!v) continue; let k = 0; for (const l of c[1]) k = k * 26 + l.charCodeAt(0) - 64; r[k - 1] = /t="s"/.test(c[2]) ? textos[+v[1]] : Number(v[1]); }
    return r;
  });
}
function xls(b) {
  // 1) O .xls é um "disco" com setores: junta os pedaços do fluxo Workbook.
  const ss = 1 << b.readUInt16LE(30), setor = (n) => b.subarray((n + 1) * ss, (n + 2) * ss), fatSet = [];
  for (let i = 0; i < 109; i++) { const s = b.readInt32LE(76 + i * 4); if (s >= 0) fatSet.push(s); }
  const fat = fatSet.flatMap((s) => { const d = setor(s); return Array.from({ length: ss / 4 }, (_, i) => d.readInt32LE(i * 4)); });
  const cadeia = (s) => { const r = []; while (s >= 0) { r.push(setor(s)); s = fat[s]; } return Buffer.concat(r); };
  const dir = cadeia(b.readInt32LE(48)); let w = null;
  for (let p = 0; p < dir.length; p += 128) { const n = dir.toString('utf16le', p, p + Math.max(0, dir.readUInt16LE(p + 64) - 2)); if (n === 'Workbook' || n === 'Book') w = cadeia(dir.readInt32LE(p + 116)).subarray(0, dir.readUInt32LE(p + 120)); }
  if (!w) throw new Error('Planilha .xls sem dados');
  // 2) Registros: textos comuns (SST, que pode continuar em outros registros) e as células da primeira aba.
  const regs = []; for (let p = 0; p + 4 <= w.length;) { const t = w.readUInt16LE(p), n = w.readUInt16LE(p + 2); regs.push({ t, d: w.subarray(p + 4, p + 4 + n) }); p += 4 + n; }
  const textos = [], i0 = regs.findIndex((r) => r.t === 0xfc);
  if (i0 >= 0) {
    const partes = [regs[i0].d]; for (let i = i0 + 1; regs[i].t === 0x3c; i++) partes.push(regs[i].d);
    let k = 0, p = 8; const total = partes[0].readUInt32LE(4), pula = () => { while (k < partes.length && p >= partes[k].length) { p -= partes[k].length; k++; } };
    const lerN = (n) => { const r = []; while (n > 0) { pula(); const x = partes[k].subarray(p, p + n); r.push(x); p += x.length; n -= x.length; } return Buffer.concat(r); };
    while (textos.length < total) {
      const n = lerN(2).readUInt16LE(0); let op = lerN(1)[0]; const rich = op & 8 ? lerN(2).readUInt16LE(0) : 0, ext = op & 4 ? lerN(4).readUInt32LE(0) : 0; let s = '', falta = n;
      while (falta > 0) { if (p >= partes[k].length) { pula(); op = lerN(1)[0]; } const larg = op & 1 ? 2 : 1, q = Math.min(falta, Math.floor((partes[k].length - p) / larg)); s += partes[k].toString(larg === 2 ? 'utf16le' : 'latin1', p, p + q * larg); p += q * larg; falta -= q; }
      if (rich) lerN(rich * 4); if (ext) lerN(ext); textos.push(s.trim());
    }
  }
  const rk = (v) => { let x; if (v & 2) x = v >> 2; else { const t = Buffer.alloc(8); t.writeInt32LE(v & ~3, 4); x = t.readDoubleLE(0); } return v & 1 ? x / 100 : x; };
  const L = [], por = (l, c, v) => { (L[l] ??= [])[c] = v; }; let bof = 0, aba = 0;
  for (const { t, d } of regs) {
    if (t === 0x809) { bof++; if (bof > 1) aba = bof - 1; } if (aba !== 1) continue;
    if (t === 0xfd) por(d.readUInt16LE(0), d.readUInt16LE(2), textos[d.readUInt32LE(6)]);
    else if (t === 0x203) por(d.readUInt16LE(0), d.readUInt16LE(2), d.readDoubleLE(6));
    else if (t === 0x27e) por(d.readUInt16LE(0), d.readUInt16LE(2), rk(d.readInt32LE(6)));
    else if (t === 0xbd) { const l = d.readUInt16LE(0), c = d.readUInt16LE(2); for (let i = 0; 4 + i * 6 + 6 <= d.length - 2; i++) por(l, c + i, rk(d.readInt32LE(4 + i * 6 + 2))); }
    else if (t === 0x6) { if (d.readUInt16LE(12) !== 0xffff) por(d.readUInt16LE(0), d.readUInt16LE(2), d.readDoubleLE(6)); }
    else if (t === 0x204) { const n = d.readUInt16LE(6); por(d.readUInt16LE(0), d.readUInt16LE(2), (d[8] & 1 ? d.toString('utf16le', 9, 9 + n * 2) : d.toString('latin1', 9, 9 + n)).trim()); }
  }
  return Array.from(L, (l) => l ?? []);
}
export function planilha(arquivo) { const b = readFileSync(arquivo); return (b.readUInt32BE(0) === 0xd0cf11e0 ? xls(b) : xlsx(b)).filter((l) => l.some((x) => x !== undefined && x !== '')); }
