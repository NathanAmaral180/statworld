// Estações, normais e a estação mais perto de cada cidade. Baixado só quando a pessoa procura uma cidade ou toca numa estação do mapa.
import type { APIRoute } from 'astro';
import pais from '../../../../config/paises/brasil.json';
import { climaParaBusca } from '../../../../lib/ambiente-clima';

export const GET: APIRoute = () => new Response(JSON.stringify(climaParaBusca(pais)), { headers: { 'content-type': 'application/json' } });
