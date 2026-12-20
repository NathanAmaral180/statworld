# Player do tempo · todas as propostas

Um player só, igual no site inteiro, para os desenhos que andam no tempo: a pessoa aperta ▶ e vê um lugar mudar ano a ano (ou mês a mês, semana a semana).

Este pacote guarda **todas** as propostas feitas no Claude Design em 20 de dezembro de 2026: 6 na rodada 1 e 5 na rodada 2. Cada uma tem sua ficha abaixo, e o código de referência está na pasta `codigo/`.

---

## Para o Claude Code: leia isto primeiro

**Opção escolhida para construir:** `A1` (dono, 20 dez 2026). Construída em `src/componentes/player/`. Dos outros modelos ele disse: "gostei de outros modelos, talvez usar no futuro"; para bem mais tarde, quer pensar em players temáticos.

- Construa **só a opção escrita acima**. As outras são histórico: não misture partes de uma com outra, a não ser que o Nathan peça.
- Se a linha acima estiver vazia, **pergunte qual opção construir** antes de começar.
- Faça **um componente só**, genérico, e troque por ele os players de todas as páginas da tabela "Onde ele é usado".
- Use os tokens do Design System StatWorld (`bg`, `surf`, `ink`, `sub`, `faint`, `accent`, `line2`). Não crie cores novas. Claro e escuro vêm dos tokens.
- Os arquivos em `codigo/` são do formato de canvas do Claude Design (`.dc.html`). Use-os para ler medidas, estrutura e lógica, **não** para copiar como estão. O que é só da vitrine está listado em "O que é só da vitrine".

---

## Regras de todos (valem para qualquer opção)

### O que o player faz
- **Tocar e pausar.** A pausa fica no ponto em que está. No fim, ele **para** no último passo, e o ▶ recomeça do começo.
- **Dizer onde está:** o ano, o mês ou a semana atual, sempre visível.
- **Ir para qualquer ponto**, arrastando ou tocando na linha.
- **Acelerar:** 1×, 2× e 4×. O normal (1×) é **meio segundo por passo**.

### Onde ele é usado

| Onde | O que passa | Quantos |
|---|---|---|
| O que ocupa a terra | anos, de 1985 a 2025 | 41 |
| Fogo | anos, de 2003 a 2026 | 24 |
| Desmatamento | anos, de 1988 a 2026 | 39 |
| Áreas protegidas | anos, de 1934 a 2026 | 93 |
| Calendário do fogo | meses, "Janeiro" a "Dezembro" | 12 |
| O ano até agora | semanas, "sem. 1" a "sem. 52" | até 52 |

O componente recebe a **lista de rótulos** (textos) e não sabe se são anos, meses ou semanas. Nada específico de uma página dentro dele.

### Cuidados (regra fixa)
- **Neutro:** fica ao lado de desenhos muito coloridos (fogo, economia, segurança). Só tons neutros; `accent` só no foco do teclado.
- **Nada pula:** enquanto anda, o texto muda sem empurrar o resto. O espaço do rótulo é sempre o do **rótulo mais longo da lista** ("Fevereiro" nos meses). Números com `font-variant-numeric: tabular-nums`.
- **Nada de cara de IA:** sem emoji, gradiente roxo, neon, vidro fosco ou brilho exagerado.
- **Toque:** todo botão e a linha com pelo menos **44 × 44 px de área de toque**. Se o desenho for menor (32 px), a área invisível passa um pouco da borda. No celular não existe "passar o mouse": nada pode depender dele.
- **Todos conseguem usar:** funciona pelo teclado (Tab, setas, Home, End, Espaço, Enter), com foco visível de 2 px em `accent`, e não depende só de cor.
- **Movimento reduzido:** se o aparelho pedir menos movimento (`prefers-reduced-motion: reduce`), ele anda de um passo para o outro sem deslizar e sem animações de transição.

### Restrições (regra fixa)
- **Baixo:** até uns 100 px de altura (em algumas páginas fica preso no alto da tela).
- **Estreito:** precisa caber em **300 px** de largura.
- Só HTML, CSS e SVG. Textos em português simples.

