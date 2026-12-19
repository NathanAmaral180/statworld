# Pedido ao Claude Design: tema Transporte e infraestrutura (Brasil, estados e municípios)

Antes de colar, escolha no Claude Design o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Ele já tem prints de cada página no ar (grupo Telas), então não precisa mandar prints. Depois copie o texto abaixo (da linha `---` até a última) e cole.

*Escrito em 14 dez 2026. O dono escolheu o tema nesse dia, depois de Segurança. Este pedido substitui o antigo `PEDIDO-tema-infraestrutura.md` (26 nov), que nunca foi ao design. O pedido "3D / mundo vivo" (`PEDIDO-infraestrutura-3d.md`) continua pausado junto com os mundos visuais. As fontes abaixo foram conferidas na internet em 14 dez 2026: existem e são oficiais. Das ferrovias, o traçado já está baixado; os outros números ainda não.*

---

O StatWorld ("Os números do mundo, explicados.") já tem no ar os temas **Economia**, **Demografia**, **Saúde**, **Educação**, **Política** e **Segurança**. Os temas mostram o Brasil por estado e São Paulo por município, com a ficha de cada município. Agora vem o tema **Transporte e infraestrutura**: por onde as coisas e as pessoas andam no Brasil. Ele cobre:
- estradas, trilhos, portos, rios navegáveis e aeroportos;
- quanto passa por cada um;
- a frota de veículos;
- os acidentes nas rodovias federais.

Use o Design System **StatWorld**: tokens, componentes, ícones, tema claro e escuro. Mantenha o que já existe: cabeçalho, abas em dois níveis, cartão do lugar, selos, carimbo "fonte · data" e "sem dado" com hachura.

**Use a criatividade:** proponha a melhor forma para cada assunto, mesmo que o site ainda não tenha nada parecido. O dono escolhe depois o que entra.

**Nada de cara de relatório nem de "feito por IA":** sem gradiente roxo, neon ou vidro fosco, sem ícones genéricos em grade, sem texto de marketing e sem mapa "de aplicativo de GPS". Quero:
- ponto de vista autoral;
- letras com peso (nada de traço fino demais);
- pelo menos uma forma que dê vontade de compartilhar, como o mapa do Agro, que mostra **o que** cada lugar é e não só **quanto**.

Neste tema, a novidade é que o mapa pode desenhar **linhas** (estradas, trilhos, rios) e **pontos** (portos, aeroportos), e não só pintar estados.

## O que já aprendemos nos outros temas (siga em todas as telas)
1. **Nenhum formato fixo: a melhor forma para cada dado.** Já erramos para os dois lados: primeiro era tudo mapa, depois virou tudo barra. Nenhum dos dois é a regra.
   - Cada aba abre com a pergunta e a forma que melhor responde a ela. Pode ser o mapa de linhas, barras, antes e agora, pontos cruzados, ranking que anda com ▶, ou uma forma nova que o site ainda não tem.
   - Se outra forma também ajudar, ela entra como opção num seletor.
   - As formas da rodada 14 e as novas de Segurança (quadrinhos por estado, caixa de 100 vagas, ano se desenhando, Saúde × polícia) estão no Design System. São um ponto de partida, não um limite. **Você tem liberdade total para ser criativo.**
2. Embaixo da forma principal vêm blocos curtos "pergunta + forma + fonte", como nos outros temas.
3. **Sem número enorme nem frase em letra grande no topo da aba**, e sem faixas "… hoje". O dono já recusou os dois.
4. **Mapas reais:** o Brasil por estado e os municípios de SP como já estão no site, e o traçado oficial das linhas. Nada de mapa de quadradinhos nem de mapa redesenhado à mão. Se não tiver o desenho, deixe o espaço marcado "mapa do site".
5. **Cartão do lugar** no esqueleto da rodada 14: selo, nome, um número, um desenho, três fatos e fonte. Proponha um "coração" próprio de Transporte.
6. Onde houver série, ▶ para andar pelos anos e o ano atual (parcial) por cima dos anteriores, com o trecho ainda em apuração marcado. Aeroportos, portos e ferrovias têm dado mensal.
7. **Não invente anos, metas nem dados que não estão na lista abaixo.** Se achar que existe e não tiver certeza, marque "a conferir".
8. Ícones: use os que o Design System já tem; não desenhe ícones novos (o padrão está em revisão).
9. **Cidades molde:**
   - **Campinas**: cidade grande, com aeroporto (Viracopos), rodovias e ferrovia;
   - **Borá**: a menor do Brasil, onde quase tudo é "não tem" ou "poucos casos".
   Mostre como cada tela fica nos dois extremos.

