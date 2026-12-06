# Rodada 15 · O tempo de agora

Canvas no Claude Design (o mesmo da rodada 14, páginas "15 · …"): https://claude.ai/artifact/6b97bvwVVi6iWbEivXxFyU
Pedido original: `design/PEDIDO-ao-vivo-e-ano-atual.md`.

Mesmo formato da rodada 14 (`.dc.html` = HTML + `class Component` em JS): referência de desenho e comportamento para reconstruir em Astro. As telas da rodada 14 não mudaram.

## Os três tipos de "agora" (classes em `sw.css`)
- **Ao vivo · estimativa**: `.sw-selo-vivo` (borda tracejada azul de dado, ponto parado, nada pisca), número em `.sw-est` (cor `rampa-5`) com "≈" na frente.
- **Ano até agora · oficial**: `.sw-selo-parcial` ("Parcial · até <mês>"), número na cor de texto, borda inteira.
- **Em apuração**: `.sw-selo-apura` (pontilhado + hachura). No gráfico: o trecho final pontilhado sobre hachura, "ainda chegando registros" e a linha "hoje".

## Componentes
- `FormaContador.dc.html`: o contador ao vivo. Props: `rotulo`, `prefixo`, `sufixo`, `digitos` (largura fixa: o número tem sempre o mesmo comprimento, com zeros à esquerda, e `tabular-nums`), `ritmo` (unidades por segundo), `ancora` ("parte de: …"), `porMinuto`, `faixa` ("entre 00 e 00" quando o erro passado foi grande), `tamanho` (`grande` = número da frase-resposta; `medio`; `pequeno` = grade do "Brasil agora"), `cartao`, `puxar` (selo "A puxar"), `ir` (link para a aba). Anda a cada segundo; com `prefers-reduced-motion`, a cada minuto. O número visível é `aria-hidden`; o leitor de tela ouve um `aria-live` que muda só a cada minuto.
  - No protótipo o contador começa em zero (não há números reais aqui). No site ele começa na **âncora** (último oficial) e anda no **ritmo do mesmo mês dos anos anteriores**, ajustado pelo quanto o ano atual está acima ou abaixo deles.
- `FormaAnoAtual.dc.html` (atualizada, compatível com a rodada 14): novas props `modo` (`semanal` | `mensal` | `acumulado`), `apuracao` (quantas semanas ou meses finais ainda recebem registros), `valor` e `eixo` (rótulos). Sem essas props, desenha igual à rodada 14.
- `FormaConferencia.dc.html`: o momento em que sai o oficial: "o contador marcou ≈ 00 / o oficial veio 00 / errou 0,0%", e o contador se acertando (passa a partir do oficial novo).
- `FormaProximoDado.dc.html`: para os temas anuais, "O próximo dado sai em <mês>", com a régua dos 12 meses e o último dado. Sem contador.

## Telas
- `Pecas.dc.html`: as peças do agora (folha para o Design System).
- `Agora.dc.html`: a página "Brasil agora". A opção `lugar` (`brasil` | `sp` | `campinas`) gera "São Paulo agora" e "Campinas agora" (`AgoraSP`, `AgoraCampinas`, `AgoraCampinasCel`). O que não desce até o lugar aparece num aviso "Só existe para o país".
- `Comercio.dc.html`: Economia · Comércio exterior no molde da rodada 14 com o contador como número grande da frase-resposta, a conferência ao lado e a soma do ano (acumulado mês a mês) por cima dos anos anteriores.
- `Acerta.dc.html`: "Como o contador acerta": o método (âncora, ritmo, conferência, faixa, sem ritmo = sem contador), o erro de cada mês com a faixa de erro comum, por contador (exportações, população, impostos, dívida), e a tabela mês a mês.
- `*Escuro`, `*Cel`, `*CelEscuro`: as mesmas telas no tema escuro e na largura 375.

## Regras
- Tudo com "00,0" e selo "Exemplo": trocar pelos dados do site. Âncoras e fontes estão escritas como devem aparecer, com datas "00".
- Impostos (Receita Federal) e o levantamento mensal da safra estão marcados "A puxar".
- Nada exclusivo do Brasil: a lista de contadores de cada lugar vem de configuração (ver `LUG` em `Agora.dc.html`).
- `sw.css` e `Cabecalho.dc.html` são as mesmas da rodada 14, com as classes novas no fim do `sw.css`.
