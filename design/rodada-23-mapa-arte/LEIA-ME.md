# Rodada 23 · Direção de arte do mapa de Transporte (Claude Design)

- **Pedido:** `design/PEDIDO-mapa-transporte-arte.md` (17 dez 2026). Feito numa conversa nova do design.
- **Original no claude.ai:** artifact BfnRQZ6TvYA65kLg2skHvK, versão 1797551274-8a82. Baixado em 17 dez 2026.
- **Opinião do dono (17 dez 2026): "bonito, mas não senti aquele uau".**

## Os 3 caminhos (`codigo/`)
Em todos, o traçado é o real do site e só a arte muda. Cada caminho tem 6 telas: Brasil (claro), Brasil (outro tema), São Paulo de perto, celular, o "pouco" e o movimento. As peças comuns estão em `Mapa.dc.html` e `arte.css`. A tela de abertura é `Main.dc.html`.

1. **Carta** ("o Brasil como uma carta de navegação")
   - Gravura: traço de tinta sobre papel, trilho com dormentes, rios com o mesmo peso das estradas, letras clássicas.
   - Cada situação tem um traço próprio, e não uma cor: dá para ler até impresso em preto e branco.
   - Movimento = **o tempo**. Quando o ano passa, os trechos que mudaram (uma BR duplicada, um trilho pronto) entram em vermelho, como anotação à mão, e depois "secam".
   - Desenho em SVG, com filtro de papel (no celular, imagem de fundo).
2. **Esteira** ("o Brasil como uma esteira de carga")
   - Cada linha é pintada pelo que leva: minério, grãos, contêiner ou carga geral.
   - Os portos são a "boca" da esteira, com um anel que mostra a mistura do que sai por ali. É a ideia do mapa do Agro (**o quê**, não só quanto).
   - Movimento: fendas correm dentro da linha, sempre na direção do porto. Mais juntas onde passa mais carga, e nas hidrovias viram barcaças.
   - Desenho em SVG, com tracejado animado por CSS (o mais leve).
   - **Precisa de dado que ainda não temos:** carga por ferrovia (ANTT) e por porto (ANTAQ).
3. **Noite** ("o Brasil visto do alto, de noite")
   - Fundo escuro e só a rede acesa. A luz é o uso: a BR brilha mais onde passam mais veículos, e cada aeroporto é uma luz do tamanho dos seus passageiros.
   - Movimento: luzes correm nas BRs e, mais rápidas, nas rotas de avião, sem rastro. Cada luz é uma quantidade fixa.
   - Desenho: SVG para a rede e canvas para as luzes que andam (até 600 no computador e 250 no celular).
   - **Precisa de:** contagem de tráfego do DNIT (a baixar) e rotas completas da ANAC. Os aeroportos já temos.

Todos os números e as cargas são exemplo ("00 mi t", "0.000 veículos").

## Leitura do Claude
- Melhor que a rodada 22: cada caminho tem uma ideia, e não só mais camadas. A Esteira é a que mais se parece com o "uau" do Agro (mostrar **o quê**).
- O "uau" provavelmente não aparece porque são **telas paradas com números de exemplo**. O movimento é descrito em "três momentos", não visto, e um mapa cheio de dado real em movimento só impressiona quando roda.

## Amostra de verdade do caminho Noite (17 dez 2026)
`/amostras/transporte-noite` (`src/pages/amostras/transporte-noite.astro`, fora do Google). Tem:
- dados reais: 321 aeroportos com luz pelos passageiros de 2025 e as rotas mais movimentadas da ANAC (cada luz que corre = um número fixo de passageiros por ano, escrito na legenda);
- BRs, trilhos e rios do BIT;
- desenho em canvas: o fundo é desenhado uma vez e as luzes a cada quadro (cerca de 5 ms por quadro no celular);
- botão Pausar e movimento reduzido.

As BRs ainda brilham todas iguais: falta a contagem de tráfego do DNIT. É para o dono sentir se a "Noite" em movimento dá o "uau" antes de escolher o caminho.

**Amostra Noite RECUSADA (17 dez 2026): "ruim feio".** Motivos marcados pelo dono: borrão/poluído (o Sudeste vira mancha branca), escuro não combina com o site, continua só linhas (mesma ideia de antes com luz). Três tentativas de "mapa de linhas mais bonito" recusadas (rodada 22, rodada 23, amostra Noite): o problema é a ideia "mapa de linhas", não o acabamento.

## Amostra "O que move cada estado" (17 dez 2026)
Depois da recusa, o dono disse "quero fazer ainda". Foi feita uma amostra com a ideia do Agro (**o que** cada lugar é): `/amostras/transporte-o-que-move` (`src/pages/amostras/transporte-o-que-move.astro`, fora do Google). É um mapa claro, parado e sem linhas.
- **A conta:** são 7 jeitos de se mover (rio, trilho, BR de terra, caminhão, avião, moto, carro), medidos por morador. Os estados são postos em ordem entre os 27, e cada estado ganha o jeito em que fica mais no alto.
- **O tom mostra a força:** do 1º ao 3º é forte, do 4º ao 8º é médio, e do 9º em diante é fraco.
- **O resultado:**
  - Rio: AM, TO, PA;
  - Trilho: MS, RS, GO, MG, MA, PB;
  - Terra: AP, RR, BA;
  - Caminhão: MT, PR, ES;
  - Avião: DF, SP, RJ, PE, AL;
  - Moto: RO, AC, PI, CE, SE, RN;
  - Carro: SC.
- **Rios por estado:** saem do script novo `scripts/transporte-mapas/rios-por-estado.mjs`.
- **Ícones:** os dos 7 modos ainda não existem. Se o dono gostar, o pedido vai ao Claude Design.

**"Um vencedor por estado" RECUSADO (17 dez 2026).** O dono perguntou: "não, ter os filtros de cada coisa não é melhor?". A mesma amostra (`/amostras/transporte-o-que-move`) virou **um botão para cada coisa**, como os produtos no Agro.
- **Os botões:** rio, trilho, BR de terra, caminhão, avião, moto, carro.
- **O mapa:** os estados ganham o tom da cor da coisa escolhida, pela medida por morador. São 5 faixas com o mesmo número de estados, mais "não tem".
- **Por cima do mapa:** só os traçados daquela coisa (rios, trilhos, BRs de terra) ou os aeroportos.
- **Ao lado:** os 27 estados em ordem, com a linha do Brasil.
