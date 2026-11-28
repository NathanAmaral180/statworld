# Pedido ao Claude Design: direção de arte da "Economia do Brasil em 3D" (o mundo vivo)

Antes de colar, escolha no Claude Design o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Depois copie o texto abaixo e cole. Anexe fotos das amostras atuais: https://statworld.nathanjulho180.workers.dev/amostras/agro-3d/ (o campo em 3D) e /economia/agro (o mapa de ícones que o dono adora).

---

O StatWorld ("Os números do mundo, explicados.") quer ser **referência mundial** em mostrar dados. O dono quer que a Economia do Brasil vire um **mundo 3D vivo**, bonito como um jogo premium ou um filme de animação, e não um gráfico.

Já existe uma amostra técnica que funciona (three.js no navegador): o mapa do Brasil em 3D com plantas e animais espalhados em cada estado, **cada desenho valendo R$ 250 milhões de produção real**. A ideia agradou, mas o visual ficou **feio e simples, "parecendo Minecraft"**: blocos, cores chapadas, sem luz bonita. **Preciso de direção de arte de verdade.**

## O que peço
1. **Direção de arte** (style frames, quadros parados de alta qualidade, claro e escuro): o estilo dos modelos 3D, a paleta, a luz (hora do dia, sombras, névoa), o chão e o mar, o céu, a tipografia por cima da cena e como os números aparecem dentro do mundo.
2. **A coreografia**: como a câmera e as transições contam a história de um capítulo para o outro (abaixo).
3. **Um guia de modelos**: como desenhar cada coisa no mesmo estilo (boi, vaca, porco, galinha, soja, milho, cana, café, algodão, laranja, plataforma de petróleo, mina, fábrica, contêiner, navio, restaurante, loja, escritório, hospital, escola), com poucos polígonos para rodar no celular, mas com acabamento: formas arredondadas, cores com gradiente, contorno suave, sombra de contato. Se der, os modelos já em HTML/three.js ou SVG de referência.
4. Se achar melhor, proponha outro caminho que tenha mais impacto. **Liberdade total.**

Referências de clima (não copiar, só o nível): dioramas e miniaturas "tilt-shift", Townscaper, Monument Valley, Mini Motorways, a abertura de um filme da Pixar, as páginas especiais do New York Times e do The Pudding.

## Interativo, nunca um vídeo (decisão do dono)
Nada roda sozinho como um filme. **A pessoa escolhe** o que quer ver (botões dos capítulos, um estado, um produto) e o mundo se transforma **em resposta ao clique**, com uma transição curta. Ela pode girar, aproximar, voltar e pular para qualquer capítulo na ordem que quiser. Movimentos pequenos de "vida" (bichos andando, fumaça da fábrica, luzes piscando) podem existir, mas sem mudar o que está sendo mostrado e com opção de parar.

## A história (ideia do dono; melhore à vontade)
O Brasil como uma grande maquete. A pessoa clica num capítulo e o mundo se transforma, sempre com dados reais:

1. **O campo plantado.** As lavouras e os rebanhos de cada estado, na quantidade do dado (soja no Centro-Oeste, café em Minas, cana em São Paulo, boi no Mato Grosso, frango e porco no Sul).
2. **A colheita.** As lavouras passam de plantadas para colhidas: colheitadeiras, caminhões, silos enchendo. O valor de cada estado "sobe" para dentro de um silo ou de uma caixa.
3. **Petróleo e minério.** Plataformas de petróleo no mar do Rio de Janeiro, Espírito Santo e São Paulo (pré-sal); minas de ferro em Minas Gerais e no Pará.
4. **Indústria.** O que foi colhido e extraído **entra numa caixa ou fábrica de cada estado** e sai transformado (alimentos, carros, aço, combustível). Uma transição em que as coisas viajam pelo mapa até as fábricas.
5. **Serviços.** As cidades acendem: restaurantes, lojas, escritórios, hospitais, escolas, bancos. Cada estado com o tamanho do seu setor de serviços.
6. **Para o mundo.** Navios saindo dos portos com o que o Brasil exporta (liga com Comércio exterior).

Ao tocar num estado, a câmera aproxima e mostra a ficha dele (números com fonte e data). Mapa de ícones, ranking e ficha continuam existindo logo abaixo, para quem quer comparar.

## Dados que o site já tem (reais)
Agro por estado e produto (IBGE e MAPA, 2025); indústria por estado e setor (IBGE, PIA 2024, 29 setores, inclusive extração de petróleo e de minerais); serviços por estado e atividade (IBGE, Contas Regionais 2024); PIB por estado e por município de SP; exportações por estado, produto e país (Comex Stat). A conferir: produção de petróleo por estado (ANP).

## Regras que não mudam
- **A ilustração é o dado**: cada objeto vale uma quantidade real (ex.: R$ 250 milhões), escrita na tela. Nada de enfeite que pareça dado.
- Todo número com **fonte, data e selo**. Número de exemplo com o selo "exemplo".
- Tem que rodar **no celular** (poucos polígonos, sem texturas pesadas) e respeitar "reduzir movimento".
- Nada exclusivo do Brasil: o mesmo mundo serve para os Estados Unidos (milho em Iowa, petróleo no Texas).
- Anúncio nunca junto da cena.

## Telas que preciso
1. Style frame do campo plantado (vista geral do Brasil) — claro e escuro.
2. O mesmo de perto (um estado, ex.: Mato Grosso), mostrando o acabamento dos modelos.
3. A colheita (antes e depois).
4. Petróleo no mar do Rio de Janeiro.
5. A transição para a Indústria (as coisas entrando na caixa ou na fábrica).
6. Serviços: a cidade acesa (ex.: São Paulo).
7. A ficha de um estado por cima da cena.
8. O celular (375): a mesma cena, com os controles.
9. O guia de modelos (todos lado a lado, no mesmo estilo).

---

Quando receber, coloque os arquivos numa pasta nova `design/rodada-11-economia-3d/` e avise o Claude.
