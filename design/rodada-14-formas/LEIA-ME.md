# Rodada 14 · Menos mapa, mais formas

Canvas no Claude Design: https://claude.ai/artifact/6b97bvwVVi6iWbEivXxFyU
Pedido original: `design/PEDIDO-formas-e-anos.md`.

Estes arquivos são o código das telas do canvas (formato `.dc.html` do Claude Design: HTML + um `class Component` em JS). Não são para copiar direto para o site: são a referência de desenho e de comportamento para reconstruir em Astro com os componentes do site.

## O que tem aqui

**Estilo**
- `sw.css`: os tokens do Design System (claro em `.sw-claro`/`:root`, escuro em `.sw-escuro`) e as classes de layout (duas colunas que viram uma abaixo de 900px, `sw-desk`/`sw-cel`, "reduzir movimento").

**As formas (um código só, configuração separada)**
- `FormaBarras.dc.html`: barras em ordem com a linha de referência (Brasil, SP, média); negativos para o outro lado do zero; "sem dado" no fim com hachura; "Ver todos".
- `FormaAntesAgora.dc.html`: dois pontos por lugar (antes vazio, agora cheio); também serve para "IDEB × meta".
- `FormaPontos.dc.html`: duas medidas cruzadas; rótulos que não se atropelam (o aceso primeiro; cada rótulo tenta direita, esquerda, abaixo, acima; se não cabe, some); com mais de 100 pontos vira nuvem leve; lista "Destacar" para teclado.
- `FormaRankingAnda.dc.html`: ▶/pausa, faixa de arrastar, ano grande, tracinho no 1º ano, ▲▼ posições; lugar aceso fora do topo aparece embaixo ("00ª de 645").
- `FormaFaixa.dc.html`: uma bolinha por cidade (645), a escolhida acesa, linha do estado, busca; cidade pequena fica fora da faixa com contorno tracejado.
- `FormaAnoAtual.dc.html`: curva do ano atual sobre a faixa dos 5 anos anteriores, média tracejada, selo "parcial · até <mês>", ▶ desenha semana a semana.
- `FormaCada100.dc.html`: 100 quadradinhos; grupo aceso.
- `FormaCartao.dc.html`: o cartão do lugar. Esqueleto fixo (selo, nome, um número, um desenho, três fatos, fonte) e o "coração" por tema: `economia`, `demografia`, `saude`, `educacao`, `cidade`. Com `folha: true` vira a folha que sobe de baixo no celular.
- `Seletor.dc.html`: seletor de forma (Barras · Antes e agora · Mapa…); no celular, ícone + rótulo curto e rolagem dentro do controle.
- `Cabecalho.dc.html`: cabeçalho do site.

**As telas**
- `Main.dc.html`: o molde, em Economia · Visão geral (frase-resposta → forma → seletor → cartão do estado), com notas numeradas.
- `Formas.dc.html`: folha das formas para o Design System + tabela "as 4 formas em cada nível".
- `Demografia.dc.html`, `Saude.dc.html` (Doenças acompanhadas), `Educacao.dc.html` (IDEB e metas).
- `Foco.dc.html`: o estado escolhido aceso em todas as formas e no cartão ao mesmo tempo.
- `SaoPaulo.dc.html`: São Paulo por cidade (faixa, 10 mais e 10 menos, nuvem de 645, ranking).
- `Cidade.dc.html`: a ficha da cidade; a opção `cidade: "bora"` mostra a cidade pequena.
- `Cartoes.dc.html`: o cartão: esqueleto, corações e onde ele fica (topo da aba, ao lado no computador, folha no celular).
- `canvas.json`: o índice do canvas.
- `*Escuro`, `*Cel`, `*CelEscuro`, `CidadeBora*`: as versões escuro e celular de cada tela. Não têm desenho próprio: só abrem a mesma tela com `tema="escuro"`, na largura 375, ou com `cidade="bora"`. O celular é a mesma tela, que se rearruma abaixo de 900px (ver `sw.css`).

## Regras que valem para a construção

- **Foco único por página**: a página guarda `fixo` e `previa`; foco = prévia ou fixo. Mouse em cima = prévia; clique = fixa (de novo, solta); no celular, toque fixa e o cartão sobe de baixo. Toda forma recebe `foco` e chama `onFoco(id, "previa" | "fixar" | "sair")`.
- **Números**: são reais só o crescimento do PIB de 2024 por estado (IBGE, Contas Regionais 2024) e os números de saúde de Campinas, São Paulo e Brasil (SIM 2024). Todo o resto está como "00,0" com selo "Exemplo": trocar pelos dados do site antes de publicar, e tirar o selo.
- **Frase-resposta**: escrita a partir dos dados (o texto muda quando o dado muda), com fonte e data.
- **Escolhas para o Nathan confirmar**: abas da Economia ficaram as 4 agrupadas que o site já tem; o seletor fica em cima da forma; quando a forma principal já é ordenada (barras), o ranking não se repete como lista separada.

## Ajustes feitos (PEDIDO-ajustes-rodada-14.md)

1. **IDEB sem meta depois de 2021**: Educação e São Paulo comparam com "a última meta (2021)"; régua do cartão com "Última meta (2021): 00,0"; fatos "IDEB em 2005" e "Subiu desde 2005"; halteres "IDEB 2025 × última meta (2021)".
2. **Cartão**: fundo `bg` com borda `line2` (cinza só nos três fatos); o desenho do meio tem no mínimo 260px (mais de um terço). Demografia: linhas nasce, morre, muda, total, cada uma com barra que enche (classe `sw-enche`, duração por linha) e "hoje, desde a meia-noite" ao lado; linha da vida com os Censos em pontos, "hoje" pulsando (`sw-pulsa`) e o pico. Economia: 100 quadradinhos (20 × 5) com os três valores grandes; setas menores embaixo. Saúde: antes e agora do lugar contra o Brasil, maior; curva da dengue com 2026 sobre a faixa 2021 a 2025. Educação: régua alta com o lugar, o Brasil e a última meta (2021). Rótulos quebram a linha em vez de cortar. Fato com selo: `{r, v, selo: "A puxar"}`.
3. **Demografia · crescimento 2010 a 2022**: barras em ordem em % com a linha do Brasil; "Antes e agora" com cada estado em índice (2010 = 100).
4. **Celular**: ao abrir, nenhum estado vem fixado (`matchMedia('(max-width: 900px)')`); a folha (`.sw-aside.sw-aberta`, fixa no pé da tela) só sobe ao tocar num estado e desce no ✕, ao arrastar a alça para baixo ou ao tocar no fundo escuro (`.sw-fundo`).
5. **Saúde**: sem Zika (Dengue · Chikungunya); "Mortes no ano" com selo "A puxar".
6. **Abas**: São Paulo · Educação com as 9 abas do site. Economia com a segunda linha (`.sw-abas2`): na Visão geral mostra os três grupos com as abas de cada um; clicando num grupo, só as abas dele (Setores: Agro, Indústria, Serviços; Pessoas e governo: Trabalho e renda, Preços e poder de compra, Impostos; Mundo e mercado: Comércio exterior, Dinheiro e juros, Contas públicas).
