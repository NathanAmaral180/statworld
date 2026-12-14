// Crimes registrados pelas polícias de cada estado, mês a mês (Sinesp VDE, Ministério da Justiça e Segurança Pública).
// Baixa as planilhas anuais "bancovde-AAAA.xlsx" (2015 até o ano atual), lê aos pedaços (cada uma tem ~330 MB por dentro)
// e soma, para cada estado, crime e mês, as vítimas ou as ocorrências registradas pela polícia do estado ("Estadual").
// Mês sem informação do estado = null (nunca zero): é o caso de Minas Gerais e Rio de Janeiro em 2025.
// Saída: dados/seguranca/brasil-ocorrencias.json. Como rodar: node scripts/seguranca-crimes/sinesp.mjs (LEIA-ME ao lado).
import { createReadStream, existsSync, mkdirSync, statSync, chmodSync, rmSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PAGINA = 'https://www.gov.br/mj/pt-br/assuntos/sua-seguranca/seguranca-publica/estatistica/dados-nacionais-1/base-de-dados-e-notas-metodologicas-dos-gestores-estaduais-sinesp-vde-2022-e-2023';
const ARQ = (a) => `https://www.gov.br/mj/pt-br/assuntos/sua-seguranca/seguranca-publica/estatistica/download/dnsp-base-de-dados/bancovde-${a}.xlsx/@@download/file`;
const PRIMEIRO = 2015;
const PASTA = join(tmpdir(), 'statworld-sinesp');
const sete = createRequire(import.meta.url)('7zip-bin');
if (process.platform !== 'win32') chmodSync(sete.path7za, 0o755);
mkdirSync(PASTA, { recursive: true });

// Crimes que entram no site. "vitimas" = conta pessoas (coluna total_vitima); "ocorrencias" = conta registros (coluna total).
// "nivel": "municipio" quando o Sinesp publica também por cidade (aqui só usamos a soma do estado).
const EVENTOS = {
  homicidio: { nome: 'Homicídio doloso', sinesp: 'Homicídio doloso', medida: 'vitimas' },
  feminicidio: { nome: 'Feminicídio', sinesp: 'Feminicídio', medida: 'vitimas' },
  latrocinio: { nome: 'Latrocínio (roubo seguido de morte)', sinesp: 'Roubo seguido de morte (latrocínio)', medida: 'vitimas' },
  lesaoMorte: { nome: 'Lesão corporal seguida de morte', sinesp: 'Lesão corporal seguida de morte', medida: 'vitimas' },
  tentativaHomicidio: { nome: 'Tentativa de homicídio', sinesp: 'Tentativa de homicídio', medida: 'vitimas' },
  tentativaFeminicidio: { nome: 'Tentativa de feminicídio', sinesp: 'Tentativa de feminicídio', medida: 'vitimas' },
  estupro: { nome: 'Estupro', sinesp: 'Estupro', medida: 'vitimas' },
  estuproVulneravel: { nome: 'Estupro de vulnerável', sinesp: 'Estupro de vulnerável', medida: 'vitimas' },
  mortePorPolicia: { nome: 'Morte por intervenção de agente do Estado', sinesp: 'Morte por intervenção de Agente do Estado', medida: 'vitimas' },
  rouboVeiculo: { nome: 'Roubo de veículo', sinesp: 'Roubo de veículo', medida: 'ocorrencias' },
  furtoVeiculo: { nome: 'Furto de veículo', sinesp: 'Furto de veículo', medida: 'ocorrencias' },
  rouboCarga: { nome: 'Roubo de carga', sinesp: 'Roubo de carga', medida: 'ocorrencias' },
  rouboBanco: { nome: 'Roubo a instituição financeira', sinesp: 'Roubo a instituição financeira', medida: 'ocorrencias' },
  trafico: { nome: 'Tráfico de drogas', sinesp: 'Tráfico de drogas', medida: 'ocorrencias' },
  armasApreendidas: { nome: 'Armas de fogo apreendidas', sinesp: 'Arma de Fogo Apreendida', medida: 'ocorrencias' },
  mandados: { nome: 'Mandados de prisão cumpridos', sinesp: 'Mandado de prisão cumprido', medida: 'ocorrencias' },
  desaparecidos: { nome: 'Pessoas desaparecidas', sinesp: 'Pessoa Desaparecida', medida: 'vitimas' },
};
const porNome = new Map(Object.entries(EVENTOS).map(([id, e]) => [e.sinesp, id]));
const UFS = ['AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'];

// Data de atualização que a página do Ministério mostra ("Atualizado em dd/mm/aaaa").
const html = execFileSync('curl', ['-sL', '-m', '120', '-A', 'Mozilla/5.0', PAGINA], { encoding: 'utf8', maxBuffer: 1 << 26 });
const mAt = html.match(/Atualizado em (\d{2})\/(\d{2})\/(\d{4})/);
const atualizadoEm = mAt ? `${mAt[3]}-${mAt[2]}-${mAt[1]}` : null;
const anoAtual = new Date().getFullYear();
const anos = [];
for (let a = PRIMEIRO; a <= anoAtual; a++) if (html.includes(`bancovde-${a}.xlsx`)) anos.push(a);
if (!anos.length) throw new Error('A página do Sinesp não lista nenhuma planilha bancovde-AAAA.xlsx: o endereço mudou?');

// Baixa a planilha (guardada numa pasta temporária; baixa de novo se tiver mais de 2 dias) e abre o .xlsx com o 7-Zip.
function planilha(ano) {
  const xlsx = join(PASTA, `bancovde-${ano}.xlsx`);
  const velho = !existsSync(xlsx) || Date.now() - statSync(xlsx).mtimeMs > 2 * 864e5 || statSync(xlsx).size < 1e5;
  if (velho) {
    console.log(`Baixando ${ano}…`);
    execFileSync('curl', ['-sL', '-m', '900', '-A', 'Mozilla/5.0', '-o', xlsx, ARQ(ano)]);
  }
  const pasta = join(PASTA, `x${ano}`);
  const folha = join(pasta, 'xl', 'worksheets', 'sheet1.xml');
  if (velho || !existsSync(folha)) {
    rmSync(pasta, { recursive: true, force: true });
    execFileSync(sete.path7za, ['x', '-y', `-o${pasta}`, xlsx, 'xl/worksheets/sheet1.xml'], { stdio: 'ignore' });
  }
  if (!existsSync(folha)) throw new Error(`Não consegui abrir a planilha de ${ano} (${xlsx}).`);
  return folha;
}

// Lê a folha aos pedaços. Colunas: uf, municipio, evento, data_referencia, agente, arma, faixa_etaria, feminino,
// masculino, nao_informado, total_vitima, total, total_peso, abrangencia. Os textos vêm dentro da célula (inlineStr).
const COL = 'ABCDEFGHIJKLMN';
const desfazer = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
async function ler(folha, cada) {
  let resto = '', cab = true;
  for await (const pedaco of createReadStream(folha, { encoding: 'utf8', highWaterMark: 1 << 20 })) {
    const s = resto + pedaco; const fim = s.lastIndexOf('</row>');
    if (fim < 0) { resto = s; continue; }
    resto = s.slice(fim + 6);
    for (const m of s.slice(0, fim + 6).matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)) {
      const lin = new Array(14).fill(null);
      for (const c of m[1].matchAll(/<c r="([A-N])\d+"[^>]*?(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        if (c[2] == null) continue;
        const t = c[2].match(/<t[^>]*>([\s\S]*?)<\/t>/) || c[2].match(/<v>([\s\S]*?)<\/v>/);
        if (t) lin[COL.indexOf(c[1])] = desfazer(t[1]);
      }
      if (cab) { cab = false; if (lin[0] !== 'uf' || lin[2] !== 'evento' || lin[10] !== 'total_vitima' || lin[11] !== 'total') throw new Error('As colunas da planilha do Sinesp mudaram: confira o LEIA-ME.'); continue; }
      cada(lin);
    }
  }
}

// valores[evento][UF][ano] = 12 meses; null = o estado não informou aquele mês.
const valores = Object.fromEntries(Object.keys(EVENTOS).map((e) => [e, Object.fromEntries(UFS.map((u) => [u, {}]))]));
const fora = new Map();
for (const ano of anos) {
  const folha = planilha(ano);
  const soma = {}; // `${evento}|${uf}|${mes}` → { v, tem }
  let linhas = 0;
  await ler(folha, (l) => {
    linhas++;
    if (l[13] !== 'Estadual') return; // só as polícias dos estados (Polícia Federal e PRF ficam de fora)
    const id = porNome.get(l[2]);
    if (!id) { fora.set(l[2], (fora.get(l[2]) || 0) + 1); return; }
    const uf = l[0]; if (!UFS.includes(uf)) return;
    const d = new Date(Math.round((+l[3] - 25569) * 864e5)); // data do Excel → data
    if (d.getUTCFullYear() !== ano) return;
    const mes = d.getUTCMonth();
    const col = EVENTOS[id].medida === 'vitimas' ? 10 : 11;
    const k = `${id}|${uf}|${mes}`; const o = soma[k] || (soma[k] = { v: 0, tem: false });
    if (l[col] != null && l[col] !== '') { o.v += +l[col]; o.tem = true; }
  });
  for (const id of Object.keys(EVENTOS)) for (const uf of UFS) {
    valores[id][uf][ano] = Array.from({ length: 12 }, (_, m) => { const o = soma[`${id}|${uf}|${m}`]; return o && o.tem ? o.v : null; });
  }
  console.log(`${ano}: ${linhas} linhas lidas`);
}

// Último mês com dado: o último em que pelo menos 20 dos 27 estados informaram homicídio doloso.
let ultimo = null;
for (const ano of [...anos].reverse()) {
  for (let m = 11; m >= 0 && !ultimo; m--) if (UFS.filter((u) => valores.homicidio[u][ano]?.[m] != null).length >= 20) ultimo = { ano, mes: m + 1 };
  if (ultimo) break;
}
// Estados que faltam em cada ano (nenhum mês de homicídio doloso informado).
const faltam = Object.fromEntries(anos.map((a) => [a, UFS.filter((u) => (valores.homicidio[u][a] || []).every((v) => v == null))]));

// Conferência: o Brasil de 2024 tem de ter homicídios dolosos entre 30 e 45 mil (o Mapa da Segurança Pública 2025 dá cerca de 35 mil).
const h24 = UFS.reduce((s, u) => s + (valores.homicidio[u][2024] || []).reduce((t, v) => t + (v ?? 0), 0), 0);
if (anos.includes(2024) && (h24 < 30000 || h24 > 45000)) throw new Error(`Homicídios dolosos de 2024 estranhos (${h24}): confira a planilha.`);

const saida = {
  _explicacao: 'Crimes registrados pelas polícias de cada estado, mês a mês (Sinesp VDE). valores[crime][UF][ano] = 12 meses (jan–dez); null = o estado não informou aquele mês (nunca zero). Conta onde o crime aconteceu, não onde a vítima morava. Registro não é o mesmo que crime: depende de a vítima registrar e de como cada estado classifica. Gerado por scripts/seguranca-crimes/sinesp.mjs.',
  baixadoEm: new Date().toISOString().slice(0, 10),
  fonte: { nome: 'Ministério da Justiça e Segurança Pública', publicacao: 'Sinesp VDE, Base de Dados e Notas Metodológicas dos Gestores Estaduais', url: PAGINA, atualizadoEm },
  anos, ultimoMes: ultimo, faltam,
  eventos: Object.fromEntries(Object.entries(EVENTOS).map(([id, e]) => [id, { nome: e.nome, medida: e.medida, nomeSinesp: e.sinesp }])),
  valores,
};
await writeFile(new URL('../../dados/seguranca/brasil-ocorrencias.json', import.meta.url), JSON.stringify(saida) + '\n');
console.log(`Pronto: ${anos[0]}–${anos.at(-1)}, último mês ${ultimo?.mes}/${ultimo?.ano}. Homicídios dolosos 2024: ${h24}.`);
console.log('Faltam:', JSON.stringify(Object.fromEntries(Object.entries(faltam).filter(([, v]) => v.length))));
console.log('Eventos fora da lista:', [...fora.keys()].join('; '));