### Como funciona por dentro (todas as opções)
- O tempo é um número contínuo `t`, de `0` até `n − 1` (`n` = quantidade de rótulos).
- Andando: `t += segundos × 2 × velocidade` (2 passos por segundo em 1×, ou seja, meio segundo por passo).
- O rótulo mostrado é `rótulos[floor(t)]`. A bola desliza de forma contínua, na posição `t / (n − 1)`.
- Com movimento reduzido, a posição usa `floor(t)`: pula de passo em passo.
- Ao chegar em `n − 1`: para. Apertar ▶ no fim volta `t` para `0` e toca.
- **A linha é um `<input type="range">` de verdade** (min 0, max n − 1, passo 1), transparente, por cima do desenho. Assim teclado, toque e leitor de tela funcionam sem código extra. Ele é 8 px mais largo de cada lado (o polegar invisível tem 16 px) para a posição bater com o desenho. Use `aria-valuetext` com o rótulo atual ("2005", "Setembro").
- O foco do range acende o contorno da bola (ou da etiqueta): `.trilho:has(input:focus-visible) .bola { outline: 2px solid var(--accent) }`.
- **Reservar espaço do rótulo:** duas camadas na mesma célula de grid, o rótulo atual e o rótulo mais longo com `visibility: hidden`.
- **Celular:** a troca de layout deve vir da **largura do próprio player** (container query, por exemplo abaixo de 480 px), não da largura da tela.
- Botão ▶ / ❚❚: `aria-label` muda entre "Ver o tempo passando", "Pausar" e, no fim, "Ver de novo desde o começo".
- Botão de velocidade: `aria-label` "Velocidade 1×. Toque para mudar" (e assim por diante).

### O que é só da vitrine (não levar para o site)
- Nos quadros do canvas, os players que andam **recomeçam sozinhos** no fim, para dar para ver. No site, param.
- Os quadros mostram 12 cópias (claro e escuro, computador e celular, parado, andando e acelerado). No site é um componente só.
- A largura de celular vem de uma marcação (`narrow`) na vitrine. No site, use container query.

---

## Rodada 1

### A′ · Cápsula, retocada
*O player A, com as duas pontas iguais.*
Arquivo: `codigo/Main.dc.html`

- **Forma:** cápsula com borda fina `line2`, `border-radius: 999px`, `padding: 7px`. Altura total **58 px**. Espaço entre as peças 14 px (10 px no celular).
- **Da esquerda para a direita:** ▶ (círculo 44 px, fundo `ink`, ícone 22 px em `bg`) · ano (20 px, negrito; 18 px no celular) · primeiro ano (13 px, `faint`) · linha · último ano (13 px, `faint`) · velocidade.
- **Linha:** 4 px, fundo `line2`, parte feita em `ink`, bola de 16 px em `ink` com anel de 3 px na cor `bg`.
- **Velocidade:** círculo 44 px, fundo `surf`, **sem borda**, texto 15 px negrito; cada toque troca 1× → 2× → 4×.
- **O que mudou em relação ao A:** o botão de velocidade tinha 34 px e borda própria; ficou do tamanho do ▶ e à mesma distância da borda.
- **Celular:** o primeiro e o último ano somem.
- **Ponto fraco:** o 1985 e o 2025 ficam encostados no ano atual (o Nathan não gostou dessa posição; veja a rodada 2). Com meses em 300 px, a linha fica com uns 55 px.

### B · Etiqueta
*O ano anda pendurado no ponto da linha: o olho não precisa ir e voltar.*
Arquivo: `codigo/B-Etiqueta.dc.html`

- **Forma:** sem moldura. ▶ (44 px, `ink`) e, ao lado, o trilho com 68 px de altura.
- **Etiqueta:** pílula de 28 px de altura, fundo `ink`, texto `bg` 15 px negrito. Fica em `left: p%` com `transform: translateX(-p%)`: no começo encosta à esquerda, no fim à direita, nunca sai da linha. Uma haste de 2 px liga a etiqueta a um ponto de 10 px na linha (posição exata).
- **Linha:** 2 px (`line2`, feito em `ink`). Primeiro e último ano em 12 px `faint`, embaixo das pontas.
- **Velocidade:** as três à vista, lado a lado (botões de 44 px dentro de um fundo `surf`, raio 12). A atual tem fundo `bg`, borda `line2` e negrito. Use `aria-pressed`. É o padrão do seletor de medida do site.
- **Celular:** a velocidade vira um botão só, que troca a cada toque.
- **Ponto fraco:** com "Fevereiro" numa tela estreita, a etiqueta ocupa boa parte da linha.

### C · Rolo
*Mostra o ano e os vizinhos, como um rolo de calendário que gira.*
Arquivo: `codigo/C-Rolo.dc.html`

