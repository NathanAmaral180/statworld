# Pedido ao Claude Design: o player do site

**Use a mesma conversa da rodada 25** (O que ocupa a terra), porque ela já conhece o Planetinha. Se ela não abrir ou estiver muito longa, comece uma nova com o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Copie o texto abaixo, entre as duas linhas `---`, e cole.

Mande junto **um print** do player A, com o site rodando no seu computador: http://localhost:4321/meio-ambiente/terra

*Escrito em 20 dez 2026. O dono achou o player A "bonito, mas falta alguma pequena coisa para ser perfeito" e recusou os retoques que tentamos.*

---

**Você tem liberdade total para ser criativo.** Este pedido é um convite, não uma lista de tarefas: pode propor outra coisa e pode mandar mais versões do que eu peço. Só os **Cuidados** e as **Restrições** do fim são regra fixa.

## O contexto
O StatWorld ("Os números do mundo, explicados.") tem desenhos que andam no tempo: a pessoa aperta ▶ e vê um lugar mudar ano a ano. Cada página tinha um player diferente, quase sempre a barrinha padrão do navegador, que o dono acha muito feia. Ele quer **um player só, genérico, igual no site inteiro**.

## O que eu peço
**Seis players: um retoque e cinco novos.**

1. **O retoque.** Parta do player A (print em anexo, código abaixo). O dono achou bonito, mas sente que **falta uma pequena coisa para ficar perfeito**, e não sabe dizer o quê. Descubra e mude pouco: ele ainda precisa se reconhecer nele.
2. **Cinco novos.** Bem diferentes do A e **bem diferentes entre si**: na forma, em como mostram o tempo passando ou em como se acelera. Trocar só a cor ou o canto arredondado não conta como outro.

Para cada um dos seis:
- **um nome** e uma frase de intenção;
- **parado, andando e acelerado**, de preferência funcionando, para dar para apertar;
- **computador e celular (375)**;
- **tema claro e escuro**.

Ponha **os seis juntos numa tela só**, um embaixo do outro: o dono gosta de comparar. No fim, diga **qual você escolheria e por quê**.

## O que já tentamos e ele recusou
Não traga de volta, nem com outra roupa:
- **a barrinha padrão** do navegador, com um ▶ pequeno ao lado;
- **a fita colorida:** a linha do tempo preenchida com as cores do gráfico;
- **a régua:** um traço para cada ano e uma agulha;
- **a barra de vídeo:** a linha em cima, na largura toda, e os botões embaixo;
- retoques no A: **bolinhas** marcando as décadas na linha, **azul** na linha e no botão, e **anel de progresso** em volta do ▶ com a bola crescendo.

## O player A
Da esquerda para a direita, tudo dentro de uma barra arredondada com borda fina: ▶ num círculo preto cheio, o ano em negrito, o primeiro ano pequeno, a linha com uma bola, o último ano pequeno e o botão de velocidade. No celular, o primeiro e o último ano somem.

```html
<div class="pl" style="--p:.5">
  <button class="pl-play" aria-label="Ver os anos passando"><svg viewBox="0 0 24 24"><path d="M8 5.2v13.6c0 .8.9 1.3 1.5.8l10-6.8c.6-.4.6-1.2 0-1.6l-10-6.8c-.6-.5-1.5 0-1.5.8z"/></svg></button>
  <b>2005</b>
  <span class="pl-ponta">1985</span>
  <span class="pl-linha"><span class="pl-feito"></span><span class="pl-bola"></span></span>
  <span class="pl-ponta">2025</span>
  <button class="pl-vel" aria-label="Velocidade 1×">1×</button>
</div>
<style>
.pl { display: flex; align-items: center; gap: 14px; max-width: 680px; padding: 7px 10px 7px 7px; border: 1px solid var(--line2); border-radius: 999px; background: var(--bg); color: var(--ink); }
.pl-play { display: grid; place-items: center; width: 44px; height: 44px; border: 0; border-radius: 50%; background: var(--ink); color: var(--bg); }
.pl-play svg { width: 22px; height: 22px; fill: currentColor; }
.pl b { font-size: 20px; font-variant-numeric: tabular-nums; }
.pl-ponta { font-size: 13px; color: var(--faint); }
.pl-linha { position: relative; flex: 1; height: 44px; }
.pl-linha::before, .pl-feito { content: ''; position: absolute; top: 20px; left: 0; height: 4px; border-radius: 2px; }
.pl-linha::before { right: 0; background: var(--line2); }
.pl-feito { width: calc(var(--p) * 100%); background: var(--ink); }
.pl-bola { position: absolute; top: 14px; left: calc(var(--p) * 100%); width: 16px; height: 16px; margin-left: -8px; border-radius: 50%; background: var(--ink); box-shadow: 0 0 0 3px var(--bg); }
.pl-vel { width: 46px; height: 34px; border: 1px solid var(--line2); border-radius: 17px; background: var(--bg); font-size: 15px; font-weight: 700; }
</style>
```

## O que o player precisa fazer
- **Tocar e pausar.** A pausa fica no ponto em que está; no fim, o ▶ recomeça.
- **Dizer onde está:** o ano, o mês ou a semana.
- **Ir para qualquer ponto**, arrastando ou tocando.
- **Acelerar.** O normal é devagar, cerca de meio segundo por ano. Hoje há 1×, 2× e 4×; pode mudar o jeito de mostrar.

## Onde ele vai ser usado
O mesmo player precisa funcionar em todos estes casos:

| Onde | O que passa | Quantos |
|---|---|---|
| O que ocupa a terra | anos, de 1985 a 2025 | 41 |
| Fogo | anos, de 2003 a 2026 | 24 |
| Desmatamento | anos, de 1988 a 2026 | 39 |
| Áreas protegidas | anos, de 1934 a 2026 | 93 |
| Calendário do fogo | meses, "Janeiro" a "Dezembro" | 12 |
| O ano até agora | semanas, "sem. 1" a "sem. 52" | até 52 |

Mostre cada um dos seis com **1985 a 2025**. Para o que você escolher, mostre também com **os 12 meses**, porque "Setembro" é bem mais largo que "2005".

## Cuidados (regra fixa)
- **Neutro:** ele fica ao lado de desenhos muito coloridos, em temas bem diferentes (fogo, economia, segurança). Não pode brigar com eles nem parecer de um tema só.
- **Nada pula:** enquanto anda, o texto muda sem empurrar o resto.
- **Nada de cara de IA:** sem emoji, gradiente roxo, neon, vidro fosco ou brilho exagerado.
- **Toque:** todo botão com pelo menos 44 pixels de área de toque. No celular não existe "passar o mouse".
- **Todos conseguem usar:** funciona pelo teclado, com o foco visível, e não depende só de cor.
- **Movimento reduzido:** se o aparelho pedir menos movimento, ele anda de um ano para o outro sem deslizar.

## Restrições (regra fixa)
- **Baixo:** até uns 100 pixels de altura, porque em algumas páginas ele fica preso no alto da tela enquanto a pessoa desce.
- **Estreito:** precisa caber em 300 pixels de largura.
- Só HTML, CSS e SVG, com as cores do Design System, que já têm claro e escuro.
- Textos em português simples.

---

Quando receber, mande ao Claude o link do design. Ele baixa os arquivos para a pasta nova `design/rodada-26-player/` (não precisa baixar à mão).

*Recebido em 20 dez 2026 em `design/rodada-26-player-do-tempo/`. O dono escolheu o A1.*