## O que existe de dado (fontes oficiais)
- **Ministério dos Transportes, Base de Informações de Transportes (BIT), mapas georreferenciados** (versão de abril de 2024). São traçados oficiais:
  - **Ferrovias — já baixadas pelo site:** cada trecho com situação (em operação, desativada, em obra, planejada, em estudo), bitola, número da ferrovia (EF-xxx), concessão ou projeto (Rumo, MRS, FCA, FICO, Ferrogrão…), estado, município e quilômetros. A concessão vem preenchida só em parte dos trechos. A base **não diz** se o trecho leva carga, passageiros ou os dois.
  - Também traz rodovias, portos, hidrovias e aeroportos, a baixar.
- **DNIT, Sistema Nacional de Viação (SNV)**: cada trecho das rodovias federais, com situação (pavimentada, em obras, planejada, duplicada), extensão e as estaduais que coincidem com BRs.
- **ANTT** (Agência Nacional de Transportes Terrestres):
  - produção das ferrovias de carga por concessionária, em toneladas, mensal, pelo sistema de acompanhamento das concessionárias;
  - rodovias concedidas (trechos, pedágios, acidentes nas concedidas).
  - Passageiros de trem por linha: a conferir.
- **ANTAQ, Estatístico Aquaviário**: carga movimentada em cada porto público e terminal privado, por mês e por tipo de carga (granel sólido, granel líquido, contêiner, carga geral) e mercadoria (soja, minério, petróleo…). Navegação interior pelos rios.
- **ANAC**: passageiros e carga por aeroporto e por rota, mês a mês (dados de demanda e oferta). Lista dos aeródromos públicos. Concessões dos aeroportos.
- **PRF** (Polícia Rodoviária Federal), dados abertos: cada acidente nas rodovias federais, com BR, quilômetro, município, data, causa, tipo, mortos e feridos. Anual, até 2025. O ano atual ainda não é publicado.
- **Senatran** (Ministério dos Transportes): frota de veículos por município e por tipo (automóvel, moto, caminhão, ônibus…), mensal. A edição mais recente aberta: a conferir.
- **IBGE (já no site):** população e área, para taxas (veículos por mil habitantes, quilômetros de estrada por área).
- **Para comparar mortes:** a aba Segurança já mostra as mortes no trânsito pela Saúde (SIM). O SIM conta pelo lugar onde a pessoa morava, a PRF pelo lugar do acidente, e só nas BRs. Não somar.

## Ideias (pode mudar tudo)
- **Os trilhos do Brasil (o dono pediu com prioridade):**
  - o mapa de trens do país inteiro, com a situação de cada trecho: em operação, desativado, em obra, planejado;
  - a concessão como opção de cor, sem virar arco-íris;
  - quanto do que um dia foi trilho hoje está desativado;
  - os projetos (Ferrogrão, FICO, FIOL, Transnordestina) com a situação oficial;
  - aproximar numa região: Porto Alegre, Grande São Paulo, Campinas.
- **O que cada lugar é, em transporte:** como o mapa do Agro, a cor diz o que cada estado mais movimenta (porto, trilho, estrada, aeroporto) ou o que o porto principal leva (soja, minério, petróleo, contêiner).
- **Portos:** o tamanho pela carga e a cor pelo que leva; o ano atual se desenhando sobre os anteriores; "o caminho da soja" da fazenda ao porto, por estrada, trilho ou rio (só se os dados permitirem, senão "a conferir").
- **Aeroportos:** os mais movimentados, quem cresceu e quem caiu, para onde se voa a partir de uma cidade (rotas da ANAC), passageiros por mês com o ano atual por cima.
- **Estradas:** as BRs por situação; quilômetros pavimentados por estado e por área; a ficha de uma BR (por onde passa, quilômetros, trechos duplicados).
- **Acidentes nas BRs (PRF):** os trechos e as horas em que mais se morre, causas e tipos. Neste tema o tom é sóbrio e sem sangue, como em Segurança.
- **Frota:** veículos por mil habitantes, motos × carros (em muitas cidades do Norte e do Nordeste há mais motos), o que mudou desde 2010.
- **Perto de você:** escolhida uma cidade, a BR, a estação de trem, o aeroporto com voo comercial e o porto mais próximos, com a distância em linha reta.
- **Ficha do município:** frota e motos por mil habitantes, BRs que passam, acidentes nas BRs dentro do município, aeroporto e passageiros, comparados ao estado e ao país, com a posição ("312º de 645").

