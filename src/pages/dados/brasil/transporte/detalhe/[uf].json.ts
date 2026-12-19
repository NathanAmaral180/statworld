// Traçados com mais detalhe de um estado (ex.: /dados/brasil/transporte/detalhe/SP.json), para o mapa de Transporte
// aproximado. A página baixa este arquivo só quando a pessoa clica num estado. Gerado de dados/transporte/brasil-mapa-detalhe.json
// (scripts/transporte-mapas/preparar.mjs).
import type { APIRoute } from 'astro';
import pais from '../../../../../config/paises/brasil.json';
import { carregarDados } from '../../../../../lib/dados';

const det = () => carregarDados<any>('transporte', (pais as any).arquivos.transporte.detalhe);

export function getStaticPaths() {
  return Object.keys(det().estados).map((uf) => ({ params: { uf } }));
}

export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(det().estados[params.uf!]), { headers: { 'content-type': 'application/json' } });
