// A conta do contador ao vivo, igual no servidor e no navegador.
// Trecho = [início ms, fim ms, valor no trecho, 1 = oficial]. O valor do trecho é espalhado por igual no tempo.
// Contador "do ano": soma só os trechos que começam no ano corrente (horário de Brasília) e zera na virada.
// Contador "estoque": base + trechos depois da âncora.
export interface ContadorConta {
  tipo: 'ano' | 'estoque';
  base: number;
  trechos: [number, number, number, 0 | 1][];
}

const BRT = 3 * 3600e3; // Brasília = UTC−3
export const anoBrasilia = (ms: number) => new Date(ms - BRT).getUTCFullYear();

export function valorEm(c: ContadorConta, agora: number) {
  const ano = anoBrasilia(agora);
  let valor = c.base, estimado = 0, porMs = 0;
  for (const [i, f, v, oficial] of c.trechos) {
    if (c.tipo === 'ano' && anoBrasilia(i) !== ano) continue;
    const fr = Math.max(0, Math.min(1, (agora - i) / (f - i)));
    valor += v * fr;
    if (!oficial) estimado += v * fr;
    if (agora >= i && agora < f) porMs += v / (f - i);
  }
  return { valor, estimado, porMs, ano };
}
