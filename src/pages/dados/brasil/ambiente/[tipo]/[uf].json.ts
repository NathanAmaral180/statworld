// Desastres e áreas protegidas das cidades de um estado, baixados só quando a pessoa procura uma cidade.
import type { APIRoute } from 'astro';
import pais from '../../../../../config/paises/brasil.json';
import { contextoDoPais } from '../../../../../lib/contexto';
import { desastresDaUf } from '../../../../../lib/ambiente-desastres';
import { areasDaUf } from '../../../../../lib/ambiente-protecao';

const FONTES: Record<string, (pais: any, codigo: string) => any> = { desastres: desastresDaUf, areas: areasDaUf };
export function getStaticPaths() {
  return contextoDoPais(pais as any, 'estado').unidades.flatMap((u: any) => Object.keys(FONTES).map((tipo) => ({ params: { tipo, uf: u.sigla }, props: { codigo: String(u.codigo) } })));
}
export const GET: APIRoute = ({ params, props }) => new Response(JSON.stringify(FONTES[params.tipo!](pais, props.codigo)), { headers: { 'content-type': 'application/json' } });
