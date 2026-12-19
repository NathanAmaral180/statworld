# Pedido ao Claude Design: direção de arte do mapa de Transporte (3 caminhos)

**Abra uma conversa NOVA no Claude Design.** Não use a da rodada 21/22: ela já está presa ao mapa de hoje. Escolha o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Depois copie o texto abaixo (da linha `---` até a última) e cole.

Mande junto dois prints do mapa de hoje: o Brasil inteiro e São Paulo aproximado. Você tira os dois no navegador ao lado do Claude, com o site rodando no seu computador. Eles servem para o design ver **o que não queremos repetir**.

*Escrito em 17 dez 2026, depois de o dono recusar a rodada 22 (mapa v2). Ele marcou os quatro problemas: igual ao mapa de hoje, feio e sem personalidade, movimento sem graça, confuso e poluído. Este pedido é de propósito pequeno: só o visual, nenhuma função nova.*

---

**Você tem liberdade total para ser criativo.** Este pedido não é uma lista de tarefas, é um convite para dar personalidade a um mapa:
- os caminhos citados abaixo são só exemplos do tipo de ousadia que queremos. Se você tiver ideias melhores, troque qualquer um deles, ou todos;
- se achar que a resposta nem é um mapa do jeito comum, proponha, dizendo por quê;
- pode mandar mais de 3 caminhos, se quiser.

Só os **Cuidados** e as **Restrições** do fim são regra fixa.

## O contexto
O StatWorld ("Os números do mundo, explicados.") tem um tema **Transporte**, com um mapa do Brasil que mostra:
- **trilhos** pela situação: em operação, em obra, planejado, em estudo, desativado;
- **rodovias federais** pela situação: duplicada, pavimentada, em obras, de terra, e estrada estadual no traçado da BR;
- **rios navegáveis**;
- **portos** e **aeroportos** (o tamanho do aeroporto é o número de passageiros).

Clicar num estado aproxima o mapa até ele.

O mapa de hoje e a última proposta (rodada 22) foram recusados pelo dono porque ficaram:
1. **iguais**: "um mapa de linhas coloridas com mais coisas", sem uma ideia nova;
2. **feios, sem personalidade**: parecem uma camada técnica, não algo que dá vontade de olhar;
3. **com movimento sem graça**: pontinhos andando que não impressionam nem explicam;
4. **confusos e poluídos**: tudo junto, com o mesmo peso.

O único "uau" do site até hoje é o mapa do Agro. Ele mostra **o que** cada lugar é (ícone e cor do produto em cada estado), e não só **quanto**. Queremos que o mapa de Transporte também dê vontade de parar, olhar e compartilhar.

## O que eu peço: 3 caminhos de direção de arte, bem diferentes entre si
Cada caminho tem:
- **um nome** e uma frase de intenção ("o Brasil como …");
- **duas telas no computador (1440)**: o **Brasil inteiro** e **São Paulo de perto**;
- **uma tela no celular (375)**, do Brasil inteiro;
- **tema claro e escuro.** Se um caminho só funcionar num dos dois, diga como fica no outro;
- **como o movimento entraria nele**, num quadro ou numa animação curta: o que anda, por quê, e o que isso diz do dado;
- **como fica o "pouco"**: o Pará, com muito rio e pouca estrada, e um estado sem trilho.

Exemplos do tipo de diferença que queremos (troque à vontade):
- **Diagrama**, como um mapa de metrô: linhas retas e ângulos fixos, a rede como protagonista e a geografia em segundo plano;
- **Carta**, como uma carta náutica ou uma gravura: traço desenhado, textura de papel, rios com peso de estrada, letras clássicas;
- **Noite**, o Brasil visto do alto: fundo escuro, as linhas acesas e o movimento como luz correndo, mais forte onde passa mais.

**Hierarquia em cada caminho:** diga o que é forte e o que é fundo. Com tudo ligado, o mapa do Brasil inteiro precisa continuar legível.

## O que NÃO precisa agora
Linha do tempo, Agro, regras de cada nível de aproximação, ficha, cartão, legenda detalhada, lista acessível. Isso vem depois, dentro do caminho que o dono escolher.

## Cuidados (regra fixa)
- **Nada de cara de IA:** sem gradiente roxo, neon genérico, vidro fosco ou brilho exagerado. Também nada de rastro de cometa, explosão de partículas ou mapa de aplicativo de GPS.
- **Mapa real:** o traçado oficial e o contorno real do Brasil e dos estados. Nada de mapa redesenhado à mão no lugar do real (estilizar o traço pode; inventar o caminho, não).
- **Dado é dado:** o que for forte ou se mexer precisa querer dizer alguma coisa (mais passageiros, mais veículos, situação do trecho), com a escala escrita em algum lugar.
- **Neutralidade:** nenhuma obra ligada a governo ou partido. "Planejado" não quer dizer que vai sair.
- **Movimento reduzido:** se o aparelho pedir menos movimento, nada anda, e a informação continua lá.

## Restrições (regra fixa)
- Números e rotas de exemplo marcados "exemplo". Não invente números como se fossem reais.
- Precisa poder ser feito de verdade num site, rodando liso num celular comum, com milhares de trechos de linha. Diga, para cada caminho, o que usaria para desenhar (SVG, canvas ou WebGL) e o que pesa.
- Use as cores dos modos do Design System (`--m-trilho`, `--m-estrada`, `--m-agua`, `--m-ar`) como ponto de partida. Se um caminho pedir outra paleta, proponha, com claro e escuro.

---

Quando receber, mande ao Claude o link do design no claude.ai: ele baixa os arquivos para a pasta nova `design/rodada-23-mapa-arte/` (não precisa baixar à mão).
