// Cidades do Brasil com a área (código, nome, estado, km²), para a comparação da aba Desmatamento. Baixado só quando a pessoa procura uma cidade.
import type { APIRoute } from 'astro';
import pais from '../../../../config/paises/brasil.json';
import { cidadesComArea } from '../../../../lib/ambiente';

export const GET: APIRoute = () => new Response(JSON.stringify(cidadesComArea(pais)), { headers: { 'content-type': 'application/json' } });
