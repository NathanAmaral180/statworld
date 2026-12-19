# Rodada 22 · Mapa de Transporte v2 (Claude Design)

- **Pedido:** `design/PEDIDO-mapa-transporte-v2.md` (15 dez 2026).
- **Original no claude.ai:** feito na mesma conversa da rodada 21, artifact Rcv3uAt7MuTuPJ2MpZyta6, versão 1797548642-4c12. Baixado em 17 dez 2026.
- **Opinião do dono (17 dez 2026): "não gostei muito". Recusada.** Ele marcou os quatro problemas: (1) igual ao mapa de hoje, sem ideia nova; (2) feio, sem personalidade; (3) movimento sem graça; (4) confuso e poluído. Nada desta rodada vai para o site.

## O que veio (`codigo/`)
- `Mapa2.dc.html` é o componente do mapa novo: SVG para as linhas, com um canvas por cima para os pontos que andam. Ele tem 3 níveis de perto (Brasil, estado, cidade), um véu fora do estado escolhido e uma lista acessível.
- Telas:
  - `M2Brasil`: o Brasil inteiro, sem nomes.
  - `M2SaoPaulo`: São Paulo depois do 1º clique, com um 3º nível (Campinas e a capital) onde entram as estradas municipais e de terra e quase todas as cidades com nome.
  - `M2Para`: o Pará, onde "o rio é a estrada".
  - `M2Tempo`: aeroportos 2010 × 2025 lado a lado, com ▶ e uma tabela "de quando é cada camada" (BRs só 2023, trilhos parados, portos e trilhos de carga a baixar).
  - `M2Movimento` e `M2MovimentoParado`: pontos andando nas rotas de avião e nas BRs, com botão Pausar. Na versão parada, a espessura mostra o mesmo dado.
  - `M2Agro`: São Paulo aproximado no Agro. A cana fica de fundo, e o gado, a laranja e o café aparecem por região (exemplo).
  - `M2Regras`: a folha de regras.
  - `M2CelMapa`, `M2CelFolha`, `M2CelPerto`: as telas do celular, com o botão Camadas e a legenda numa folha que sobe.
  - As versões `*Escuro` e `*Cel*` ficaram no claude.ai (são só invólucros).
- `sw.css` ganhou as cores dos produtos do Agro (`--p-soja`, `--p-cana`…), `--m-veiculo` e as peças `.m2-*` (painel de camadas com chaves liga/desliga, pílula, linha do tempo, folha do celular).
- Os traçados de perto, as rotas, o tráfego e o Agro por região são **exemplo**. Os aeroportos 2010–2025 vêm da ANAC.

## Leitura do Claude
A resposta seguiu o pedido quase ao pé da letra (aproximar, linha do tempo, pontos andando, Agro), sem uma proposta ousada própria, apesar da liberdade dada. O mapa continua sendo "o mesmo mapa com mais coisas".
