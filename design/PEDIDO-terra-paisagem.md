# Pedido ao Claude Design: O que ocupa a terra, sem quadrados

**Use a mesma conversa da rodada 24** (Meio ambiente), porque ela já conhece o tema. Se ela não abrir ou estiver muito longa, comece uma nova com o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Copie o texto abaixo, entre as duas linhas `---`, e cole.

Mande junto **dois prints** da amostra, com o site rodando no seu computador (http://localhost:4321/amostras/terra-formas): o primeiro desenho, sem nada escrito, com **Brasil** e depois com **Campinas**. Eles mostram a paisagem que o dono gostou.

*Escrito em 20 dez 2026. O dono gostou da paisagem ("ficou lindo, mas o ruim é os nomes embaixo") e recusou as outras tentativas de mostrar os nomes.*

---

**Você tem liberdade total para ser criativo.** Este pedido é um convite, não uma lista de tarefas:
- a paisagem é o ponto de partida porque o dono gostou dela. Redesenhe como quiser;
- se tiver uma ideia melhor que a paisagem, proponha também;
- mande mais de uma versão, bem diferentes entre si.

Só os **Cuidados** e as **Restrições** do fim são regra fixa.

## O contexto
O StatWorld ("Os números do mundo, explicados.") tem o tema **Meio ambiente e clima**. A sua rodada 24 foi aprovada e talvez seja a mais bonita do site. Falta acertar uma aba: **O que ocupa a terra** (telas 2A e 2B daquela rodada).

Ela responde a uma pergunta: **de toda a terra deste lugar, quanto é floresta, pasto, lavoura, cidade… e como isso mudou de 1985 a 2025?** Vale para o Brasil, os estados e cada cidade, com um ▶ que passa os 41 anos.

A versão atual usa 100 quadrados coloridos. O dono **não gosta de quadradinhos**, nem aqui nem no resto do site.

## O que ele gostou
Uma **paisagem**: uma faixa deitada em que cada uso da terra vira um trecho com a sua silhueta (árvores, savana, capim, água, cerca, broto, planta, pinheiro, prédio). **A largura do trecho é a parte que ele ocupa.** No ▶, a mata encolhe, a lavoura avança, os prédios crescem. Os prints em anexo mostram como está hoje. As silhuetas são simples, feitas em código: podem ficar muito melhores.

## O problema a resolver
**Como a pessoa entende o que é cada trecho e quanto ele ocupa, sem estragar o desenho?**

Já tentamos e ele recusou:
1. **Nome e número embaixo** de cada trecho, com os estreitos numa linha de texto.
2. **Nomes no céu**, em até três alturas, com um fio até cada trecho: encheu e poluiu o desenho.
3. **Uma frase em cima** que muda quando se passa o mouse ou o dedo.
4. **Nome dentro do chão**, na faixa de terra.
5. **Nome solto** logo acima da silhueta, só onde cabe.

Não traga essas cinco de volta com outra roupa. Talvez o caminho seja mudar a própria paisagem para ela se explicar melhor, e não achar outro canto para o texto.

## O que torna difícil
- **Trechos muito finos:** no Brasil, Cidade é 0,5 de cada 100. Em 1.180 pixels, dá uns 6; no celular, menos de 2.
- **Um trecho que toma tudo:** no Amazonas, a floresta é 93 de cada 100.
- **Até 10 usos** no mesmo desenho, e a ordem deles não muda com o ano.
- **Tudo se mexe:** com o ▶, as larguras mudam 41 vezes em poucos segundos. O nome não pode pular nem piscar.

## O que eu peço
**Pelo menos 3 versões, bem diferentes entre si.** Para cada uma:
- **um nome** e uma frase de intenção;
- **computador (1440):** Brasil em 2025 e Campinas em 2025;
- **celular (375):** São Paulo em 2025;
- **o caso difícil:** Amazonas em 2025;
- **o tempo:** São Paulo em 1985, 2005 e 2025, ou uma animação curta, mostrando o que acontece com os nomes enquanto anda;
- **tema claro e escuro**, pelo menos numa das telas;
- **o toque:** o que acontece ao passar o mouse ou o dedo, se acontecer algo. No celular não existe "passar o mouse", então o essencial precisa aparecer sem tocar.

Se puder, mande as silhuetas em **SVG**, uma por uso, que se repitam de lado sem emenda aparente.

No fim, diga **qual você escolheria e por quê**. E responda numa linha: a mesma ideia serviria para outros "de cada 100" do site, como gastos do governo ou vereadores por partido, ou cada assunto pede a sua forma?

## Os números de verdade
Quanto cada uso ocupa de cada 100 partes do lugar. Fonte: MapBiomas, Coleção 11 (1985 a 2025). Nas cidades, os números já vêm arredondados para inteiros.

| Lugar e ano | Floresta | Savana | Campo e brejo | Água | Pasto | Pasto ou lavoura | Lavoura | Mata plantada | Cidade | Outros |
|---|---|---|---|---|---|---|---|---|---|---|
| Brasil, 1985 | 54,9 | 18,1 | 6,5 | 2,5 | 12,2 | 3,0 | 2,2 | 0,2 | 0,2 | 0,2 |
| Brasil, 2005 | 49,4 | 14,8 | 6,1 | 2,3 | 19,3 | 2,1 | 5,0 | 0,6 | 0,4 | 0,2 |
| Brasil, 2025 | 46,9 | 12,6 | 5,4 | 2,3 | 19,5 | 3,7 | 7,8 | 1,2 | 0,5 | 0,2 |
| São Paulo, 1985 | 20,9 | 0,4 | 2,2 | 2,3 | 49,6 | 12,2 | 9,3 | 1,2 | 1,5 | 0,3 |
| São Paulo, 2005 | 19,2 | 0,2 | 2,1 | 2,6 | 36,8 | 11,1 | 23,1 | 2,4 | 2,6 | 0,1 |
| São Paulo, 2025 | 19,7 | 0,1 | 1,7 | 2,5 | 20,2 | 13,3 | 34,6 | 4,5 | 3,4 | 0,1 |
| Mato Grosso, 1985 | 58,0 | 22,9 | 8,7 | 1,9 | 5,0 | 1,6 | 1,6 | 0,0 | 0,1 | 0,2 |
| Mato Grosso, 2005 | 44,1 | 14,2 | 8,8 | 1,2 | 21,6 | 1,7 | 8,1 | 0,0 | 0,1 | 0,2 |
| Mato Grosso, 2025 | 40,5 | 12,1 | 8,1 | 1,0 | 20,7 | 2,9 | 14,2 | 0,2 | 0,2 | 0,2 |
| Rio Grande do Sul, 1985 | 17,8 | 0,0 | 42,1 | 6,8 | 3,7 | 7,2 | 20,5 | 0,4 | 0,5 | 0,9 |
| Rio Grande do Sul, 2005 | 17,6 | 0,0 | 33,7 | 6,9 | 2,9 | 8,7 | 26,6 | 2,0 | 0,8 | 0,8 |
| Rio Grande do Sul, 2025 | 17,6 | 0,0 | 24,9 | 7,0 | 2,1 | 11,7 | 30,8 | 4,1 | 1,0 | 0,7 |
| Amazonas, 1985 | 95,0 | 0,1 | 1,6 | 3,1 | 0,1 | 0,1 | 0,0 | 0,0 | 0,0 | 0,0 |
| Amazonas, 2005 | 94,4 | 0,1 | 1,5 | 3,2 | 0,6 | 0,1 | 0,0 | 0,0 | 0,0 | 0,0 |
| Amazonas, 2025 | 93,0 | 0,1 | 1,5 | 3,3 | 1,7 | 0,3 | 0,0 | 0,0 | 0,0 | 0,1 |
| Campinas (SP), 1985 | 6 | 0 | 3 | 1 | 50 | 22 | 2 | 0 | 16 | 0 |
| Campinas (SP), 2005 | 6 | 0 | 4 | 1 | 35 | 19 | 8 | 1 | 26 | 0 |
| Campinas (SP), 2025 | 8 | 0 | 3 | 1 | 30 | 20 | 6 | 1 | 31 | 0 |
| Borá (SP), 1985 | 8 | 0 | 1 | 0 | 79 | 10 | 2 | 0 | 0 | 0 |
| Borá (SP), 2005 | 9 | 0 | 1 | 0 | 54 | 13 | 23 | 0 | 0 | 0 |
| Borá (SP), 2025 | 11 | 0 | 1 | 0 | 31 | 19 | 38 | 0 | 0 | 0 |

O que cada nome quer dizer:
- **Campo e brejo:** vegetação natural baixa, como o Pampa, e áreas alagadas.
- **Pasto ou lavoura:** o satélite não conseguiu separar um do outro.
- **Mata plantada:** eucalipto e pinus, plantados para cortar. Não é floresta natural, e o desenho precisa deixar essa diferença clara.
- **Cidade:** área construída.

## O que NÃO precisa agora
A escolha do lugar, a busca de cidade, a tabela, as faixas dos estados e o resto da página. Tudo isso já existe e fica como está.

## Cuidados (regra fixa)
- **Nada de quadradinhos** nem grade de 100 pontos, bolinhas ou ícones.
- **O tamanho diz a verdade:** o que parece maior precisa ser maior. Se um trecho fino for aumentado para aparecer, isso tem de ficar claro para quem olha.
- **Não é mapa:** a ordem dos trechos não é a posição no território. Ninguém pode sair achando que a floresta fica "à esquerda".
- **Neutralidade:** nenhum uso é vilão. Nada de lavoura com cara de destruição nem floresta com cara de propaganda.
- **Nada de cara de IA:** sem emoji, gradiente roxo, neon, vidro fosco ou brilho exagerado.
- **Cor não basta:** quem não distingue cores precisa entender pela forma ou pelo texto.
- **Movimento reduzido:** se o aparelho pedir menos movimento, o desenho troca sem animar, e a informação continua lá.

## Restrições (regra fixa)
- Use os números da tabela acima. Se precisar de outro, marque "exemplo".
- Precisa rodar liso num celular comum. Diga o que usaria para desenhar (SVG, CSS ou canvas).
- Comece pelas cores que os usos já têm na rodada 24. Se uma versão pedir outra paleta, proponha com claro e escuro.
- Textos em português simples, sem termo técnico.

---

Quando receber, mande ao Claude o link do design. Ele baixa os arquivos para a pasta nova `design/rodada-25-terra/` (não precisa baixar à mão).
