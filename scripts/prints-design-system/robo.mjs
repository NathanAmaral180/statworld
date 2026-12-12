// Robô dos prints: um comando só, sem gastar a conversa com o Claude.
//   node scripts/prints-design-system/robo.mjs                 → todas as páginas de paginas.json
//   node scripts/prints-design-system/robo.mjs politica,saude  → só essas (ids de paginas.json)
// 1) tira os prints do site no ar (tirar-prints.mjs), sem mostrar o passo a passo;
// 2) compara com o que já está no Design System e separa só os prints novos ou mudados (envio.json);
// 3) diz a frase curta para colar no Claude, que só envia os arquivos (não abre as imagens).
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, '../..');
const ids = process.argv[2];

console.log(`Tirando os prints${ids ? ` de: ${ids}` : ' de todas as páginas'} (leva alguns minutos)…`);
const tirar = spawnSync(process.execPath, [path.join(AQUI, 'tirar-prints.mjs')], {
  cwd: RAIZ, encoding: 'utf8', env: { ...process.env, ...(ids ? { SO: ids } : {}) },
});
const saida = `${tirar.stdout ?? ''}\n${tirar.stderr ?? ''}`;
const erros = saida.split('\n').filter((l) => /erro|error|falhou|não/i.test(l));
if (tirar.status !== 0) {
  console.log('O robô parou ao tirar os prints:');
  console.log(erros.slice(-5).join('\n') || saida.trim().split('\n').slice(-5).join('\n'));
  process.exit(1);
}
const feitos = saida.match(/(\d+) prints em design\/telas-atuais/)?.[1] ?? '?';
console.log(`${feitos} prints tirados.${erros.length ? ` Avisos: ${erros.length} (ver abaixo)` : ''}`);
erros.slice(0, 5).forEach((l) => console.log('  ' + l.trim()));

const prep = spawnSync(process.execPath, [path.join(AQUI, 'enviar.mjs'), 'preparar'], { cwd: RAIZ, encoding: 'utf8' });
if (prep.status !== 0) { console.log(prep.stderr.trim()); process.exit(1); }
const envio = JSON.parse(fs.readFileSync(path.join(RAIZ, 'design/telas-atuais/envio.json'), 'utf8'));
if (!envio.total) { console.log('\nNada mudou: o Design System já tem esses prints. Pronto.'); process.exit(0); }
console.log(`\n${envio.total} prints novos ou mudados, prontos para o Design System.`);
console.log('Cole no Claude esta frase:');
console.log('  "Prints prontos: envia ao Design System (envio.json)"');
