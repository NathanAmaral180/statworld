# Pedido ao Claude Design: menos mapa, mais formas, e o tempo andando (todos os temas no ar)

Antes de colar, escolha no Claude Design o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Depois copie o texto abaixo e cole.

Não precisa mandar print: o Design System já tem prints de cada página do site, inclusive da amostra aprovada (seção "Telas do site hoje"). Endereço da amostra, se quiser colar junto: https://statworld.nathanjulho180.workers.dev/amostras/mapa-ou-outra-forma/

---

O StatWorld ("Os números do mundo, explicados.") tem no ar **Economia, Demografia, Saúde e Educação**, Brasil por estado e São Paulo por município. Quase toda aba abre com o mesmo Brasil pintado de azul + ficha + ranking. Resultado: os temas parecem a mesma página, e o mapa engana (estados grandes chamam a atenção, 6 tons fazem diferenças pequenas parecerem enormes, mapa de total só repete "SP é grande").

Fizemos uma amostra com dados reais (endereço acima) e o dono aprovou as 4 formas dela:
1. **Barras em ordem com a linha do Brasil no meio** (crescimento do PIB: quem cresceu e quem encolheu).
2. **Antes e agora**, dois pontos por estado (mortes por 100 mil, 2015 → 2024).
3. **Duas medidas cruzadas**, cada estado um ponto (gasto por aluno × IDEB).
4. **Ranking que anda ano a ano**, com ▶ e tracinho no primeiro ano (peso de cada estado no PIB, 2002 → 2024).

## A regra nova (decisão do dono)
- **Mapa só quando o lugar é a história**: o que cada lugar produz ou é (o mapa do Agro, com ícone e cor do produto, foi o único "uau"), algo se espalhando (dengue semana a semana), movimento entre lugares (migração), território (terras indígenas). Nos outros casos o mapa vira opção ("Mapa" num seletor), não a abertura.
- **Toda aba abre com a resposta em uma frase e um número grande** ("O Amapá cresceu 3 vezes mais que o Brasil"), escrita a partir dos dados, com fonte e data.
- **Depois vem a forma que responde à pergunta**: quem está acima ou abaixo (barras em ordem), como mudou (antes e agora, linhas), quem passou quem (ranking que anda), uma coisa tem a ver com outra (pontos cruzados), como se divide (cada 100, barras 100%), muitas cidades (faixa com uma bolinha por município, a sua acesa).
- **O tempo anda**: onde houver série, ▶ e faixa de arrastar. E o **ano atual crescendo**: a curva do ano em andamento se desenhando mês a mês (ou semana a semana) por cima dos anos anteriores, com selo "parcial · até <mês>".

## Proposta por aba (pode mudar tudo; é ponto de partida)
"Anos" diz que série existe hoje nos nossos dados; "a puxar" = a fonte publica, ainda não baixamos.

### Economia
| Aba | Abre com | Anos |
|---|---|---|
| Visão geral | Ranking que anda do peso no PIB; crescimento em barras com o Brasil no meio; PIB por pessoa em barras com a média | 2002–2024 |
| Agro | **Fica o mapa com ícones** (o lugar é a história) + barras do que cada estado produz; ranking que anda por produto | 2017–2025 |
| Indústria | Mapa do setor líder fica como opção; abre com "do que é feita a indústria de cada estado" (barras 100% por setor) | 2007–2024 |
| Serviços | Barras 100% por atividade, em ordem do peso dos serviços | 2002–2024 (a puxar) |
| Trabalho e renda | Desemprego × renda, cada estado um ponto, andando trimestre a trimestre desde 2012 | Brasil mês a mês; estados a puxar |
| Preços | Cesta básica em **horas de trabalho** do salário mínimo, por capital; inflação com a faixa da meta (já existe) | cesta 2000–2026, IPCA 2019– |
| Impostos | Barras em ordem com a média do país; ranking que anda | 2002–2024 |
| Comércio exterior | Ano atual crescendo: exportações acumuladas mês a mês contra o ano passado; "o que cada estado mais vende" com ícone (mapa justificado); parceiros em ranking que anda | ano atual + anterior; anos antigos a puxar (desde 1997) |
| Dinheiro e juros | Linhas (já existem); sem mapa | séries do Banco Central |
| Contas públicas | Cada R$ 100 (já existe); dívida em linha | 2008– |

### Demografia
| Aba | Abre com | Anos |
|---|---|---|
| Visão geral | "De cada 100 brasileiros, quantos moram em cada estado" (cada 100), no lugar do mapa de total; contador ao vivo (já existe) | Censos 1980–2022, estimativas |
| Crescimento | Barras com o Brasil no meio, 2010 → 2022; dispersão dos municípios (já existe) | Censos |
| Pirâmide etária | Pirâmide com ▶ (já existe e funciona) | 1980–2060 |
| Nascimentos e mortes | Duas linhas que se aproximam: quando o país passa a ter mais mortes que nascimentos | Registro Civil + projeções |
| Esperança de vida | Halteres homem × mulher (já existe) + ranking que anda | projeções |
| Cor ou raça | Barras 100% por estado, em ordem | Censo 2022 (2010 a puxar, para comparar) |
| Indígenas e quilombolas | Território: aqui o mapa faz sentido | Censo 2022 |
| Domicílios | "A casa típica" de cada estado (pessoas por casa, tipo de casa) | Censos |
| Migração | Arcos de quem sai e quem chega: mapa justificado (movimento) | Censo |

