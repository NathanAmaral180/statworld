# Parecer da rodada 21 (Transporte), 14 dez 2026

## O que está bom e entra como veio
- **Não há número grande no alto.** Cada aba abre na pergunta e na forma. Os números grandes (52 px) só aparecem dentro dos cartões, como em Segurança.
- **Cada dado tem sua forma** (regra de 12 dez):
  - mapa de linhas e pontos onde o lugar é a história (trilhos, portos, rotas);
  - fitas das BRs em pedaços de 10 km;
  - pontos cruzados carros × motos;
  - halteres, o ano se desenhando, 100 quadradinhos, anéis de distância.
- **Cuidados do pedido respeitados:**
  - carga e passageiros nunca somados;
  - projetos sem datas;
  - concessionárias pelo nome oficial, sem logo e sem nota;
  - PRF e Saúde lado a lado, nunca somados;
  - "não tem" é diferente de "sem dado";
  - "poucos casos" em cidade pequena, com o total ao lado da taxa;
  - estações de trem "a conferir";
  - o caminho da soja não é desenhado sem fonte.
- **Regras do mapa** prontas para construir: ordem das camadas, estrada (faixa) × trilho (linha fina), uma concessão acesa por vez, toque de 60 px com a lista "O que está aqui", nomes por zoom, lista para leitor de tela.
- **Cores novas:** trilho, água, ar e estrada, com versão clara e escura. Entram no `global.css` e no Design System.
- **Campinas e Borá** como molde, com a ficha de Borá explicando os "não tem".

## O que muda porque já temos mais dados do que o design imaginava
O design foi feito antes de os dados serem baixados. Por isso:
- **Rodovias federais:** o design diz "traçado a baixar", mas já temos o SNV 2023 (`dados/infraestrutura/brasil-rodovias.json`). As BRs entram como linhas pela situação já na primeira versão. A camada "Estradas federais" do celular fica ligável, e os pedaços das fitas viram trechos no mapa.
- **Rios:** o design diz "em breve", mas já temos o traçado das hidrovias. Entram como linhas no mapa dos portos. A carga pelos rios continua "em breve" (é da ANTAQ).
- **Frota:**
  - A edição é conhecida: outubro de 2026, e o selo "edição a conferir" sai.
  - "Motos desde 2010" vira **desde 2016**. É o dezembro mais antigo que a Senatran publica na mesma planilha.
  - "De cada 100 veículos" usa os grupos do nosso arquivo: carros, motos, caminhões, ônibus, reboques e outros.
- **Aeroportos:**
  - Os passageiros e a carga por mês já vão até outubro de 2026.
  - As rotas guardam hoje só os **15 destinos mais voados** de cada aeroporto. Para o mapa de arcos e o número "destinos com voo direto", o script da ANAC vai passar a guardar todas as rotas do aeroporto (ajuste pequeno).
  - Os aeroportos no mapa vêm da base de aeródromos do Ministério. O código ICAO liga cada um aos passageiros da ANAC.
- **Acidentes (PRF):** o design pede exatamente o que o arquivo já tem:
  - trechos de 10 km de 2021 a 2025;
  - dia × hora;
  - causas e tipos;
  - acumulado de 2026 até outubro;
  - mortos por município.

## O que fica de fora ou "em breve" por enquanto
- **Portos (carga):** depende da ANTAQ, cujo site deu erro todas as vezes em 14 dez. Os **pontos** dos portos já temos (tipo, empresa, cidade). Até a ANTAQ voltar, a aba Portos abre com o mapa dos portos por tipo e as hidrovias, e a carga fica "em breve". Na Visão geral, o bloco "O que cada porto leva?" sai até lá.
- **Carga nos trilhos (ANTT):** ainda não baixada. O bloco fica "em breve" e baixamos antes de construir a aba Trilhos.
- **Grande Porto Alegre:** o próprio design marcou "em breve".
- **"Usar minha localização"** em Perto de você: a conta é feita no próprio aparelho e nada é enviado. Pode entrar, mas fica para o fim (o resto da aba funciona escolhendo a cidade).
- **O caminho da soja:** "a conferir", como o design propôs.

## Ordem sugerida para construir
1. Peças comuns: mapa de linhas e pontos (`MapaTr`), as cores `--m-*`, camadas e toque.
2. Visão geral (`/transporte`).
3. Estradas e acidentes.
4. Trilhos e o zoom de Campinas.
5. Aeroportos.
6. Frota.
7. Portos (só o mapa).
8. Páginas de São Paulo e a ficha de Campinas e Borá.
9. Perto de você.

## O que foi construído (14 dez 2026)
- Passos 1 a 3 da ordem acima: mapa de linhas e pontos com as cores do design, Visão geral e Estradas e acidentes.
- Ajustes feitos na construção:
  - As estradas ficam por baixo dos trilhos e mais claras, para o trilho continuar sendo o assunto da Visão geral.
  - 27,6 mil km que o SNV chama de "planejada" já são estrada estadual por cima da BR: aparecem como "Estrada estadual no traçado da BR".
  - Aeroportos com o nome da cidade e o apelido ("São Paulo (Congonhas)"), da lista da ANAC.
  - A legenda do mapa vem em grupos por camada e some junto com a camada desligada.
- Ainda não: zoom de Campinas, concessões, arcos das rotas, portos com carga, Frota, Perto de você, SP e ficha da cidade.
