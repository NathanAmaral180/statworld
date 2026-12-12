// Peças comuns dos scripts de eleições (TSE, dados abertos).
import { mkdir, stat } from 'node:fs/promises';
import { existsSync, chmodSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const sete = createRequire(import.meta.url)('7zip-bin');
if (process.platform !== 'win32') chmodSync(sete.path7za, 0o755);
export const PASTA = join(tmpdir(), 'statworld-eleicoes');
await mkdir(PASTA, { recursive: true });
export const BASE = 'https://cdn.tse.jus.br/estatistica/sead/odsele';
export const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

// Baixa <pasta>_<ano>.zip do TSE (fica guardado na pasta temporária; NOVO=1 baixa de novo).
// pastaTse: a pasta no site do TSE, quando é diferente do nome do arquivo (ex.: prestacao_contas).
export async function baixar(pasta, ano, pastaTse = pasta) {
  const nome = `${pasta}_${ano}.zip`, zip = join(PASTA, nome);
  if (!process.env.NOVO && existsSync(zip) && (await stat(zip)).size > 1e5) return zip;
  console.log(`Baixando ${BASE}/${pastaTse}/${nome} ...`);
  execFileSync('curl', ['-sf', '--retry', '3', '-m', '3600', '-o', zip, `${BASE}/${pastaTse}/${nome}`]);
  return zip;
}

// Lê um CSV de dentro do .zip sem descompactar no disco (";", aspas, latin1). Cada linha vira g('COLUNA').
export async function* linhas(zip, arquivo) {
  const p = spawn(sete.path7za, ['x', '-so', zip, arquivo], { stdio: ['ignore', 'pipe', 'ignore'] });
  p.stdout.setEncoding('latin1');
  const rl = createInterface({ input: p.stdout, crlfDelay: Infinity });
  let cab = null;
  for await (const l of rl) {
    if (!l) continue;
    const c = l.split(';').map((s) => (s.startsWith('"') ? s.slice(1, -1) : s));
    if (!cab) { cab = Object.fromEntries(c.map((n, i) => [n, i])); continue; }
    yield (k) => c[cab[k]];
  }
}
export const num = (x) => { const v = Number(x); return Number.isFinite(v) ? v : 0; };
export const vazio = (x) => (x == null || x === '' || x.startsWith('#') ? null : x);

// Idade numa data (AAAA-MM-DD) a partir de "dd/mm/aaaa".
export function idadeEm(nasc, data) {
  const m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(nasc ?? ''); if (!m) return null;
  const e = new Date(data);
  let a = e.getFullYear() - Number(m[3]);
  if (e.getMonth() + 1 < Number(m[2]) || (e.getMonth() + 1 === Number(m[2]) && e.getDate() < Number(m[1]))) a--;
  return a;
}
// "dd/mm/aaaa" -> "aaaa-mm-dd"
export const dataIso = (s) => { const m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(s ?? ''); return m ? `${m[3]}-${m[2]}-${m[1]}` : null; };

// Códigos de município: o TSE usa os seus (5 dígitos). Ligamos aos do IBGE pelo nome dentro do estado.
export const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
// Nomes que o TSE escreve diferente do IBGE (achados ao rodar; acrescente aqui se aparecer "sem código do IBGE").
export const APELIDOS = {
  'SP|MOJI MIRIM': 'MOGI MIRIM', 'SP|EMBU': 'EMBU DAS ARTES', 'SP|SAO LUIS DO PARAITINGA': 'SAO LUIZ DO PARAITINGA', 'SP|FLORINIA': 'FLORINEA',
  'BA|CAMACA': 'CAMACAN', 'MG|BARAO DE MONTE ALTO': 'BARAO DO MONTE ALTO',
  'MG|SAO THOME DAS LETRAS': 'SAO TOME DAS LETRAS', 'MG|DONA EUSEBIA': 'DONA EUZEBIA', 'MT|SANTO ANTONIO DO LEVERGER': 'SANTO ANTONIO DE LEVERGER',
  'PA|SANTA ISABEL DO PARA': 'SANTA IZABEL DO PARA', 'PA|ELDORADO DOS CARAJAS': 'ELDORADO DO CARAJAS', 'RN|BOA SAUDE': 'JANUARIO CICCO',
  'RO|ESPIGAO DO OESTE': 'ESPIGAO D OESTE', 'RO|ALVORADA DO OESTE': 'ALVORADA D OESTE', 'RR|SAO LUIZ': 'SAO LUIZ DO ANAUA',
  'SE|AMPARO DE SAO FRANCISCO': 'AMPARO DO SAO FRANCISCO', 'PR|MUNHOZ DE MELLO': 'MUNHOZ DE MELO', 'MA|GOVERNADOR EDISON LOBAO': 'RIBEIRAOZINHO DO MARANHAO', // renomeado (IBGE 2104552)
};
export async function ligadorIbge() {
  const ibge = {}, nomes = {};
  const r = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios');
  if (!r.ok) throw new Error('O IBGE não respondeu (lista de municípios).');
  for (const m of await r.json()) {
    const uf = m.microrregiao?.mesorregiao?.UF?.sigla ?? m['regiao-imediata']?.['regiao-intermediaria']?.UF?.sigla;
    ibge[`${uf}|${norm(m.nome)}`] = String(m.id); nomes[String(m.id)] = { nome: m.nome, uf };
  }
  const tseIbge = {}, semCodigo = new Set();
  const cod = (uf, codTse, nome) => {
    if (tseIbge[codTse] !== undefined) return tseIbge[codTse];
    const n = norm(nome), id = ibge[`${uf}|${APELIDOS[`${uf}|${n}`] ?? n}`] ?? null;
    if (!id && uf !== 'ZZ') semCodigo.add(`${uf} ${nome} (TSE ${codTse})`);
    return (tseIbge[codTse] = id);
  };
  return { cod, tseIbge, semCodigo, nomes };
}
