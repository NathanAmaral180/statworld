# Pedido ao Claude Design: Infraestrutura do Brasil viva — trilhos, estradas, portos, aeroportos e internet, no tempo

Antes de colar, escolha no Claude Design o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Depois copie o texto abaixo e cole.

> Este pedido **substitui** o `PEDIDO-tema-infraestrutura.md` (mapas de linhas e pontos). A lista de assuntos continua valendo; o que muda é a forma: agora é um mundo vivo, no tempo, no mesmo sistema das "cadeias" (`PEDIDO-cadeias.md`).

---

O StatWorld ("Os números do mundo, explicados.") quer ser referência mundial em mostrar dados. A infraestrutura do Brasil vai ser o tema mais bonito do site: **o país como uma rede viva**, em que trilhos, estradas, rotas aéreas, navios e cabos de internet **se acendem ao longo do tempo** e se movem de verdade.

## Nível de qualidade: nada com cara de IA (exigência do dono)
**O mais importante deste pedido.** Tem que parecer o trabalho de um estúdio grande — **100 pessoas ou mais** em direção de arte, cartografia, modelagem 3D, animação, interface e arquitetura da informação — no nível das páginas especiais do New York Times, Financial Times, Bloomberg, Guardian, ou de um jogo independente premiado.

Não quero: gradiente roxo e azul, neon, "vidro fosco" em tudo, objetos idênticos clonados em grade, maquete de brinquedo vazia, ícones de banco de imagens, emojis, textos de marketing ("descubra…"), painel de cartões soltos.

Quero: um **ponto de vista autoral** e coerente; **cartografia de verdade** (o traçado real de cada ferrovia e BR, os rios navegáveis, o relevo quando ajudar); **detalhe verdadeiro** (o trem de minério de Carajás com centenas de vagões, o porto de Santos com os guindastes de contêiner, o avião na pista certa de Guarulhos, o cabo submarino chegando em Fortaleza); composição de cinema; números tratados como design editorial; **uma frase justificando cada tela**. Se a primeira ideia parecer comum, descarte.

## Como funciona (regras do dono)
- **Interativo, nunca um vídeo.** A pessoa clica e a cena muda: escolhe a camada (trilhos, estradas, portos, aeroportos, internet, energia), o ano, a região, uma linha ou um ponto.
- Depois de escolhida, a cena fica **viva**: trens andando nos trilhos, aviões decolando e pousando, navios entrando e saindo dos portos, dados correndo nos cabos. Sempre com opção de parar ("reduzir movimento").
- **O tempo como protagonista**: uma linha do tempo de **1950 até hoje**, ano a ano. Ao avançar, os trilhos e as estradas **se acendem** quando foram construídos e **se apagam** quando foram desativados. Ex.: o Brasil tinha muito mais ferrovia nos anos 1950 do que hoje; isso tem que ser sentido.
- **Hoje e amanhã**: depois de "hoje", a mesma linha do tempo mostra o futuro: **em obras** (aceso de outro jeito, piscando ou tracejado) e **só no papel** (projetos em estudo, sem obra), com a situação de cada um (estudo, licitação, obra, prevista para…).
- Cada linha ou ponto abre uma **ficha** (com fonte, data e selo): a ferrovia (concessão, km, o que transporta, toneladas por ano), o aeroporto (passageiros, voos por dia), o porto (o que movimenta, para onde vai).
- **Números ao vivo** quando fizer sentido, como estimativa a partir do dado oficial: "agora há X aviões no ar sobre o Brasil", "um avião decola em Guarulhos a cada Y minutos", "o Brasil exporta Z toneladas por hora pelos portos".

## O que mostrar
1. **Ferrovias** (prioridade): toda a malha, cada concessão numa cor, por tipo (só carga, carga e passageiros, só passageiros, desativada, em obras, planejada); os projetos (Ferrogrão, FICO, FIOL, Transnordestina, trem Rio–São Paulo); **zoom numa região** (ex.: Porto Alegre: Trensurb, carga da Rumo, ramais desativados; Grande São Paulo: CPTM, metrô, MRS); a malha de 1950 × a de hoje.
2. **Rodovias**: as BRs com o traçado e o número, pavimentadas, duplicadas, em obras, planejadas; concessões e pedágios; "a BR que passa na sua cidade".
3. **Aeroportos e voos**: os aeroportos com o tamanho pelos passageiros; as rotas; **aviões decolando e pousando**; os mais movimentados.
4. **Portos e hidrovias**: o que cada porto movimenta; os rios navegáveis; navios saindo para o mundo (liga com as "cadeias": a soja para a China, o minério, o petróleo).
5. **Internet**: os cabos submarinos que chegam ao Brasil até outros continentes; os pontos de troca de tráfego (IX.br); a fibra e o 5G por município.
6. **Energia** (se couber): usinas por fonte e linhas de transmissão.
7. **"Perto de você"**: escolhida uma cidade, a estação, a BR, o aeroporto e o porto mais próximos.

Dados (a conferir, nada inventado; números de exemplo com o selo "exemplo"): ferrovias (Ministério dos Transportes, ANTT — o site já tem a malha atual com situação), rodovias (DNIT, SNV), aeroportos e voos (ANAC: voos realizados e passageiros), portos (ANTAQ: estatístico aquaviário), cabos e internet (Anatel, IX.br; mapa de cabos com licença a verificar), história (anuários estatísticos antigos do IBGE e da RFFSA).

## Telas que preciso (claro e escuro, desktop 1440 e celular 375)
1. Abertura: o Brasil "aceso" hoje, todas as camadas juntas, com a linha do tempo.
2. Ferrovias em 1950 e em hoje (a mesma vista nos dois anos).
3. Ferrovias: em obras e no papel (o futuro).
4. Zoom em Porto Alegre (ou São Paulo) com trens andando.
5. Aeroportos: aviões decolando e pousando, e a ficha de um aeroporto.
6. Portos: navios saindo, e a ficha de um porto.
7. Internet: os cabos submarinos chegando ao Brasil.
8. A escolha de camadas e do ano (computador e celular).
9. "Perto de você", para uma cidade.

## Restrições
- Leve no celular; respeitar "reduzir movimento".
- Nada exclusivo do Brasil: camadas, cores e textos vêm de configuração (no futuro, outros países).
- Todo dado com fonte, data e selo; "sem dado" com hachura, nunca zero.
- Funcionar com teclado e leitor de tela (lista das linhas e pontos visíveis, além do desenho).
- Anúncio nunca junto da cena.

---

Quando receber, coloque os arquivos numa pasta nova `design/rodada-13-infraestrutura/` e avise o Claude.