- **Forma:** caixa `surf`, raio 14, `padding: 6px`. Altura **96 px** (a mais alta).
- **▶:** círculo de 44 px com contorno `line2` e fundo `bg`.
- **Janela de anos:** 44 px de altura, `overflow: hidden`. Cada ano é posicionado em `left: calc(50% + (i − t) × L)`, com `L = max(64, letras × 10 + 22)` px. O tamanho vai de 20 px (atual, negrito, `ink`) a 15 px; ±1 em `sub`, ±2 em `faint`, depois some. Tocar num vizinho leva até ele (botões com `tabindex="-1"`; o teclado usa a linha).
- **Linha:** 2 px fina embaixo da janela, com ponto de 10 px; o range transparente fica sobre ela (44 px de área).
- **Velocidade:** botão de 44 px com setas: › (1×), ›› (2×), ››› (4×).
- **Celular:** só os vizinhos imediatos (±1) aparecem.

### D · Placar
*Pequeno para ficar preso no alto da tela; os números rolam como num placar.*
Arquivo: `codigo/D-Placar.dc.html`

- **Forma:** caixa `bg`, borda `line2`, raio 14, `padding: 6px`. Altura **58 px**.
- **Da esquerda para a direita:** ▶ (quadrado 44 px, raio 10, `ink`) · ‹ (44 px, sem fundo) · número · › · espaço · "de 1985 a 2025" (13 px `faint`) · velocidade.
- **Número:** 28 px negrito (24 px no celular). Cada algarismo é uma coluna de 0 a 9 com `translateY(−d em)` e transição de 0,3 s dividida pela velocidade: **só os algarismos que mudam giram**. Letras trocam sem girar ("sem. " fica, só o número gira).
- Embaixo do número, uma barrinha de 3 px mostra a posição no todo. O range transparente cobre o número e a barrinha: arrastar sobre o número leva a qualquer ano.
- **Velocidade:** em palavras, Devagar / Rápido / Muito rápido. O botão (44 px de altura, borda `line2`, raio 10) reserva o espaço de "Muito rápido".
- **Celular:** somem ‹, › e "de 1985 a 2025".

### E · Barra cheia
*A barra inteira é o controle: fácil de acertar com o dedo.*
Arquivo: `codigo/E-Barra-cheia.dc.html`

- **Forma:** ▶ (44 px) · barra (44 px de altura, raio 22, fundo `surf`, borda `line2`) · marchas (44 px).
- **Enchimento:** em `sub` (cinza neutro, **nunca** as cores do gráfico). Feito com uma camada por cima, `clip-path: inset(0 (100 − p)% 0 0)`, que repete o texto na cor `bg`: o texto muda de cor onde a parte cheia passa. Um tracinho de 2 px na cor `bg` marca a ponta.
- **Texto dentro:** ano 17 px negrito à esquerda; "1985 a 2025" 13 px à direita (some no celular).
- **Velocidade:** marchas, três barrinhas que ficam cheias ou só com contorno (1, 2 ou 3 cheias).
- **Cuidado:** lembra a "fita colorida" já recusada. Só vale se ficar neutra.

### F · Segure
*Anda devagar; para correr, segure o botão, como quem avança uma fita.*
Arquivo: `codigo/F-Segure.dc.html`

- **Forma:** cartão `surf`, raio 16, `padding: 10px`. Altura **72 px**.
- **Da esquerda para a direita:** ▶ (52 px, `ink`) · coluna com o ano (22 px negrito) + "de 1985 a 2025" (13 px `faint`) em cima e a linha (4 px, bola 12 px) embaixo · dica "Segure para acelerar" (13 px `sub`) · botão » (44 px, contorno `line2`).
- **Velocidade:** enquanto o » está pressionado (dedo, mouse, ou Espaço/Enter pelo teclado), vai a 4×; soltou, volta a 1× e continua andando. Se estava parado, segurar já começa a andar. Use `pointerdown`, `pointerup`, `pointerleave`, `pointercancel`, `keydown` e `keyup`; bloqueie o menu do toque longo (`contextmenu`, `-webkit-touch-callout: none`, `touch-action: none`). Pressionado, o botão fica com fundo `ink`. Um "4×" discreto aparece no canto (com `visibility`, para não empurrar nada).
- **Celular:** somem o período e a dica.
- **Ponto fraco:** segurar é mais difícil para algumas pessoas.

---

## Rodada 2 · o A mais fino, com as pontas em outro lugar

Pedido do Nathan: não gostou da posição do 1985 e do 2025 no A′, e quer o player mais fino, porque o site tem muito conteúdo.

