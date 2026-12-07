# Pedido ao Claude Design: teste pequeno de ícones que não parecem emoji

Antes de colar, escolha no Claude Design o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Se puder, anexe também a rodada anterior (`design/rodada-17-icones/icones-padrao-rodada-17.html`). Depois copie o texto abaixo e cole.

---

Obrigado pela rodada 17. Ela resolveu a leitura: dá para distinguir caqui e tomate, a banana do milho, as embalagens e o sistema de selos dos veículos. O guia, os selos e as regras de embalagem **continuam valendo**.

Mas o dono não fechou com o desenho: **ainda parece emoji**, e para ele emoji é "padrão de IA". Concordamos. A textura de lápis e papel foi aplicada **por cima** de uma geometria de emoji. O problema não é o acabamento, é a forma por baixo.

**O que faz parecer emoji (proibido nesta rodada):**
- contorno preto grosso e da mesma espessura em volta de tudo;
- formas de círculo e elipse perfeitos e simétricos (maçã, laranja e caqui quase redondos);
- tudo de frente, centralizado e "inteiro", como um adesivo;
- cor forte e chapada;
- risquinho branco de brilho;
- proporções fofas (coisas gordinhas e arredondadas);
- sombra feita com a mesma forma deslocada.

## O que pedimos: só 3 coisas, em 3 caminhos

Para gastar pouco, desenhe **só três itens**:
- `milho`: a espiga;
- `laranja`: a fruta;
- `milho-em-conserva`: a lata, genérica e sem marca, que mostra se o caminho serve também para produtos de fábrica.

Cada item em **3 caminhos bem diferentes de emoji**:

1. **Prancha botânica / guia de campo em aquarela.** Como uma ilustração científica antiga: linha fina de pena que engrossa e afina, às vezes não fecha; aquarela com manchas, o papel aparecendo e a cor escapando um pouco da linha.
   - Milho: espiga com a palha meio aberta e fileiras de grãos irregulares, alguns faltando.
   - Laranja: inteira, com uma metade cortada ao lado mostrando os gomos.
2. **Risografia (impressão de 2 ou 3 cores).** Cores chapadas, mas **desalinhadas** em relação à linha, como impressão de gráfica pequena. Retícula ou granulado visível, poucas cores por desenho e sobreposição que cria uma terceira cor.
3. **Lápis de cor / giz sobre papel.** Traço de lápis aparente, cor feita de riscos em várias direções, contorno quase sumindo em alguns lugares. Cara de desenho feito à mão por uma pessoa, nada de "vetor limpo".

**Para os três caminhos:**
- **Forma tirada da coisa real:** assimétrica, com o defeito natural (uma folha dobrada, um grão faltando, a laranja levemente achatada). Ângulo pode ser três quartos, inclinado ou cortado; não precisa ser de frente.
- **A cor principal continua sendo a do item no site** (`--p-milho`, `--p-laranja`), mas pode ser mais apagada, como tinta de impressão ou aquarela.
- **Sem marca nenhuma** na lata.
- **Nada com cara de IA:** sem brilho de plástico, sem degradê liso, sem "foto perfeita".
- **Se o SVG feito por código não conseguir chegar nesse resultado**, diga com franqueza. Diga também se o caminho funciona melhor como imagem (PNG ou WebP) e quanto pesaria cada arquivo. Preferimos saber agora.

## Tamanhos

- **Grande: 120 px e 72 px.** É aqui que o desenho tem que brilhar (página do produto, ficha, lista "Outros produtos").
- **Pequeno: 20 px**, só para a lista. Pode ser bem mais simples que o grande.
- **No mapa (cerca de 17 px)** sabemos que nenhum desenho detalhado aparece. Para cada caminho, proponha como ficaria a **marca pequena do mapa** derivada dele: uma silhueta simples, um selo ou só a cor. Mostre a ideia em um pedaço de mapa com 3 ou 4 estados.

Temas claro e escuro.

## Entrega

Uma página HTML curta com:
1. os 3 caminhos, cada um com milho, laranja e lata de milho a 120 e 72 px, nos temas claro e escuro;
2. ao lado, **o mesmo item da rodada 17**, para comparar;
3. a versão a 20 px e a proposta para o mapa;
4. uma frase por caminho dizendo se ele **aguenta centenas de ícones** com o mesmo acabamento e se dá para fazer em SVG ou precisa de imagem.

Depois que o dono escolher, o guia da rodada 17 é reescrito no caminho escolhido. Os selos de combustível e as regras de embalagem e de tamanho continuam.

---

Quando receber, salve o arquivo HTML na pasta `design/rodada-18-icones/` e avise o Claude.
