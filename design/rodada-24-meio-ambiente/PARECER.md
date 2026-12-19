# Parecer da rodada 24 (Meio ambiente e clima), 18 dez 2026

Telas abertas e vistas no navegador: todas no computador, menos `SPFogo`, `Cores` e `Topo` (só o texto e o código); no escuro, uma amostra; no celular, quatro telas. As 15 telas de celular cabem em 375 de largura. O ▶ foi testado em `TerraA` e anda. As formas foram comparadas com os arquivos reais baixados no mesmo dia.

## Resumo
Veio tudo o que o pedido listou, nas 12 telas, com duas versões de Terra e de Fogo. **Pode ser construído sem nova rodada de design.** O mais forte: os anéis do fogo, os 100 quadrados da terra e a linha do tempo de Campinas e Borá. O mais fraco: a Visão geral, que está correta mas com cara de relatório.

## O que está bom e entra como veio
- **Uma forma para cada dado:** anéis, quadrados, faixas, calendário, barras para os dois lados, linha do tempo, um ponto por bicho.
- **Sem número gigante no alto** e sem faixa "hoje". Os números grandes ficam dentro dos cartões, como nos outros temas.
- **Cuidados do pedido respeitados:** foco ≠ incêndio ≠ área queimada em toda tela de fogo; PRODES, DETER e MapBiomas explicados e nunca somados; estimativa com barra vazada; emissão bruta e líquida sempre ditas; áreas protegidas não somadas; nenhum governo ligado aos números; "nenhum foco", "sem dado" e "não tem estação" são três coisas diferentes.
- **Verde é só a floresta**, não a cor do tema. Floresta, pasto e lavoura mudam também na claridade.
- **Troca de recorte** (estado, bioma, Amazônia Legal) na linha de níveis que o site já tem.
- **Movimento** sempre com pausa e respeitando "menos movimento".

## Versão A ou B?
- **Terra: A abre, B embaixo.** Os quadrados se entendem em um segundo. As faixas dos 27 estados lado a lado viram o segundo bloco, porque comparam os estados, o que a A não faz.
- **Fogo: A abre, B embaixo.** Respondem a perguntas diferentes: a A mostra os anos, a B mostra quando é a vez de cada estado.

## O que muda por causa dos dados reais
- **Barras da Amazônia:** a forma do exemplo engana. No real, 1995 teve 29.059 km² e 2004 teve 27.772; 2025 é 20% do pico e 2026 é 11% (no desenho, 2025 aparece com mais da metade da altura). 1993 e 1994 têm o mesmo valor no arquivo (14.896): conferir a explicação do INPE e avisar na tela.
- **"Que desastre marca cada estado":** com os grupos do design, chuva fica em 1º em 16 estados, seca em 10 e "outros" no DF (só 17 registros). Em vários a diferença é mínima (MT 39 × 38, RO 36 × 34, TO 38 × 36, PR 39 × 37). Um mapa de um vencedor só esconderia isso (forma que o dono já recusou em Transporte). As **assinaturas em barras** viram a forma principal e o mapa vira opção; empate apertado fica marcado.
- **Seca = 44 de cada 100** registros (33.493 de 76.190), não 43.
- **Linha do tempo de Campinas:** 21 dos 25 registros vão de 1996 a 2011; depois só 2016, 2023 e dois em 2024. Precisa do aviso de que o intervalo pode ser falta de registro. Os 2 de Borá são de 2005 e 2025, do grupo climatológico.
- **Faixa de focos em SP:** 231 das 645 cidades não tiveram foco em 2025 (o desenho imaginou bem menos) e 159 tiveram só 1 ou 2. A taxa por área engana nelas: "poucos focos".
- **Calendário do fogo:** o mês de pico só de 2025 muda muito nos estados com poucos focos (Sergipe em janeiro, Santa Catarina em julho). Abrir na média 2003–2025, como o design propôs.
- **Amazônia Legal não existe pronta** em todas as fontes. O menu diz "tem" em quase tudo, mas o Maranhão entra só em parte: só vale onde houver dado por município ou onde a própria fonte der o recorte. Nos outros casos, "em breve".
- **Clima:** falta achar a estação mais perto de Campinas e de Borá e conferir se ela tem normal climatológica.
- **Cidade e mineração em 0 de 100:** quando existe mas não chega a 1, escrever "menos de 1", nunca 0.

## Erros do desenho para corrigir na construção
- **Calendário do PRODES:** a barra "ano PRODES 2026" pinta só de agosto a dezembro; deve ir até julho de 2026.
- **Computador:** a tabela "O que virou o quê?" e a linha do tempo de Campinas ficam cortadas, com barra de rolagem.
- **Calendário do fogo:** a legenda diz "para o tamanho do estado" e o mapa ao lado diz "total de cada estado". Usar a mesma medida nos dois. Rondônia e São Paulo ficam no fim, fora da ordem dos meses.
- **Visão geral:** 136.393 focos, 3.335 km² e 76.190 desastres aparecem duas vezes cada um na mesma tela. Tirar os repetidos.
- **Celular:** a ficha da cidade tem tabela com rolagem lateral; empilhar.
- **Menu do topo:** falta Transporte (no site vale o cabeçalho de verdade).

## Textos para ajustar
- "Em que meses o Brasil pega fogo" e "Onde o satélite viu fogo" → falar em **focos de calor**, porque a própria tela diz que foco não é incêndio.
- "Como o Brasil trocou floresta e savana por pasto e lavoura?" já traz a conclusão → "O que mudou na terra do Brasil desde 1985?".

## O que fica "em breve"
Área queimada e terra por município (arquivos do MapBiomas ainda não abertos), qualidade do ar, reservatórios, lixo e esgoto, multas, plantas ameaçadas e o mapa dos 6 biomas (falta baixar o desenho). O desmatamento por município usa 2024, porque 2025 parece provisório. Os 790 bichos por grupo e risco estão na portaria, mas o texto do PDF sai bagunçado e precisa ser limpo e conferido.

## Ordem sugerida
1. Dados: queimadas, desmatamento, desastres e áreas protegidas (arquivos leves, já conferidos).
2. Fogo e Desmatamento.
3. Dados da terra por estado e a aba O que ocupa a terra.
4. Desastres e Proteção.
5. Emissões (planilha de 229 MB).
6. Chuva e calor.
7. Visão geral, quando os números das outras abas existirem.
8. São Paulo por município e as fichas de Campinas e Borá.
