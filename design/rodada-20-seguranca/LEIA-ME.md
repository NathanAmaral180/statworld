# Rodada 20 · Segurança (Claude Design, recebida em 12 dez 2026)

- **Pedido:** `design/PEDIDO-tema-seguranca.md`.
- **Original no claude.ai:** artifact "StatWorld · Rodada 20 · Segurança" (https://claude.ai/artifact/5RN3hdMmdwiUgBidXtTiUC, privado do dono).
- **Arquivos:** `codigo/` tem os arquivos do projeto do design (`.dc.html`, `sw.css`, `canvas.json`, `ds/statworld/tokens.json`). Cada tela tem 4 arquivos: `<Tela>` (claro, 1440), `<Tela>Escuro`, `<Tela>Cel` (375) e `<Tela>CelEscuro`; os três últimos só embrulham o primeiro.
- **Como ver no computador:** igual à rodada 14. Copie `codigo/` para uma pasta temporária, ponha o `dc-runtime.js` do canvas com o nome `support.js` e abra num servidor simples. O mapa do Brasil (`MapaBR.dc.html`) vem de `/_blob/` do Design System e só carrega dentro do claude.ai. O mais fácil é abrir o link acima.
- **Todos os números são de exemplo** ("00,0", "cores sorteadas", "curvas ilustrativas"). Nada daqui vai para o site.

## Telas (páginas do canvas)
1. **Visão geral** (`Main`): homicídios por estado com "Barras em ordem | Mapa" e cartão; blocos com o que mais mata, quem morre, a mudança desde 2014 em quadrinhos por estado (linha do Brasil igual em todos) e as vagas nas prisões.
2. **O que mais mata** (`Causa`): mapa em que a cor diz a causa (homicídio, trânsito ou suicídio) e o tom diz baixa, média ou alta; barras de 100 de cada causa por estado, com a parte riscada de intenção não sabida; a mesma ideia nos 645 municípios de SP (espaço "mapa do site"). Aviso do CVV (188) no fim.
3. **Homicídios** (`Homicidios`): antes e agora com seta (círculo vazio no primeiro ano, cheio no último); ranking com o tracinho da posição antiga e ▲▼; quanto cada estado subiu ou desceu em %; pontos cruzados com outra medida ("não diz que uma causa a outra").
4. **Quem morre** (`QuemMorre`): 100 mortos ao lado de 100 moradores; as duas pirâmides; em que idade cada causa mais mata.
5. **Como e onde** (`ComoOnde`): matriz meio × lugar em quadrados que somam 100 (troca homens e mulheres); casa ou rua; onde não se sabe se foi homicídio.
6. **Contra a mulher** (`Mulheres`): barras com a parte em casa e fora; SINAN "quem agrediu" (a conferir); feminicídio do Sinesp só se a lista tiver.
7. **Crimes registrados** (`Ocorrencias`): Sinesp por estado com MG e RJ em "sem dado" e o aviso no total; o ano de 2026 se desenhando sobre a faixa dos 5 anos anteriores.
8. **Prisões e Justiça** (`Prisoes`, `Vagas`): a caixa das vagas com o excesso riscado; presos por 100 mil; provisórios; quem trabalha e estuda; Justiça "em breve" com régua do tempo.
9. **São Paulo por município** (`SaoPaulo`): faixa de cidades com busca, 10 maiores e menores, nuvem homicídio × trânsito com o tamanho pela população; "poucos casos" abaixo de um mínimo de mortes em 3 anos.
10. **SP · Crimes registrados** (`SPCrimes`): calendário de calor mês a mês; "Saúde ≠ Polícia" lado a lado (não somar); a polícia trabalhando.
11. **Ficha** de Campinas e Borá (`Ficha`, `FichaBora`): tabela cidade × estado × Brasil com a posição entre as 645; em Borá, "poucos casos" e o bloco "quem morre" escondido para não identificar pessoas.
12. **Menu** (`Menu`): as abas em grupos e a situação de cada uma em cada nível.
- Peças: `Cabecalho`, `Topo`, `Cartao`, `Barras`, `MapaBR`, `Vagas`.

## Parecer do Claude (12 dez 2026)
**O que veio bom**
- **Formas variadas, sem formato fixo,** como o dono pediu: mapa só onde a cor diz "o quê" (o que mais mata), seta de antes e agora, quadrinhos por estado, 100 × 100 quadradinhos, pirâmides lado a lado, matriz meio × lugar, caixa de vagas, calendário de calor, régua do tempo. Barras só onde comparam bem.
- **Os cuidados do pedido foram seguidos:** intenção não sabida em toda tela de homicídios; MG e RJ "sem dado" com aviso no total; "poucos casos" em cidade pequena; Borá sem o bloco "quem morre" (proteger a privacidade); "registro não é crime"; Saúde e Polícia lado a lado sem somar; "morrer em casa não quer dizer que foi o parceiro"; tom sóbrio, sem sangue nem armas.
- **Mapa real do Brasil** (malha do Design System) e, em SP, o espaço "mapa do site" para a nossa malha. Nenhum mapa de quadradinhos.
- **Sem número grande no topo das abas.** Os números grandes estão só dentro dos cartões e no quadro "Saúde ≠ Polícia".
- **Aviso do CVV (188, de graça, a qualquer hora)** perto dos suicídios: o serviço existe. O dono decide se fica.

**O que acertar ao construir**
1. **Anos:** o design usa 2014–2024 com 2024 preliminar. Nos nossos dados do SIM (Saúde) a série é 2015–2025 e o preliminar é 2025. Usar os anos que os dados tiverem; para "dez anos", puxar 2014 se o DATASUS tiver.
2. **Verde e vermelho na mudança** (Homicídios): mesmo com o aviso "só a direção", vermelho e verde julgam. Sugestão: dois tons neutros. O dono decide.
3. **Prisões:** a frase "domiciliar e tornozeleira ficam fora da conta de vagas" precisa ser conferida nas bases do SISDEPEN.
4. **Feminicídio, SINAN e Justiça** vieram "a conferir" ou "em breve", como no pedido: entram só se a fonte tiver.
5. **Limites de "poucos casos" e da média de 3 anos** vieram como "00": usar os da Saúde (média de 3 anos abaixo de 20 mil habitantes, "poucos casos" abaixo de 5 mil) ou um mínimo de mortes, a decidir com os dados reais.

## Dados a puxar (nada baixado ainda)
- SIM/DATASUS pelo `scripts/lib/tabnet.mjs`: agressões + intervenções legais, trânsito, suicídio e intenção indeterminada, por estado e pelos municípios de SP, por sexo, idade, cor ou raça, escolaridade, meio e local; série por ano.
- Sinesp (MJSP, dados abertos "Ocorrências criminais"): por estado e mês.
- SSP-SP: ocorrências por município (2022–2026) e produtividade.
- Senappen/SISDEPEN: bases semestrais por estado.
- SINAN violência (TabNet): quem agrediu e o tipo de violência.
