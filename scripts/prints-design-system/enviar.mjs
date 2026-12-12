// Prepara e aplica o envio dos prints ao Design System StatWorld (claude.ai), sem a IA precisar ler imagens nem os
// arquivos do Design System: tudo passa por caminhos de arquivo. Ver LEIA-ME.md ("Robô dos prints").
//
//   node scripts/prints-design-system/enviar.mjs baixar
//     → baixa os prints da última rodada do robô do GitHub (.github/workflows/prints-design-system.yml) para
//       design/telas-atuais e já roda o "preparar" (precisa do programa gh, já ligado à conta do GitHub).
//
//   node scripts/prints-design-system/enviar.mjs preparar
//     → compara design/telas-atuais/*.jpg com o que já foi enviado (blobs.json) e grava envio.json
//       com os prints novos ou mudados, em lotes de até 25 (o limite de upload_asset).
//
//   node scripts/prints-design-system/enviar.mjs aplicar <resultado.json> <pasta com design-system.json e Telas.md>
//     → <resultado.json> = [{ "name": "x-pc-1.jpg", "opaque_id": "…" }, …] (o que upload_asset devolveu);
//       atualiza blobs.json e reescreve design-system.json (grupo Telas) e Telas.md nessa pasta, prontos para publish_files.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { execFileSync } from 'node:child_process';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const TELAS = path.join(RAIZ, 'design/telas-atuais');
const BLOBS = path.join(TELAS, 'blobs.json');
const LISTA = path.join(TELAS, 'lista.json');
const ENVIO = path.join(TELAS, 'envio.json');
const ler = (f, padrao) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : padrao);
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

let [modo, ...args] = process.argv.slice(2);
if (modo === 'baixar') {
  const gh = (...a) => execFileSync('gh', a, { cwd: RAIZ, encoding: 'utf8' }).trim();
  const run = JSON.parse(gh('run', 'list', '-w', 'prints-design-system.yml', '-s', 'success', '-L', '1', '--json', 'databaseId,createdAt,headSha'))[0];
  if (!run) { console.error('O robô do GitHub ainda não terminou nenhuma rodada.'); process.exit(1); }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'statworld-telas-'));
  gh('run', 'download', String(run.databaseId), '-n', 'telas', '-D', tmp);
  fs.mkdirSync(TELAS, { recursive: true });
  for (const f of fs.readdirSync(tmp)) fs.copyFileSync(path.join(tmp, f), path.join(TELAS, f));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`Prints da rodada de ${run.createdAt.slice(0, 16).replace('T', ' ')} (UTC) baixados.`);
  modo = 'preparar';
}
const lista = ler(LISTA, null);
if (!lista) { console.error('Falta design/telas-atuais/lista.json: rode antes tirar-prints.mjs.'); process.exit(1); }
const blobs = ler(BLOBS, {});
const arquivos = lista.paginas.flatMap((p) => p.arquivos);

if (modo === 'preparar') {
  const mudou = arquivos.filter((n) => {
    const f = path.join(TELAS, n);
    if (!fs.existsSync(f)) return false;
    const b = blobs[n];
    if (!b) return true;
    return b.sha ? b.sha !== sha(f) : b.size !== fs.statSync(f).size; // envios antigos só guardavam o tamanho
  });
  const lotes = [];
  for (let i = 0; i < mudou.length; i += 25) lotes.push(mudou.slice(i, i + 25).map((n) => ({ name: n, path: path.join(TELAS, n).replace(/\\/g, '/') })));
  fs.writeFileSync(ENVIO, JSON.stringify({ total: mudou.length, lotes }, null, 2));
  console.log(`${mudou.length} prints para enviar em ${lotes.length} lote(s). Lista: design/telas-atuais/envio.json`);
} else if (modo === 'aplicar') {
  const [arqRes, pasta] = args;
  if (!arqRes || !pasta) { console.error('Uso: enviar.mjs aplicar <resultado.json> <pasta>'); process.exit(1); }
  const res = JSON.parse(fs.readFileSync(arqRes, 'utf8'));
  for (const r of res) {
    const f = path.join(TELAS, r.name);
    if (!r.opaque_id || !fs.existsSync(f)) { console.error(`Ignorado (sem id ou sem arquivo): ${r.name}`); continue; }
    blobs[r.name] = { blob: r.opaque_id, size: fs.statSync(f).size, sha: sha(f) };
  }
  fs.writeFileSync(BLOBS, JSON.stringify(blobs, null, 2));

  // design-system.json: grupo de assets "Telas" = todos os prints da lista que já têm id.
  const fDs = path.join(pasta, 'design-system.json');
  const ds = JSON.parse(fs.readFileSync(fDs, 'utf8'));
  const enviados = arquivos.filter((n) => blobs[n]).sort();
  const files = {};
  for (const n of enviados) files[n] = { name: n, blob: blobs[n].blob, size: blobs[n].size, type: 'image/jpeg' };
  ds.assetGroups.Telas = { ...(ds.assetGroups.Telas ?? { name: 'Telas', tile: 'l' }), order: enviados, files };
  ds.lastChange = { by: 'Claude', at: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), via: 'Claude Code · robô dos prints (scripts/prints-design-system/enviar.mjs)', note: `Prints das telas atualizados: ${res.length} imagem(ns).` };
  fs.writeFileSync(fDs, JSON.stringify(ds, null, 2));

  // Telas.md: mantém a introdução (até o primeiro "## ") com a data nova e refaz a lista de páginas.
  const fMd = path.join(pasta, 'Telas.md');
  const md = fs.readFileSync(fMd, 'utf8');
  const [a, m, d] = lista.tiradoEm.split('-');
  const intro = md.slice(0, md.indexOf('\n## ') + 1).replace(/tirados em \d{2}\/\d{2}\/\d{4}/, `tirados em ${d}/${m}/${a}`);
  const rotulo = (n, id) => {
    const s = n.slice(id.length + 1).replace('.jpg', '');
    if (s.endsWith('-escuro')) return `${s.startsWith('pc') ? 'Computador' : 'Celular'}, tema escuro`;
    const [onde, k] = s.split('-');
    return `${onde === 'pc' ? 'Computador' : 'Celular'}, ${k}ª tela`;
  };
  const secoes = lista.paginas.filter((p) => p.arquivos.some((n) => blobs[n])).map((p) =>
    [`## ${p.nome}`, '', `Endereço: \`${p.caminho}\``, '',
      ...p.arquivos.filter((n) => blobs[n]).map((n) => `- ${rotulo(n, p.id)}: \`${n}\` — ![${p.nome} · ${rotulo(n, p.id)}](/_blob/${blobs[n].blob})`), ''].join('\n'));
  fs.writeFileSync(fMd, intro + '\n' + secoes.join('\n'));
  console.log(`Pronto: blobs.json, ${fDs} e ${fMd} atualizados (${enviados.length} prints no grupo Telas).`);
} else {
  console.error('Uso: enviar.mjs preparar | aplicar <resultado.json> <pasta>');
  process.exit(1);
}
