# Rodada 8 · Política e eleições

Canvas no Claude Design: https://claude.ai/artifact/CDgXrB4e5av8rDoaw9u2Rh
Pedido original: `design/PEDIDO-tema-politica.md`.

Mesmo formato das rodadas 14 e 15 (`.dc.html` = HTML + `class Component` em JS): referência de desenho e de comportamento para reconstruir em Astro. Não é para copiar direto para o site.

## Componentes novos
- `Mapa.dc.html`: o mapa da eleição. Props: `geo` (contornos), `modo`, `valores`, `cands`, `cand`, `cortes`, `foco`, `onFoco`, `filtro` (região acesa), `tema`. Modos:
  - `dois` (2º turno): uma escala só com as duas cores; vantagem em pontos: até 2 = quase empate (cinza), 2 a 10, 10 a 25, mais de 25. Mesmos cortes dos dois lados.
  - `varios` (1º turno): cor de quem teve mais votos; tom pela vantagem sobre o 2º (até 5, 5 a 15, mais de 15).
  - `um`: um candidato só, seis tons da cor dele, cortes fixos.
  - `seq`: número comum (comparecimento), na escala azul `rampa-1…6`, nunca em cor de partido.
  - `setas`: fundo cinza e uma seta por lugar para o lado do partido que cresceu (comparar eleições).
  - Hachura = "Ainda sem resultado" / "Sem dado neste ano". A legenda vem junto.
  - No canvas, os contornos são `dados/geo/brasil-estados.json` e `dados/geo/brasil-sp-municipios.json` enxutos, enviados como arquivos do canvas. No site, usar os mesmos arquivos de `dados/geo/`.
- `Ficha.dc.html`: ficha do lugar na eleição (mesmo esqueleto do cartão: selo, lugar, candidatos com barra igual para todos, quatro fatos, eleição anterior, fonte). `folha: true` no celular.
- `Hemiciclo.dc.html`: cadeiras em semicírculo. Partidos da esquerda para a direita **na ordem do tamanho da bancada** (nunca por ideologia). `novos` = cadeiras eleitas agora (cheias); o resto só contorno (Senado). `marcas` = maioria e 3/5.
- `Cabecalho.dc.html`: o mesmo, com Política aberta. `sw.css`: o da rodada 15 com as classes novas no fim (`sw-seg`, `sw-div` barras divididas, `sw-num`, `sw-placar1`, `sw-4`, `sw-tab`, `sw-cor-linha`).

## A regra das cores (ver `Cores.dc.html`)
Cada partido entra só com o **matiz** da cor oficial. Claridade (L) e saturação (C) são fixas por degrau, iguais para todos (tabela `ESC` em `Mapa.dc.html`). Dois partidos na mesma tela com matizes a menos de 25°: os dois se afastam igualmente até 25°. Mais de 10 partidos: os menores vão para "Outros" em cinza. A cor de cada partido é calculada uma vez por eleição na configuração do país e salva.

## Telas
1. `Main.dc.html`: Presidente, 2º turno, Brasil por estado (placar, mapa com "Os dois / Só A / Só B", barras divididas, votos por região). Opção `situacao: "apuracao"` → `MainApuracao`.
2. `SaoPaulo.dc.html`: estado por cidade, no molde da rodada 5 (busca, filtro por região, lista das 645, bolinhas do tamanho do eleitorado).
3. `PrimeiroTurno.dc.html`: vários candidatos; um mapa para cada candidato na mesma escala.
4. `Candidato.dc.html`: um candidato só, por estado ou por cidade; mais forte e mais fraco; faixa.
5. `Congresso.dc.html`: Câmara (hemiciclo, bancadas, a Câmara por estado em pontos, votos × cadeiras) e Senado (54 eleitos + 27 que continuam).
6. `Municipio.dc.html`: ficha de Campinas (todos os cargos, eleição anterior, por zona eleitoral, prefeitura e Câmara Municipal de 2024). Opção `cidade: "bora"` → cidade pequena (número grande em votos, "Só o número da cidade" na zona).
7. Outras abas: `Comparecimento.dc.html`, `Eleitorado.dc.html` (pirâmide, escolaridade), `Comparar.dc.html` (mapa de setas, antes e agora).
- `Cores.dc.html`: folha das cores e das regras de neutralidade. `Plano.dc.html`: as abas em grupos × o que cada uma mostra em cada nível, e o formato da configuração do país.
- `*Escuro`, `*Cel`, `*CelEscuro`: as mesmas telas no tema escuro e na largura 375.

## Regras
- Nomes ("Candidato A", "Partido 1"), cores e números são de exemplo: "00,0" com o selo "Exemplo". Os tons dos mapas e o comprimento das barras vêm de valores fictícios só para mostrar a escala. Trocar tudo pelos dados do TSE, Câmara e Senado.
- Fatos reais usados: datas dos turnos (4 e 25 de outubro de 2026), 513 deputados com a distribuição de 2022 (mantida para 2026 pelo STF), Senado renova 54 cadeiras em 2026, regras do voto obrigatório.
- Frases de molde, sem adjetivo. Ordem sempre pelos votos ou cadeiras. Nenhum anúncio perto de placar, mapa, ficha ou gráfico.
- Nada exclusivo do Brasil: níveis, cargos, turnos, partidos e cores vêm da configuração (exemplo em `Plano.dc.html`).
- Escolhas para o Nathan confirmar: os 5 grupos de abas; a escala de 2 candidatos com "quase empate" até 2 pontos; o hemiciclo por tamanho; "Comparar eleições" por partido (não por candidato).