### Base comum de A1 a A4
- Cápsula com borda `line2`, raio 999, `padding: 3px`. Altura **40 px** (o A′ tem 58).
- Espaço entre as peças 12 px (8 px no celular).
- ▶: círculo de **32 px** de desenho, fundo `ink`, ícone 16 px.
- Ano: 16 px negrito.
- Trilho com 32 px de altura; linha de 3 px; bola de 12 px com anel de 2 px na cor `bg`.
- Velocidade: círculo de 32 px, fundo `surf`, sem borda, 13 px negrito, troca 1× → 2× → 4×.
- **Área de toque de 44 px:** nos botões, um `::before` invisível com `inset: -6px`; na linha, o range com `top: -6px; height: 44px`.

### A1 · Pontas embaixo da linha
*O 1985 e o 2025 saem do caminho e ficam pequenos, embaixo das pontas da linha.*
Arquivo: `codigo/A1-Pontas-embaixo.dc.html`
- A linha sobe para 9 px do topo do trilho; as pontas ficam embaixo dela, em 12 px `faint`, a partir de 16 px.
- No celular continuam, porque não ocupam largura.

### A2 · Pontas junto do ano
*O ano e o período ficam juntos à esquerda; a linha fica livre de ponta a ponta.*
Arquivo: `codigo/A2-Pontas-junto-do-ano.dc.html`
- Logo depois do ano, em 12 px `faint`: "de 1985 a 2025". No celular: "1985–2025".
- Linha centralizada (14 px do topo do trilho).
- **Com meses no celular**, o período fica longo ("Janeiro–Dezembro"): nesse caso, esconda o período (fica igual à A4).

### A3 · Pontas só quando você mexe
*Parado ou andando, só o ano aparece. Ao tocar ou arrastar a linha, o 1985 e o 2025 surgem nas pontas.*
Arquivo: `codigo/A3-Pontas-quando-mexe.dc.html`
- Linha a 18 px do topo do trilho; pontas em 12 px `faint`, **em cima** das pontas da linha, com `opacity: 0`.
- Aparecem (transição de 0,15 s) com `:hover` na linha, `:active` no range (dedo ou mouse pressionado) e `:focus-visible` no range (teclado). Não empurram nada.
- Com movimento reduzido, aparecem sem transição.

### A4 · Sem pontas
*Só o ano e a linha. O período já está no título do gráfico, então não se repete aqui.*
Arquivo: `codigo/A4-Sem-pontas.dc.html`
- Nenhum 1985 ou 2025 dentro do player.
- O leitor de tela ouve o período no `aria-label` da linha: "Escolher o ano, de 1985 a 2025".
- **Condição:** o título de cada gráfico precisa dizer o período.

### A5 · Solto, sem cápsula
*O mais fino: 32 px, sem borda em volta, solto na página.*
Arquivo: `codigo/A5-Solto.dc.html`
- Igual ao A1, mas **sem a cápsula** (sem borda, sem fundo, sem padding). Altura **32 px**.
- Áreas de toque continuam com 44 px.

---

## Já recusados: não trazer de volta, nem com outra roupa
- A barrinha padrão do navegador, com um ▶ pequeno ao lado.
- A fita colorida: a linha do tempo preenchida com as cores do gráfico.
- A régua: um traço para cada ano e uma agulha.
- A barra de vídeo: a linha em cima, na largura toda, e os botões embaixo.
- Retoques no A: bolinhas marcando as décadas, azul na linha e no botão, anel de progresso em volta do ▶ com a bola crescendo.
- No A′: o 1985 e o 2025 encostados no ano atual (rodada 2).

---

## Conferir antes de dar como pronto
- [ ] Um componente só, usado nas 6 páginas da tabela.
- [ ] Toca, pausa no ponto, para no fim, ▶ recomeça do começo.
- [ ] Meio segundo por passo em 1×; 2× e 4× funcionam.
- [ ] Arrastar e tocar na linha levam ao ponto certo, no computador e no celular.
- [ ] Teclado: Tab chega em tudo, setas andam um passo, Home e End vão às pontas, foco visível em `accent`.
- [ ] Nada pula quando o rótulo muda ("Setembro" → "Outubro", "sem. 9" → "sem. 10").
- [ ] Cabe em 300 px; no celular, as peças que somem somem.
- [ ] Toda área de toque tem pelo menos 44 × 44 px.
- [ ] Com "reduzir movimento" ligado, pula de passo em passo, sem deslizar.
- [ ] Claro e escuro só com os tokens.
- [ ] Altura dentro do limite (até uns 100 px).
