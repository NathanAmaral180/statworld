# Pedido ao Claude Design: mapa de Transporte v2 (aproximar, anos e movimento)

Antes de colar, escolha no Claude Design o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). De preferência, use **a mesma conversa da rodada 21** (tema Transporte, artifact Rcv3uAt7MuTuPJ2MpZyta6): ela já conhece o tema. Copie o texto abaixo (da linha `---` até a última) e cole.

Se as páginas de Transporte já estiverem no ar, os prints estão no grupo Telas do Design System. Se ainda não estiverem, mande junto dois prints do mapa: o Brasil inteiro e um estado aproximado (computador e celular). Você tira esses prints no navegador ao lado do Claude, com o site rodando no seu computador.

*Escrito em 15 dez 2026, a pedido do dono, depois do teste "clicar num estado aproxima o mapa". O que existe de dado por ano foi conferido nos arquivos do projeto nesse dia. Fontes marcadas "a conferir" ainda não foram baixadas.*

---

Na rodada 21 você desenhou o tema **Transporte**. O site já construiu duas abas com ele:
- **Visão geral**: mapa de linhas e pontos com camadas (trilhos por situação, BRs por situação, rios navegáveis, portos, aeroportos do tamanho dos passageiros), cartão do estado, trilho em 100 quadradinhos, aeroportos, as BRs com mais mortos em fitas e carros × motos;
- **Estradas e acidentes**: fitas das BRs em pedaços de 10 km, estados, situação das BRs, dia × hora, causas e o ano se desenhando.

Agora o dono quer que **o mapa** fique muito melhor e ganhe três coisas: **aproximar**, **o tempo** e **movimento**. Este pedido é só sobre o mapa de linhas e pontos. As outras formas do tema continuam como estão.

**Use a criatividade, com liberdade total.** Tudo abaixo são ideias do dono e do Claude, não uma lista fechada:
- se você achar uma forma melhor de mostrar a mesma coisa, proponha, mesmo que seja bem diferente do que está escrito aqui. Pode ser outro jeito de aproximar, de mostrar o tempo ou de dar vida ao mapa, ou até algo que não seja um mapa. Diga por que é melhor;
- se alguma ideia daqui for ruim (ficar poluída, pesada ou confusa), diga e proponha outra no lugar;
- pode mandar mais de uma versão para o dono escolher.

Só valem como regra fixa os **Cuidados** e as **Restrições** do fim.

## 1. Aproximar um estado (já testado no site, falta o desenho)
O teste que está no site:
- 1º clique num estado: o mapa anda até ele em ~0,6 s. Os outros estados ficam apagados, mas continuam visíveis em volta. O traçado do estado é redesenhado com muito mais detalhe (baixado só nessa hora).
- 2º clique no mesmo estado: abre a página do estado no tema. Ela ainda não existe, então hoje aparece "em breve".
- No celular o cartão do estado sobe por cima do mapa. Por isso lá o 1º toque só aproxima, e o 2º abre o cartão.
- Para voltar: "← Brasil inteiro", Esc ou clicar fora.

Preciso que você desenhe:
- como o mapa fica **de longe** (Brasil) e **de perto** (um estado). Use **São Paulo** e o **Pará** como exemplos: um com muita linha, outro com rio e pouca estrada;
- **o que aparece só de perto.** O dono quer ver as **estradas estaduais e vicinais** (as de terra e as municipais). Elas existem na Base Cartográfica do IBGE 1:250.000 (a conferir: ainda não baixada). Desenhe como 3 níveis de estrada convivem sem virar teia: federal, estadual e municipal/vicinal;
- **nomes:** o dono não quer nomes no Brasil inteiro (vira poluição). Proponha quais nomes aparecem de perto (cidades, BRs, aeroportos, portos) e como não se atropelam;
- **o convite** "clique de novo para abrir": como a pessoa entende que tem um 2º nível;
- o mesmo jeito de aproximar vai depois para **outros mapas do site**. Primeiro o **Agro**: de perto, as regiões do estado que produzem coisas diferentes do produto principal do estado. Mostre numa tela pequena como o Agro ficaria, para o padrão nascer pensando nos dois.

## 2. O tempo: cada traçado ano a ano (com ▶)
O dono quer ver a evolução por ano. O que existe de verdade:

| Camada | O que dá para mostrar por ano | Situação do dado |
|---|---|---|
| **BRs** | Cada trecho mudando de situação: de terra → pavimentada → duplicada, ano a ano | O DNIT publica uma versão do mapa das rodovias federais (SNV) por ano. Temos a de 2023; as antigas estão **a conferir** (até que ano há mapa) |
| **Aeroportos** | Cada aeroporto crescendo e encolhendo pelos passageiros, mês a mês desde 2010 | **Já temos** (ANAC) |
| **Rotas de avião** | As ligações entre cidades, ano a ano | ANAC tem; o site ainda precisa guardar todos os destinos |
| **Trilhos** | **Não há** o ano de abertura de cada trecho em fonte oficial. Só o **total de km de ferrovia do país por ano** desde o século XIX (IBGE, Estatísticas do Século XX, a conferir) | Não desenhe linhas nascendo ano a ano; o total pode andar num contador ou num gráfico ao lado |
| **Portos** | Carga por porto, ano a ano | ANTAQ (site fora do ar em 14 dez) |
| **Trilhos (carga)** | Toneladas por ferrovia, ano a ano | ANTT, a conferir |

