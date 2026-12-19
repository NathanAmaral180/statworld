# Rodada 21: Transporte e infraestrutura (design recebido em 14 dez 2026)

Original no claude.ai (privado do dono): https://claude.ai/artifact/Rcv3uAt7MuTuPJ2MpZyta6
Pedido: `design/PEDIDO-tema-transporte.md`.
O código de cada tela está em `codigo/`:
- cada `*.dc.html` é uma tela; as versões `Cel`/`Escuro` só trocam o tamanho e o tema;
- `sw.css` tem os estilos;
- `canvas.json` diz a ordem das telas;
- `ds/statworld/tokens.json` traz as cores do Design System.

**Todos os números das telas são de exemplo** ("Exemplo", "sorteados", "00,0"). Só os traçados das ferrovias são reais. No site, cada número vem de `dados/`.

## Telas (computador 1440 e celular 375, claro e escuro)

| Tela | Arquivo | O que mostra |
|---|---|---|
| 1 · Visão geral | `Main` | **Mapa de linhas e pontos** (trilhos pela situação, portos em círculo pela carga, aeroportos em losango pelos passageiros, botão "Camadas") + cartão do estado; quanto do trilho está em operação (100 quadradinhos); o que cada porto leva (barras divididas pelo tipo de carga); aeroportos com mais gente (barras com seta desde 2024); fitas das BRs em pedaços de 10 km; carros × motos por região |
| 2 · Os trilhos do Brasil | `Trilhos` | Mapa com "Cor por situação / Cor por concessão"; km por estado em barras divididas pela situação; projetos (km por situação, **sem datas**); um quadro pequeno por concessão (o resto em cinza); carga nos trilhos no ano (faixa 2021–2025 + 2026 se desenhando, ANTT) |
| 2 · Trilhos de perto | `TrilhosRegiao` | Zoom em 3 níveis (estado → Campinas e Grande SP → região de Campinas); cidades pintadas pelo trilho que passa nelas; lista das linhas no recorte; estações de passageiros "a conferir" |
| 3 · Portos | `Portos` | Mapa dos portos (círculo pelo tamanho, cor pela carga principal), botão 2025 / 2026 até agora; cartão do porto (de cada 100 toneladas, mercadoria que mais passa, posição, mudança); carga no ano se desenhando; portos por mercadoria (grãos, minério, petróleo); "o caminho da soja" **a conferir** (sem fonte que ligue origem e porto, não desenha); rios "em breve" |
| 4 · Aeroportos e rotas | `Aeroportos` | "Voos a partir de ▾" + Passageiros / Carga; arcos das rotas diretas (grossura = passageiros); cartão do aeroporto (gente e carga em contas separadas, destinos, posição, mudança); "E em Borá?": aeroporto mais perto; destinos mais voados; quem cresceu e quem caiu (halteres 2024 → 2025); o ano se desenhando (2020 e 2021 fora por causa da pandemia) |
| 5 · Estradas e acidentes | `Estradas` | **Fitas das BRs**: cada BR esticada em pedaços de 10 km, mais escuro = mais mortos 2021–2025, linha onde a BR troca de estado; cartão da BR (5 piores pedaços, mortos por 100 km); dia × hora; causas e tipos (de cada 100); acumulado de 2026 sobre 2017–2025; PRF × Saúde lado a lado, nunca somados |
| 6 · Frota | `Frota` | Pontos cruzados carros × motos por mil habitantes (acima da linha, mais motos) ou mapa; veículos por mil pessoas (barras com a linha do Brasil); motos "antes e agora"; de cada 100 veículos |
| 6 · Perto de você | `Perto` | Escolher a cidade (ou "usar minha localização", que não sai do aparelho): estrada, trilho, aeroporto e porto mais perto, em linha reta, em anéis; Campinas e Borá lado a lado |
| 7 · São Paulo por município | `SaoPaulo` | Cidades pela situação dos trilhos (cinza = só trilho desativado); veículos por mil em 645 barras finas com busca; mortes nas BRs por cidade; cidades com voo comercial (645 quadradinhos) |
| 7 · SP · Acidentes nas BRs | `SPAcidentes` | Barras em ordem / mapa: mortos por 100 mil **e** total ao lado (a taxa engana em cidade pequena cortada por BR); "poucos casos", "não tem BR", "sem dado"; cartão comparado com o estado e o Brasil; fitas das BRs só no trecho paulista |
| 8 · Campinas e Borá | `Ficha`, `FichaBora` | "O que passa por <cidade>?" (mapa local); tabela com a posição em SP, o estado e o Brasil; de cada 100 veículos; por que a ficha de Borá tem tanto "não tem" ("não tem" ≠ "sem dado") |
| 9 · Celular e regras | `CamadasA/B/C`, `Regras` | Botão Camadas no celular; painel das camadas (trilhos, portos, aeroportos, estradas, rios; cor por situação ou concessão); toque numa linha fina = círculo de 60 px, lista "O que está aqui" se pegar mais de uma coisa; **regras do mapa** (ordem das camadas, estrada = faixa larga e trilho = linha fina com dormentes, uma concessão acesa por vez, nomes por nível de zoom, linhas não seguem a fronteira, lista para teclado e leitor de tela) |
| 10 · Menu | `Menu` | 6 grupos: Trilhos (mapa, carga, projetos), Água (portos, rios), Ar (aeroportos), Estradas (rodovias federais, acidentes), Veículos (frota), Perto de você; tabela do que cada aba mostra em cada nível (Brasil, estado, ficha) |

Peças comuns: `Cabecalho`, `Topo`, `Cartao`, `Fita`, `MapaTr` (mapa de linhas e pontos).
Cores novas: `--m-trilho`, `--m-agua`, `--m-ar`, `--m-estrada`, claro e escuro, em `sw.css`.

## Parecer

Ver `PARECER.md`.