### Saúde
| Aba | Abre com | Anos |
|---|---|---|
| Visão geral | Antes e agora das mortes por 100 mil, com ▶ ano a ano | 2015–2025 |
| Causas de morte | "Do que cada estado morre mais", com ícone da causa (mapa estilo Agro) + barras empilhadas por causa | 2015–2025 |
| Mortalidade infantil e materna | Ranking que anda da mortalidade infantil; materna com a faixa provável | 2015–2025 |
| Nascimentos | Cesáreas × planos de saúde, cada estado um ponto; pré-natal em barras | 2015–2025 |
| Como as pessoas estão | Barras com a faixa de incerteza da pesquisa | 2019 |
| Rede de saúde | Médicos e leitos por 100 mil em barras com a média; médicos × mortalidade infantil (pontos) | mensal (CNES) |
| Planos de saúde | % com plano em barras; ranking que anda | série 2000–2026 a montar |
| Doenças acompanhadas | **Ano atual crescendo**: a curva da dengue semana a semana sobre a faixa dos 5 anos anteriores; mapa semanal animado (espalhamento: mapa justificado) | semanal, 6 anos |
| Internações | Ano atual crescendo mês a mês sobre os anos anteriores | 2019– |
| Gasto público | Gasto por pessoa × mortalidade (pontos) | Siconfi (anos a puxar) |

### Educação
| Aba | Abre com | Anos |
|---|---|---|
| Visão geral | As 100 crianças (já existe, é o melhor da página); o mapa de categoria vira barras | 2025 |
| Quem está na escola | Barras 100% por etapa; evolução das matrículas | 2025; anos anteriores a puxar |
| Pública e privada | Barras 100% em ordem | 2025 |
| O caminho | 100 crianças (já existe) | 2025 |
| IDEB e metas | Ranking que anda 2005 → 2025; halteres "IDEB × meta" | 2005–2025 |
| As escolas | Planta da escola (já existe) + barras do que falta | 2025 |
| Professores | Barras em ordem; formação dos professores × IDEB (pontos) | 2025 |
| Gasto por aluno | Gasto × IDEB (aprovado na amostra) | 2025 |
| Gerações | Linha por idade (já existe) | Censo 2022 |

### Os três níveis: país, estado e cidade (um molde só)
O molde é o mesmo nos três (frase-resposta → forma → seletor → ficha → ranking). O que muda é **quantos lugares há para comparar**, e a forma segue isso:
- **País por estado (27 no Brasil):** cabem em barras: barras em ordem, antes e agora, ranking que anda, pontos cruzados.
- **Estado por município (645 em São Paulo, a base de todos os estados):** não cabem em barras: **faixa com uma bolinha por cidade** (a escolhida acesa, com a busca de sempre), pontos cruzados das cidades (ex.: gasto × IDEB), "as 10 que mais e as 10 que menos" em barras curtas, e o mapa cinza como opção.
- **A cidade (a ficha; molde = Campinas):** dentro dela não há o que ranquear. Abre com a frase ("Campinas: 00,0, acima da média de SP"), põe **a cidade ao lado do estado e do país** (três barras, ou três linhas no tempo), mostra **onde ela fica na faixa das 645 cidades** e a série no tempo onde existir.
- **Dado diferente em cada nível:** nem todo dado desce até a cidade (ex.: o desemprego da pesquisa do IBGE só existe por estado) e alguns só existem por cidade em anos de Censo. Quando o dado não existe naquele nível, a forma some ou mostra "este dado só existe por estado", nunca zero. Cidade pequena: "poucos casos" e "sem dado" (veja os prints de Borá).
- Um código só: o nível troca só a configuração (quem é o "pai" para comparar, quantos lugares, quais medidas existem).

**As 4 formas aprovadas do Brasil, em cada nível:**
| Forma (Brasil por estado) | São Paulo por cidade (645) | A cidade (ficha) |
|---|---|---|
| Barras em ordem com a linha do Brasil | Faixa de bolinhas com a linha de SP; a cidade escolhida acesa; 10 mais e 10 menos em barras | Três barras: a cidade, SP e o Brasil |
| Antes e agora (2 pontos por estado) | "Quantas cidades melhoraram" + a faixa antes e agora com a sua cidade acesa | Dois pontos (antes e agora) para a cidade, SP e o Brasil |
| Duas medidas cruzadas | Uma nuvem com 645 pontos, a sua acesa (funciona ainda melhor que com 27) | A cidade acesa na nuvem das 645 |
| Ranking que anda ano a ano | As 10 primeiras andando + a posição da sua cidade ("00ª de 645") | Linha da posição da cidade ano a ano |

