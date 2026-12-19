# Rodovias, aeroportos, portos e hidrovias no mapa (Ministério dos Transportes)

**O que busca:** os desenhos oficiais do transporte no Brasil:
- **rodovias federais (BRs)**, trecho por trecho, com a situação de cada um: duplicada, pavimentada, em obras, de terra, planejada;
- **aeródromos públicos**, como pontos, com o código ICAO;
- **portos e terminais**: portos organizados, terminais privados, estações de transbordo e outros;
- **hidrovias**, com a classificação da ANTAQ.

As ferrovias têm script próprio, em `scripts/ferrovias/`.

**De onde:** Ministério dos Transportes, Base de Informações de Transportes (BIT), pasta "Base-GEO" da página
https://www.gov.br/transportes/pt-br/assuntos/dados-de-transportes/bit/bit-mapas

O script lista a pasta e pega, de cada base, o arquivo mais novo. Em dezembro de 2026, as versões eram:
- rodovias: 2023, com o SNV de agosto de 2023;
- as outras: abril de 2024.

**Como rodar** (de dentro da pasta `statworld`):

```
node scripts/transporte-mapas/bit.mjs
```

Baixa cerca de 13 MB e leva menos de 1 minuto.

**Gera:**
- `dados/infraestrutura/brasil-rodovias.json`
- `dados/infraestrutura/brasil-aerodromos.json`
- `dados/infraestrutura/brasil-portos.json`
- `dados/infraestrutura/brasil-hidrovias.json`

Todos em GeoJSON, com fonte e data. As linhas são simplificadas: um ponto a cada ~200 m basta para o mapa do país.

**Cuidados:**
- As rodovias planejadas (~49 mil km) estão no arquivo, mas não são estrada que existe. Mostre separadas ou deixe de fora.
- O código ICAO dos aeródromos é o mesmo dos dados de passageiros da ANAC (`dados/transporte/brasil-aeroportos.json`). Assim dá para pôr o movimento de cada aeroporto no mapa.
- Nos portos, entram só os do Brasil; a base também traz portos estrangeiros. O código do município tem 6 dígitos, sem o último dígito do código do IBGE.

**Conferência:** as rodovias federais existentes, sem as planejadas, precisam somar de 60 mil a 110 mil km. Em dezembro de 2026 deram 82,6 mil km.

**Se der erro:**
- "Não achei a base de…": o Ministério mudou o nome dos arquivos. Abra a página e veja os títulos, depois ajuste `BASES` no script.
- "a tabela mudou": um campo mudou de nome.

Uma versão mais nova do SNV (rodovias) costuma sair primeiro no site do DNIT.

## preparar.mjs (mapa do site)

Põe trilhos, BRs, hidrovias, portos e aeroportos no mesmo desenho do mapa dos estados:
- refaz a mesma projeção lendo o contorno do IBGE;
- simplifica as linhas;
- soma os km de cada estado;
- ordena os estados ao longo de cada BR, para as "fitas" dos acidentes.

Rode depois de `bit.mjs`, `../ferrovias/baixar.mjs` e `../transporte-aeroportos/anac.mjs`:

```
node scripts/transporte-mapas/preparar.mjs
```

Gera `dados/transporte/brasil-mapa-transporte.json`, com cerca de 480 KB.

**Cuidados (14 dez 2026):**
- **"Planejada" no SNV não quer dizer "não existe".** Cerca de 27 mil dos 49 mil km "planejados" já existem como estrada estadual por cima da BR: o campo `sup_est_co` diz PAV, DUP, IMP ou LEN.
  - O `bit.mjs` guarda esse campo (`estadualPorCima`) e o `preparar.mjs` mostra esses trechos no grupo "estadual" ("Estrada estadual no traçado da BR"), nunca como "só no papel". Em 14 dez 2026: 27,6 mil km.
- **Posição dos aeroportos:** vem primeiro da lista de aeródromos públicos da ANAC (`AerodromosPublicos.csv`, latin1, separado por `;`, colunas LATGEOPOINT/LONGEOPOINT), que também dá a cidade servida e o nome curto ("Congonhas", "Galeão"); a base do Ministério fica de reserva. Em 14 dez 2026 só 5 aeroportos pequenos ficaram sem posição (SBUY, SIRI, SSOU, SNCL, SDLO): ficam fora do mapa e são listados em `aeroportosSemPosicao`.

### Detalhe por estado (para o mapa aproximado)
- O `preparar.mjs` também gera `dados/transporte/brasil-mapa-detalhe.json`, com trilhos, BRs (com os trechos estaduais no traçado) e rios **bem menos simplificados** (tolerância 0,12 em vez de 0,9), separados por estado. Cada estado inclui as linhas que passam pela caixa dele com uma folga, para os vizinhos não ficarem em branco.
- O site serve um arquivo por estado em `/dados/brasil/transporte/detalhe/<UF>.json` (`src/pages/dados/brasil/transporte/detalhe/[uf].json.ts`). A página só baixa esse arquivo quando a pessoa clica no estado. Em 15 dez 2026, o maior estado tinha ~490 KB, ou ~150 KB comprimido.
- **Estradas estaduais e vicinais completas ainda não existem aqui.** Hoje só aparecem os trechos estaduais que ficam no traçado de uma BR. A rede inteira, com estaduais, municipais e de terra, está na Base Cartográfica Contínua do IBGE 1:250.000 (BC250, `geoftp.ibge.gov.br/cartas_e_mapas/bases_cartograficas_continuas/bc250/`). Em 15 dez 2026 o site do IBGE não respondeu daqui; tentar de novo.

## Rios por estado (`rios-por-estado.mjs`, 17 dez 2026)
O arquivo de hidrovias do BIT não diz em que estado fica cada trecho. Este script resolve isso:
- **O que faz:** soma os km de hidrovia **navegável** de cada estado. Cada pedaço de linha vai para o estado onde cai o seu ponto do meio, usando a malha de estados do IBGE, a mesma de `preparar.mjs`.
- **Rio que é divisa:** cai fora da malha simplificada, então vai para o estado com o contorno mais perto, se estiver a até 30 km.
- **O que sobra fora:** são rios de outros países (Paraná na Argentina, Marañón e Ucayali no Peru, Paraguai no Paraguai). Eles ficam de fora.
- **Como rodar:** `node scripts/transporte-mapas/rios-por-estado.mjs`, depois de `bit.mjs`. Leva cerca de 1 segundo e precisa de internet para baixar a malha.
- **O que gera:** `dados/transporte/brasil-hidrovias-km-uf.json`.
- **Estado que não aparece:** quer dizer 0 km de rio navegável (não é "sem dado").
- **Conferência:** soma 30.081 km, contra 30.642 km do resumo do BIT. A diferença vem da forma de medir a distância.
- **Se der erro:** confira se o IBGE (servicodados.ibge.gov.br) está no ar.
