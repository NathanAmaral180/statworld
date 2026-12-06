# Ajustes da rodada 14 (para o Claude Design)

Cole o texto abaixo **na mesma conversa do Claude Design da rodada 14** (o canvas "StatWorld · Rodada 14 · Menos mapa, mais formas"), com o Design System **StatWorld** escolhido.

---

A rodada 14 ficou muito boa: a ordem frase → número → forma → cartão, a dengue "2026 contra os 5 anos anteriores", a faixa das 645 cidades, Borá com "poucos casos" e o estado aceso em tudo foram aprovados. Antes de construir no site, faça só estes ajustes, **mexendo nas mesmas telas** (não crie telas novas):

## 1. Educação · IDEB: não existe meta depois de 2021
O INEP só definiu metas do IDEB até 2021. Nada de "meta de 2025" nem "bateram a meta em 2025".
- Frase de abertura: compare com **a última meta, a de 2021**. Modelo: "Em 2025, 00 dos 27 estados já passaram da última meta do IDEB (a de 2021) nos anos iniciais. Em 2021, eram 00."
- Na régua do cartão, o tracinho vira **"última meta (2021): 00,0"**.
- Remova "Meta do país para 2025" e "Próxima edição"; no lugar, "IDEB em 2005" e "subiu 0,0 desde 2005".
- A forma "IDEB e meta" (halteres) passa a ser **"IDEB 2025 × última meta (2021)"**.
- Faça o mesmo na tela São Paulo por cidade (cidades acima da última meta).

## 2. Os cartões: mais coragem no desenho do meio
O esqueleto está certo, mas o cartão ainda parece a caixa cinza de hoje: o número é grande e o desenho do meio é pequeno, então volta "o mesmo peso para tudo".
- **Fundo do cartão branco (no escuro, o fundo da página) com borda**, não cinza. O cinza fica só para os três fatos pequenos.
- **O coração ocupa pelo menos um terço da altura do cartão.** É ele que explica o número.
- **Demografia**: use o relógio da amostra aprovada (https://statworld.nathanjulho180.workers.dev/amostras/cartao-populacao/), jeito 3 "O cartão completo": cada linha (nasce, morre, muda, total) tem **uma barra que vai enchendo** até acontecer, e o "hoje, desde a meia-noite" ao lado. Nada de reloginhos parados. Embaixo, a linha da vida com os Censos (pontos), o "hoje" pulsando e o pico.
- **Economia**: o "De cada R$ 100" vira o desenho principal, alto (barra grossa ou 100 quadradinhos), com os três valores grandes; as setas do crescimento ficam embaixo, menores.
- **Saúde**: o antes e agora do lugar contra o Brasil em destaque; a curva pequena da dengue com o ano atual por cima.
- **Educação**: a régua do IDEB alta, com o lugar, o Brasil e a última meta (2021).
- Rótulos inteiros: nada de "Quem mais cresc…" cortado; se não couber, quebre a linha.

## 3. Demografia · "Quem cresceu mais de 2010 a 2022"
Em milhões de pessoas, os estados pequenos ficam espremidos no zero. Troque por **crescimento em %** de 2010 a 2022: barras em ordem com a linha do Brasil (a forma "Barras em ordem"). A opção "Antes e agora" no seletor pode ficar, mas com cada estado na **sua própria escala** (índice 2010 = 100), não em milhões.

## 4. Celular: o cartão só sobe quando a pessoa toca
Hoje a folha abre sozinha ao carregar e cobre o gráfico. No celular, ao abrir a página **nenhum estado vem fixado**: a folha fica fechada. Ela sobe quando a pessoa toca num estado e desce no ×, ao arrastar para baixo ou ao tocar fora.

## 5. Saúde · Doenças acompanhadas
- **Tire a aba Zika** (não temos o dado). Fica Dengue · Chikungunya.
- "Mortes no ano" (dengue) pode ficar no cartão, com o selo "a puxar" até chegar o dado.

## 6. Abas iguais às do site
- São Paulo por cidade · Educação: use as 9 abas do site (Visão geral, Quem está na escola, Pública e privada, O caminho, IDEB e metas, As escolas, Professores, Gasto por aluno, Gerações).
- Economia: as 4 abas de grupo estão certas, mas mostre também a **segunda linha** de abas de cada grupo, como no site hoje (ex.: Setores → Agro, Indústria, Serviços).

## Restrições (as de sempre)
Nada de números inventados ("00,0" com selo "Exemplo"); fonte e data em todo número; "sem dado" com hachura, nunca zero; claro e escuro; computador 1440 e celular 375; respeitar "reduzir movimento".

---

Quando o Claude Design terminar, baixe os arquivos de novo para `design/rodada-14-formas/` (pode substituir os de lá) e avise o Claude.
