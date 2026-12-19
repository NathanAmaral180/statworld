# Rodada 24: Meio ambiente e clima (design recebido em 18 dez 2026)

Original no claude.ai (privado do dono): https://claude.ai/artifact/5d5GSDiyu4Sn6BmFKc7qeg
Pedido: `design/PEDIDO-tema-meio-ambiente.md`.
O código de cada tela está em `codigo/`:
- cada `*.dc.html` é uma tela; as versões `-cel`, `-escuro` e `-cel-escuro` só trocam o tamanho e o tema;
- `canvas.json` diz a ordem das telas;
- `ds/statworld/tokens.json` traz as cores do Design System;
- para abrir as telas fora do claude.ai falta o arquivo `support.js` (é do programa de design, não foi guardado).

**Quase todos os números são de exemplo** (selo "Exemplo", "00,0", `[NOME DA ESTAÇÃO]`). São reais só os que o pedido informou: 136.393 focos em 2025, 28.678 em outubro e 1.641 em abril, 5.731 e 3.335 km² na Amazônia, 76.190 desastres, 3.576 unidades de conservação, 790 bichos, e Campinas e Borá em focos, desastres e áreas protegidas. Nenhum número sai daqui: no site, cada um vem de `dados/`.

## Telas (computador 1440 e celular 375, claro e escuro)

| Tela | Arquivo | O que mostra |
|---|---|---|
| 1 · Visão geral | `Main` | Uma linha por fonte no mesmo eixo do tempo (cada uma começa no ano em que a medição começa), com ▶; cartão do Brasil; desastre mais comum; mês calmo × mês forte do fogo; Amazônia 2025 × 2026; 790 pontos, um por bicho ameaçado |
| 2A · O que ocupa a terra | `TerraA` | **100 quadrados** que trocam de cor de 1985 a 2025 (▶), por estado; tabela "de 100" e "desde 1985"; de onde veio a lavoura; o que virou o quê; mapa do uso com mais área |
| 2B · O que ocupa a terra | `TerraB` | **Faixas** que engordam e afinam de 1985 a 2025; os 27 estados lado a lado na mesma forma |
| 3 · Desmatamento | `Desmat` | Barras da Amazônia desde 1988, com a estimativa vazada; calendário que explica o ano de agosto a julho; "é quanto?" em áreas de Campinas; outros biomas com blocos de vários anos; por que PRODES, DETER e MapBiomas não batem |
| 4A · O ano do fogo | `FogoA` | **Anéis**: um anel por ano (2003 no meio), uma fatia por mês; 2026 sobre os outros anos; focos por 1.000 km² por estado |
| 4B · O ano do fogo | `FogoB` | **Calendário** estado × mês, em ordem do mês de pico, com ▶ e mapa do mês |
| 5 · Emissões | `Emissoes` | Setor que mais emite em cada estado; barras para os dois lados (remoções × emissão bruta, traço = líquida); total × por pessoa; como ler |
| 6 · Chuva e calor | `Clima` | Cada mês ao lado do normal; aviso da estação mais perto; o normal em três períodos; extremos; avisos do INMET |
| 7 · Desastres | `Desastres` | Tipo que marca cada estado + "assinatura" em barras de 100; linha do tempo de Campinas e Borá; o que cada registro conta |
| 8 · Proteção | `Protecao` | Áreas protegidas nascendo desde 1934 (▶); 790 bichos por grupo e risco |
| 9 · SP por município | `SPGeral`, `SPFogo` | Mapa do uso da terra nas 645 cidades; faixa de focos por cidade; o que existe no nível de SP; mapa do fogo com "nenhum foco" ≠ "sem dado" |
| 10 · Campinas e Borá | `Ficha`, `FichaBora` | 100 quadrados da cidade, tabela cidade × SP × Brasil com a posição; "nenhum", "não tem estação" |
| 11 · Troca de recorte | `Recorte` | Estado, bioma e Amazônia Legal na linha de níveis que o site já tem |
| 12 · Menu | `Menu` | 6 grupos: Visão geral, Terra, Fogo, Ar, Água e tempo, Proteção; tabela do que cada aba mostra em cada nível |
| Cores | `Cores` | Cores de dado do tema, claro e escuro, e as regras de uso |

Peças comuns: `Topo`, `MapaBR`, `MapaSP`.

## Parecer

Ver `PARECER.md`.