Proponha:
- **onde fica a linha do tempo** (faixa com ▶, como no "ranking que anda" do site) e como ela convive com as camadas;
- **o que muda no desenho** quando o ano passa: cor da situação, espessura, ponto crescendo;
- como dizer **"este dado só existe desde X"** quando uma camada tem menos anos que outra. Trilhos sem ano por trecho ficam parados, e com um aviso.

## 3. Movimento que é dado
O dono quer **as linhas se movimentando**. Regra: **o movimento precisa ser o dado, não enfeite**. Mais coisas andando onde passa mais. Propostas:
- **aviões** andando nas rotas: mais pontos onde há mais voos ou passageiros (ANAC);
- **trens** nos trilhos: mais pontos onde passa mais carga (ANTT, a conferir);
- **tráfego nas BRs**: mais pontos onde passam mais veículos por dia. Fonte a conferir: a contagem de tráfego do DNIT (Plano Nacional de Contagem de Tráfego).

Preciso que você resolva:
- **velocidade e quantidade**: o que um ponto andando representa (ex.: "cada ponto = 1.000 passageiros por dia") e onde isso fica escrito;
- **pausa**: botão de pausar sempre visível. Com "movimento reduzido" ligado no aparelho, nada anda e o mapa mostra a mesma informação parada (espessura da linha, por exemplo);
- **leveza**: tem que rodar liso num celular comum, com milhares de trechos. Diga o que você usaria para desenhar e o limite de pontos andando;
- o movimento no **Brasil inteiro** e **de perto**.

## Melhorar o mapa em geral
- O mapa de hoje mostra tudo junto e fica cheio no Brasil inteiro. Proponha **hierarquia** (o que é forte, o que é fundo) e cores que separem bem trilho, estrada e rio no claro e no escuro. Use as cores da rodada 21: `--m-trilho`, `--m-estrada`, `--m-agua`, `--m-ar`.
- **Legenda:** hoje vem em grupos por camada, embaixo do mapa. Proponha algo melhor, que também funcione no celular.
- **Camadas no celular:** hoje são botões em fila. Proponha.
- **Acessibilidade:** a lista das linhas e pontos visíveis, além do desenho, também de perto.

## Cuidados (os mesmos do tema)
- Passageiro e carga nunca somados.
- "Planejada" e "em estudo" não querem dizer que vai sair. 27,6 mil km que o mapa das BRs chama de "planejada" já existem como **estrada estadual** no traçado da BR: o site mostra esses trechos como "Estrada estadual no traçado da BR".
- Neutralidade: nenhuma obra ligada a governo, ministro ou partido.
- Nada de mapa "de aplicativo de GPS", nada de cara de IA (gradiente roxo, neon, vidro fosco, brilho). Movimento sóbrio: nada de rastro de cometa nem de explosão de partículas.
- Nada de números inventados: exemplos marcados "00,0" com o selo "exemplo". Traçados de exemplo marcados.

## Telas que preciso (claro e escuro, desktop 1440 e celular 375)
1. Mapa do Brasil inteiro, melhorado (camadas, legenda, hierarquia).
2. São Paulo aproximado, com estaduais e vicinais, nomes e o convite do 2º clique.
3. Pará aproximado (rio e pouca estrada).
4. A linha do tempo: o mesmo mapa em dois anos diferentes, e como avisa a camada sem ano.
5. O movimento: aviões e tráfego nas BRs, com a escala ("cada ponto = …") e o botão de pausar; e a versão parada (movimento reduzido).
6. Camadas e legenda no celular.
7. Uma tela pequena do **Agro** aproximado, com as regiões do estado que produzem outra coisa.
8. Uma folha de regras do mapa: o que aparece em cada nível de aproximação, espessuras, cores e limites de pontos.

## Restrições
- Nada exclusivo do Brasil nem de São Paulo: camadas, níveis de estrada, cores e textos vêm de configuração.
- Todo número com fonte, data e selo de frequência. "Sem dado" com hachura, nunca zero. "Não tem" é diferente de "sem dado".
- De preferência um código só, em JavaScript simples, com a configuração separada. O mapa é desenhado em SVG hoje. Se você achar que canvas ou WebGL é melhor para o movimento, diga por quê.

---

Quando receber, mande ao Claude o link do design no claude.ai: ele baixa os arquivos para a pasta nova `design/rodada-22-mapa-transporte/` (não precisa baixar à mão).
