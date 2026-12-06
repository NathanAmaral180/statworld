# Pedido ao Claude Design: o tempo de agora (ao vivo, ano até agora, em apuração)

**Onde colar:** na **mesma conversa do canvas da rodada 14** ("StatWorld · Rodada 14 · Menos mapa, mais formas", https://claude.ai/artifact/6b97bvwVVi6iWbEivXxFyU), **depois** que o Claude Design terminar os ajustes ([PEDIDO-ajustes-rodada-14.md](PEDIDO-ajustes-rodada-14.md)). Assim ele reaproveita as formas e o cartão que já desenhou, em vez de começar do zero. Não precisa mandar print: os prints de cada página estão no Design System (seção "Telas do site hoje").

---

Rodada 15. **Reaproveite o que já está neste canvas**: o molde (frase → número → forma → cartão), a `FormaAnoAtual` (o ano atual sobre os 5 anteriores) e o `FormaCartao` com o relógio da Demografia. Crie telas novas para o que segue; não mude as telas da rodada 14.

O StatWorld quer mostrar **o tempo de agora** em cada tema: o número andando, o ano em curso se formando e o dado que ainda está chegando. Isso prende a atenção, mas precisa ser **o mais perto possível do número verdadeiro** e dizer com clareza o que é contagem oficial e o que é estimativa. Nada de contador de enfeite.

## Três tipos de "agora" (cada um com o seu selo)

1. **Ao vivo · estimativa** — o número anda por segundo. Só onde existe um ritmo real e estável: população, nascimentos, mortes, exportações, impostos, dívida. Sempre parte do **último número oficial** (com data) e anda no **ritmo do mesmo mês dos anos anteriores**, não numa média chapada do ano (ex.: exportação cresce mais na safra da soja; imposto pula em abril com o Imposto de Renda).
2. **Ano até agora · oficial** — a soma real do ano, de janeiro até o último mês ou semana publicado, desenhada **por cima dos anos anteriores** (a curva do ano atual crescendo). Selo "parcial · até <mês>".
3. **Em apuração** — o pedaço mais recente que ainda recebe registros (as últimas semanas da dengue, os 3 últimos meses das internações, os nascimentos e mortes de 2025). Desenhado diferente (tracejado ou hachurado) com "ainda chegando registros".

## Como chegar perto do número real (o método, que a tela precisa mostrar)

- **Âncora**: o contador começa no último número oficial e diz qual é ("parte de: exportações oficiais até 30/nov · Secex").
- **Ritmo**: o do mesmo mês nos anos anteriores, ajustado pelo quanto o ano atual está acima ou abaixo deles.
- **Conferência**: os dados do site são atualizados todo dia. Quando sai o número oficial novo, o contador **se acerta** e a tela mostra a diferença: "Em outubro o contador marcou 00,0 e o oficial veio 00,0: errou 0,0%". O histórico desses acertos aparece num "Como o contador acerta". Isso é o que deixa profissional: ninguém mais mostra o próprio erro.
- **Faixa**: onde o erro passado for grande, o número vem com "entre 00 e 00".
- **Sem ritmo confiável, sem contador**: o que é anual (Educação, PIB por estado, Censo) não ganha contador. Ganha "o próximo dado sai em <mês>".

## Onde cabe, tema a tema

"Temos" = já está nos dados do site e é atualizado sozinho; "a puxar" = a fonte publica, ainda não baixamos.

| Tema · aba | Ao vivo (estimativa) | Ano até agora (oficial) | Em apuração | Dados |
|---|---|---|---|---|
| Demografia · Visão geral | **População do Brasil, de cada estado e de cada cidade** (o relógio do cartão; ritmo já recalibrado: projeção do IBGE com nascimentos e mortes corrigidos pelo Registro Civil) | — | — | temos |
| Demografia · Nascimentos e mortes | Nascimentos e mortes de 2026, por segundo; "a cada minuto nascem cerca de 0 bebês" | Mês a mês sobre os anos anteriores | 2025 (preliminar) | anual temos; mês a mês a puxar |
| Economia · Comércio exterior | **Exportações e importações de 2026**, por segundo | Acumulado mês a mês contra 2025 | — | mensal temos; semanal da Secex a puxar |
| Economia · Impostos | **Impostos arrecadados em 2026**, por segundo | Arrecadação mês a mês contra anos anteriores | — | a puxar (Receita Federal, mensal) |
| Economia · Contas públicas | **Dívida do governo**, por segundo | Linha mês a mês | — | mensal temos |
| Economia · Visão geral | PIB de 2026 até agora (estimativa) | Atividade mês a mês (IBC-Br) | Último trimestre (o IBGE revisa) | a puxar (IBC-Br); SP mensal temos |
| Economia · Trabalho | — (o saldo de empregos varia muito de mês a mês: sem contador) | **Empregos com carteira criados em 2026**, mês a mês contra anos anteriores | — | último mês temos; série a puxar |
| Economia · Preços | — | **Inflação de 2026 até agora**; dólar do ano (diário) sobre os anos anteriores; cesta básica | — | temos |
| Economia · Agro | — | — | **Safra de 2026 estimada**, revista mês a mês até a colheita | a puxar (IBGE, levantamento mensal da safra) |
| Saúde · Doenças acompanhadas | — | **Dengue e chikungunya semana a semana** sobre a faixa dos 5 anos anteriores | Últimas semanas | temos (semanal) |
| Saúde · Internações | — | Internações mês a mês sobre os anos anteriores | 3 últimos meses | temos (mensal) |
| Saúde · Planos e Rede | — | Mês a mês | — | temos (mensal) |
| Educação | — (dados anuais) | — | "Próximo dado: <mês>" | anual |

Tudo isso também em **São Paulo** e na **cidade** quando o dado desce até lá (população da cidade ao vivo, dengue da cidade semana a semana, exportações da cidade no ano).

## Onde fica na página

- **Na aba**: quando a aba fala de um fluxo (exportação, imposto, população), o contador **é o número grande da frase-resposta** do molde da rodada 14 ("O Brasil já exportou US$ 000 bi em 2026"). Logo abaixo, a curva do ano atual crescendo. Nada de faixa "… hoje" no topo.
- **Uma página "Brasil agora"**: todos os contadores juntos, cada um levando à sua aba. Pode ser a porta de entrada mais "hipnótica" do site. Versões de São Paulo e da cidade ("Campinas agora").
- **Na página inicial**: um ou dois contadores girando, no máximo.

## O que preciso (claro e escuro, desktop 1440 e celular 375)

1. **O contador ao vivo** como componente: número grande que anda (sem pular nem piscar; dígitos de largura fixa), selo "ao vivo · estimativa", linha "parte de: <dado oficial> · <fonte> · <data>", "a cada minuto: 0" e o link "Como o contador acerta".
2. **O trecho em apuração** na `FormaAnoAtual` que já existe: as últimas semanas ou meses desenhados diferente (tracejado ou hachurado) com "ainda chegando registros", e o ponto "hoje".
3. **O momento da conferência**: como a tela mostra que o número oficial chegou e quanto o contador errou; e a tela "Como o contador acerta" (histórico dos erros, mês a mês).
4. **A página "Brasil agora"** (e a de São Paulo e a da cidade).
5. **"Próximo dado sai em <mês>"** para os temas anuais.

## Restrições (as de sempre)
- Nada de números inventados: textos de exemplo marcados ("00,0") com o selo "exemplo".
- Estimativa **nunca** parece contagem: selo, texto e cor diferentes. Todo número com fonte e data.
- Movimento calmo: o contador anda, mas nada pisca; respeitar "reduzir movimento" do aparelho (aí o número atualiza só a cada minuto).
- Leitor de tela lê o número a cada minuto, não a cada segundo.
- Nenhum anúncio perto de contador, gráfico ou ficha.
- Nada exclusivo do Brasil: o que cada país tem ao vivo vem de configuração.

---

Quando receber, baixe os arquivos do canvas para uma pasta nova `design/rodada-15-agora/` e avise o Claude.
