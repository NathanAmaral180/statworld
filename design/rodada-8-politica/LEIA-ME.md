# Rodada 8: Política e eleições (Claude Design)

- Original no claude.ai: "StatWorld · Rodada 8 · Política e eleições" (https://claude.ai/artifact/CDgXrB4e5av8rDoaw9u2Rh), recebido em 10 dez 2026. Os arquivos desta pasta foram baixados de lá.
- Pedido: `design/PEDIDO-tema-politica.md`.
- Formato `.dc.html` (runtime "DC" do Claude Design, como a rodada 14). **Para ver no computador:** copie a pasta para o scratchpad, ponha o `dc-runtime.js` do canvas como `support.js` e sirva com um servidor estático. Os mapas vêm do Design System por `/_blob/<id>` (`9e4db3b5…` = Brasil por estado, `7549b727…` = municípios de SP), no formato `{w, h, u: [[id, nome, região, caminho, [x, y]]…], r}`. Sem esses arquivos, o mapa fica em "Carregando". Dá para gerá-los a partir de `public/demografia/js/geo-br.js` e `public/saude/js/geo-mun-sp.js`.
- **Todos os números são de exemplo ("00,0", selo "Exemplo").** Os nomes também são de exemplo ("Candidato A", "Partido 1").

## Telas (canvas.json)
1. Visão geral: presidente no 2º turno, Brasil por estado (`Main`). Tem uma versão em apuração (`MainApuracao`).
2. São Paulo por município (`SaoPaulo`).
3. 1º turno com vários candidatos (`PrimeiroTurno`).
4. Um candidato só, por estado ou por cidade (`Candidato`).
5. Câmara e Senado (`Congresso`): hemiciclo das bancadas com ▲▼ contra 2022, "de onde vêm os 513 deputados" (um ponto por deputado, por estado), votos × cadeiras, Senado com quem chegou e quem continua.
6. Ficha do município: Campinas, e Borá para cidade pequena (`Municipio`). Mostra todos os cargos de 2026, a eleição anterior, as zonas, a prefeitura e a Câmara Municipal.
7. Comparecimento e abstenção, com brancos e nulos por cargo (`Comparecimento`); Perfil do eleitorado (`Eleitorado`); Comparar eleições, com o mapa de setas (`Comparar`).
8. Cores e neutralidade, a folha para o Design System (`Cores`).
9. As abas e os níveis (`Plano`). Peças: `Cabecalho`, `Mapa`, `Ficha`, `Hemiciclo`.

## Abas propostas (5 grupos)
- **Eleição 2026:** Presidente, Governador, Senado, Câmara dos Deputados, Assembleias.
- **Quem vota:** Comparecimento e abstenção, Perfil do eleitorado.
- **Ao longo do tempo:** Comparar eleições (2018 · 2022 · 2026); Comparecimento desde 1998 (em breve).
- **Candidaturas:** Gastos de campanha (só no plano, sem tela); Bens declarados (em breve).
- **Eleição municipal (2024):** Prefeitos e Vereadores.
- Níveis: Brasil por estado, estado por município e município por zona eleitoral.

## Regras de cor e neutralidade (`Cores`)
- Cada partido entra só com o **matiz** da cor oficial. A claridade e a saturação são iguais para todos, em 6 degraus, nos dois temas.
- O texto nunca vai na cor do partido.
- 2º turno: uma escala só com as duas cores (cortes +2, +10, +25 pontos) e cinza para quase empate (até 2 pontos).
- 1º turno: a cor do mais votado, com o tom pela vantagem sobre o 2º (até 5, de 5 a 15, mais de 15).
- Um candidato só: 6 tons, de até 5% a 40% ou mais.
- Duas cores parecidas (menos de 25° de diferença): as duas se afastam o mesmo tanto, e o nome vai escrito ao lado.
- Mais de 10 partidos: os menores vão para "Outros", em cinza.
- Frases de molde, sem adjetivo; ordem pelos votos; o site não classifica partidos em esquerda, centro ou direita; na apuração, selo "Em apuração" e a hora, sem projeção.

## Parecer do Claude (10 dez 2026)
**Bom:**
- A ideia do mapa do dono ficou bem resolvida nas três versões, no mapa real.
- A folha de neutralidade está muito boa.
- Hemiciclo, Câmara por estado em pontos e "de onde vieram os votos" (barras do tamanho de cada região: o mapa engana, porque estado grande pode ter pouco eleitor).
- O mapa como opção ("Mapa | Barras").
- Ficha do município com Borá, nível de zona eleitoral e configuração separada por país.

**Problemas:**
1. **Faltou toda a parte "Política entre eleições"** do pedido revisado: quem governa cada cidade (só aparece como "Prefeitos 2024"), "se a Câmara tivesse 100 lugares", votações, troca de partido, emendas, cota parlamentar, custo do Legislativo, filiados, ranking de parlamentares, ficha do parlamentar. Também **não há fotos nem logos** (nem o quadro "foto oficial" / "logo oficial"). O título e as abas ("Política e eleições", "Comparar 2018 · 2022 · 2026", "Eleição municipal 2024") seguem a 1ª versão do pedido, de 26 nov.
2. **Número grande no topo:** a frase-resposta em letra grande e "00,0%" enormes abrem a página. O dono recusou isso na Economia (6 dez).
3. **Eleições anteriores:** o pedido dizia "só 2026; anteriores em breve", mas há a aba Comparar eleições e a linha "Na eleição de 2022" nas fichas. No site, entram "em breve" até termos os dados.
4. **Gastos de campanha** está só no plano, sem tela.
5. Formato DC (React), não JavaScript simples: as telas precisam ser reescritas no site, como na rodada 14.

Complemento pedido em `design/PEDIDO-complemento-rodada-8.md` (colar na mesma conversa do Claude Design).

## Complemento recebido (10 dez 2026, mesma conversa)
Telas novas (claro, escuro, 1440 e 375): `Governa` (Quem governa cada cidade), `Cem` (Se a Câmara tivesse 100 lugares), `Parlamentares` (ranking e ficha do parlamentar), `Trabalho` (votações, troca de partido, o Congresso trabalhando), `Emendas`, `Custo` (Quanto custa o Legislativo e cota parlamentar), `Gastos` (gastos de campanha), `Abas`; `Main`, `Congresso`, `Municipio`, `Cores` e `Plano` atualizados.

Agora são **8 grupos de abas em duas famílias**: Eleições (Eleição 2026, Quem vota, Candidaturas, Eleição municipal 2024, Ao longo do tempo) e Entre eleições (Quem governa, Congresso, Dinheiro). O `Plano` diz o que cada aba mostra em cada nível.

**Parecer do Claude sobre o complemento:** todos os 5 problemas acima foram resolvidos.
- Topo: frase em texto normal e placar no tamanho da ficha.
- Fotos e logos com o quadro neutro "foto oficial" / "logo oficial", iguais para todos.
- "Comparar eleições" e "Na eleição de 2022" em breve; o mapa de setas ficou guardado.
- Tela de Gastos de campanha.
- Amapá: "resultado pendente no TSE", com hachura, e "505 de 513 cadeiras definidas".
- Ranking de parlamentares neutro: lista inteira, busca, Maiores | Menores, sem cor nem rótulo em nenhuma linha, com "o que o número não diz".
- Votações: o hemiciclo sem cor de partido (sim cheio, não contorno, abstenção hachura, ausente ponto).

**Para lembrar ao construir:**
- O grupo "Eleição municipal (2024)" e "Quem governa" precisam dos dados do TSE de 2024 (prefeitos e vereadores), que ainda não foram puxados.
- Faltam também os dados de: Câmara e Senado (parlamentares, fotos, votações, cota, presença), Portal da Transparência (emendas), Siconfi (custo das câmaras e assembleias), TSE (filiados, prestação de contas da campanha, eleitorado por perfil) e os logos dos partidos (licença a conferir).
- Continua o formato DC (React): reescrever no site como na rodada 14.