### O cartão (a ficha do lugar): esqueleto igual, coração diferente em cada tema
Hoje o cartão é a mesma caixa cinza em todo tema, ao lado do mapa: dois números do mesmo tamanho, um parágrafo e uma lista. Tudo pesa igual e nada mostra o que o dado quer dizer. A proposta (amostra com dados reais: https://statworld.nathanjulho180.workers.dev/amostras/cartao-populacao/):
- **Esqueleto igual em todo o site**, para quem aprende a ler um tema já saber ler os outros: selo (oficial, estimativa, ao vivo), nome do lugar, **um** número forte, **um** desenho, três fatos pequenos e fonte com data. Mesmo lugar na página, mesmo toque.
- **Coração diferente em cada tema**: o desenho é escolhido para aquele dado, não é um enfeite genérico. Pontos de partida (o Claude confere se cada dado já está no site antes de construir):

| Tema | Número forte | O desenho do cartão |
|---|---|---|
| Demografia | População agora (ao vivo) | O relógio (nasce, morre, muda) e a linha da vida até 2070, com o pico (amostra acima) |
| Economia · Visão geral | Tamanho da economia | "De cada R$ 100" do estado: agro, indústria, serviços; a seta do crescimento contra a do Brasil |
| Economia · Agro | O produto principal | Ícone do produto e "de cada 100 kg de soja do Brasil, 00 saem daqui" |
| Economia · Comércio exterior | Exportações do ano (ao vivo) | O que mais vende, com ícone; ano atual crescendo contra o anterior |
| Economia · Trabalho | Desemprego | 100 pessoas que querem trabalhar: quantas estão sem emprego |
| Economia · Preços | Cesta básica | Um relógio de horas de trabalho: quanto do mês vai na cesta |
| Saúde | Mortes por 100 mil | Antes e agora do lugar, com o Brasil ao lado; a dengue da semana como curva pequena |
| Saúde · Mortalidade infantil | Por mil nascidos | 1.000 bebês: quantos não chegam a 1 ano |
| Educação | IDEB | Régua com a meta e onde o lugar está; as 100 crianças (já existe) |
| Cidade | O mesmo do tema | A cidade ao lado do estado e do país, e onde ela fica entre as 645 |

- **Onde o cartão fica no molde novo** (sem o mapa ao lado): (1) no alto da aba, o cartão do lugar da página (Brasil, SP ou a cidade) é a abertura, com a frase-resposta; (2) quando a pessoa toca um estado em qualquer forma (barras, pontos, ranking, mapa), o mesmo cartão troca para aquele estado: ao lado no computador, subindo de baixo no celular; (3) a página da cidade é o cartão inteiro, aberto.

## O que preciso (claro e escuro, desktop 1440 e celular 375)
1. **O molde de uma aba** na regra nova: frase-resposta com número grande → forma principal → seletor "Barras · Antes e agora · Mapa…" → ficha → ranking. Mostre como o seletor fica no celular.
2. As formas como **componentes do Design System**: barras em ordem com referência, antes e agora, pontos cruzados (com rótulos que não se atropelam), ranking que anda (▶, faixa de arrastar, ano grande), faixa de bolinhas de municípios, curva do ano atual sobre os anos anteriores (selo "parcial · até <mês>").
3. Uma tela de exemplo por tema: **Economia · Visão geral**, **Demografia · Visão geral**, **Saúde · Doenças acompanhadas** (ano atual crescendo) e **Educação · IDEB** (ranking que anda).
4. Como o estado escolhido acende em todas as formas ao mesmo tempo (toque no celular, mouse no computador).
5. Os níveis de baixo no mesmo molde: **São Paulo por município** (a faixa de bolinhas) e **a ficha da cidade** (Campinas, e como fica numa cidade pequena como Borá).
6. **O cartão**: o esqueleto comum e o coração de cada tema (pelo menos Demografia, Economia · Visão geral, Saúde e Educação), no alto da aba e quando um estado é escolhido (computador e celular).

## Restrições (as de sempre)
- Nada de números inventados: textos de exemplo marcados ("00,0") com o selo "exemplo".
- Todo número com fonte, data e selo de frequência. "Sem dado" com hachura, nunca zero (nas barras: linha vazia com "sem dado").
- Nada de cara de IA ou de relatório: sem gradiente roxo, neon, vidro fosco, ícones genéricos em grade, texto de marketing; letras com peso.
- Animação que não cansa: ▶ só quando a pessoa aperta; respeitar "reduzir movimento" do aparelho.
- Nada exclusivo do Brasil: nomes, níveis e cores vêm de configuração.
- Nada de faixas "… hoje" no topo das abas. Nenhum anúncio perto de gráfico, mapa ou ficha.
- Funcionar com teclado e leitor de tela; no celular, textos curtos.
- De preferência **um código só** para as formas, usado por todos os temas, com a configuração separada.

---

Quando receber, coloque os arquivos numa pasta nova `design/rodada-14-formas/` e avise o Claude.