## Complemento (10 dez 2026): `PEDIDO-complemento-rodada-8.md`

### Ajustes no que já veio
- **Topo sem número gigante:** `.sw-frase` virou texto normal (18px; 16px no celular), `.sw-big` 36px e `.sw-num` 30px (o placar no tamanho da ficha), no fim do `sw.css`. A frase-resposta fica uma linha acima do placar.
- **Só 2026:** "Comparar eleições" e "Comparecimento desde 1998" com "Em breve" nas abas; a tela `Comparar.dc.html` ficou com o aviso e o desenho guardado. Na `Ficha`, "Na eleição de 2022" mostra "Em breve" (passe `anterior.breve: false` quando 2022 entrar). Município: "2022 · geral" e "A eleição anterior" em breve; Comparecimento: "Três eleições" em breve.
- **Fotos e logos:** classes `.sw-foto` (círculo; `g` 96, normal 48, `p` 32) e `.sw-logo` (quadro branco nos dois temas; `g` 44, normal 28, `p` 20), com `.vazio` para "sem foto"/"sem logo" (o quadro fica, a pessoa não some). Estão no placar, na ficha, nas listas, no cartão da cadeira do hemiciclo, na prefeitura e no ranking. O logo nunca é recolorido.
- **Pendente no TSE:** o `Hemiciclo` aceita `pendente: true` num grupo (hachura); a Câmara mostra "505 de 513 cadeiras definidas" e o Amapá com "Resultado pendente no TSE". O `Mapa` já mostra hachura para lugar sem resultado.
- **Abas:** componente `Abas.dc.html` com as duas famílias, **Eleições** (Eleição 2026, Quem vota, Candidaturas, Eleição municipal 2024, Ao longo do tempo) e **Entre eleições** (Quem governa, Congresso, Dinheiro). No site: `src/config/catalogo.json`.

### Peças novas ou mudadas
- `Hemiciclo`: `votos: {sim, nao, abst, aus}` por grupo desenha uma votação sem cor (sim cheia, não contorno, abstenção hachura, ausente ponto); `onCadeira` devolve a cadeira para o cartão com foto.
- `Mapa` (modo `varios`): `cortesVar` e `cabVar` trocam os cortes do tom (ex.: cadeiras do partido do prefeito na câmara: até 1/3, até a metade, maioria). Partido sem cor própria ("Outros") em cinza.

### Telas novas
10. `Governa.dc.html`: quem governa cada cidade (SP por cidade, cor do partido do prefeito e tom pelas cadeiras na câmara; Brasil por estado, partido com mais prefeituras); prefeituras e população por partido; filiados por mil eleitores.
11. `Cem.dc.html`: se a Câmara, o Senado ou a câmara da cidade tivesse 100 lugares (mulheres, idade, cor ou raça, ocupação), ao lado do lugar em 100 pessoas; câmara pequena pessoa por pessoa ("1 de 9 = 11%").
12. `Parlamentares.dc.html`: lista inteira (513 e 81) por cota, presença, propostas e emendas indicadas, com busca e "Maiores | Menores", "O que o número não diz" e a ficha com posição e médias do partido, do estado e da Casa.
13. `Trabalho.dc.html`: votação no hemiciclo e orientação das bancadas (tabela), troca de partido (posse e hoje), leis e medidas provisórias por ano, de cada 100 propostas quantas viram lei.
14. `Emendas.dc.html`: por habitante, empenhado e pago sempre separados, filtros de área, estado e partido de quem indicou, o ano crescendo mês a mês por cima dos anteriores, por partido e por área.
15. `Custo.dc.html`: assembleias por habitante, câmaras de vereadores de SP (bolinhas das 645, escala de 10 em 10), cota parlamentar por estado com o teto e "de cada R$ 100".
16. `Gastos.dc.html`: gasto declarado por voto de cada candidatura, na ordem dos votos; de onde veio o dinheiro; por partido.
- `Municipio.dc.html` ganhou "<cidade> entre eleições": câmara (lugares, mulheres), custo da câmara por habitante, emendas recebidas (empenhado e pago) e filiados; partido do prefeito com foto e logo.
- `Plano.dc.html` refeito com os 8 grupos e o que cada aba mostra em cada nível; `Cores.dc.html` ganhou fotos e logos, votações sem verde e vermelho e as regras dos rankings de pessoas.

### Fontes previstas (a conferir antes de usar)
TSE (resultados, candidaturas, prestação de contas, filiação, eleitorado), Câmara e Senado (Dados Abertos: deputados, votações, orientações, presenças, proposições, cota), Portal da Transparência (emendas), Tesouro Nacional/Siconfi (função Legislativo), IBGE (Censo 2022 e população).