## Problemas de desenho que preciso resolver
- **Várias camadas no mesmo mapa** (estradas, trilhos, portos, aeroportos): como ligar e desligar cada uma sem confundir.
- **Linhas sobrepostas:** BR e ferrovia lado a lado; várias concessões no mesmo trilho.
- **Zoom do país até uma cidade**, com os nomes aparecendo conforme aproxima. O mapa dos municípios de SP já faz zoom: siga o mesmo jeito.
- **Tocar numa linha fina no celular:** área de toque maior, ou a lista do que está naquele ponto, como já fazemos com cidades pequenas.
- Escolher uma linha ou um ponto abre o cartão, com fonte e data.

## Cuidados obrigatórios
- **Passageiro e carga são coisas diferentes:** nunca somar toneladas com pessoas, e dizer em cada número qual é.
- **Situação oficial dos projetos:** "planejada" ou "em estudo" não quer dizer que vai sair. Nada de prometer datas que a fonte não dá.
- **Neutralidade política:** nenhum governo, ministro ou partido ligado a obras ou números. Nada de "obra do governo X".
- **Concessionárias são empresas:** nome oficial, sem logo e sem rótulos ("a melhor", "a pior").
- **Acidentes:** nada de nomes, fotos ou casos individuais; só números oficiais, sem adjetivos.
- **Taxas, não só totais:** veículos por mil habitantes, acidentes por quilômetro ou por veículo (onde der), quilômetros por área.
- Nenhum anúncio perto de mapa, ficha ou gráfico.

## Níveis
- **Brasil por estado** e **estado por município** (SP com os 645 municípios), no mesmo molde dos outros temas: busca, filtro por região, ranking longo, "312º de 645".
- Linhas e pontos não seguem a fronteira dos estados: proponha como o mapa de linhas convive com o "estado por estado" e com a ficha da cidade.
- Proponha as **abas** do tema, em grupos, e o que cada uma mostra em cada nível. Use as situações que já existem: "só o número do estado", "sem dado neste nível" ou "em breve".

## Telas que preciso (claro e escuro, desktop 1440 e celular 375)
1. Visão geral de Transporte do Brasil.
2. Os trilhos do Brasil inteiro, por situação, com a concessão como opção, e a mesma tela aproximada numa região (Porto Alegre ou Grande São Paulo).
3. Portos, com a forma que mostra o que cada um leva.
4. Aeroportos e rotas a partir de uma cidade.
5. Estradas (BRs) e acidentes.
6. Uma tela de cada outra aba que você propuser, com a melhor forma para aquele dado.
7. Transporte de São Paulo por município (Visão geral) e uma outra aba de SP.
8. A ficha de Campinas e a de Borá.
9. Como fica a escolha de camadas no celular.
10. O menu do tema.

## Restrições
- Nada exclusivo do Brasil nem de São Paulo: camadas, tipos de transporte, cores e textos vêm de configuração.
- Nada de números inventados: textos de exemplo marcados ("00,0") com o selo "exemplo". Traçados de exemplo marcados.
- Todo número com fonte, data e selo de frequência (anual, mensal). "Sem dado" com hachura, nunca zero. "Não tem" (a cidade não tem aeroporto) é diferente de "sem dado".
- Funcionar com teclado e leitor de tela: a lista das linhas e pontos visíveis, além do desenho. No celular, textos curtos.
- De preferência **um código só** para todas as abas e níveis, em JavaScript simples como o `molde-saude.js` da Saúde, com a configuração separada.

---

Quando receber, mande ao Claude o link do design no claude.ai: ele baixa os arquivos para a pasta nova `design/rodada-21-transporte/` (não precisa baixar à mão).
