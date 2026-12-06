# Pedido ao Claude Design: novo padrão de ícones do StatWorld (rodada de teste)

Antes de colar, escolha no Claude Design o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Ele tem os ícones atuais (agro, indústria e serviços) e os prints das páginas no grupo **Telas**: veja como os ícones aparecem hoje no mapa do Agro e nas listas. Depois copie o texto abaixo e cole.

---

O StatWorld tem hoje cerca de 120 ícones de traço, de uma cor só, em grade 24×24: 81 produtos do agro, 32 setores da indústria e 8 atividades de serviços. No começo eles ficaram bonitos, mas hoje parecem simples demais. Pior: **vários não se distinguem**. Romã, maçã, pêssego e caqui viram a mesma bolinha com folha; cenoura e banana se confundem; laranja, limão e tangerina também. Vem aí um conjunto novo, as **causas de morte** da Saúde, e queremos começar já no padrão novo.

Queremos um **novo padrão de ícones coloridos, desenhados**: não uma foto e não algo "realista de IA". Algo como um **esboço ou desenho bonito**, com cara de ilustração feita à mão, que reconheça cada coisa à primeira vista e sirva para todos os temas do site.

## O que pedimos nesta rodada: 3 caminhos para o dono escolher

Proponha **3 direções de estilo diferentes**. Ideias para começar (pode propor outras):
1. **Guia de campo / ilustração botânica simplificada**: contorno fino de lápis ou nanquim, 2 a 4 tons por coisa, um detalhe que identifica cada uma (a coroa da romã, o cabinho e a folha da maçã, as folhas da cenoura, o cacho da banana, o gomo da tangerina).
2. **Recorte de papel / guache**: formas chapadas com textura leve, sem contorno, cores fortes, sombra simples.
3. **Gravura / xilogravura em cor**: hachuras e linhas de gravura (lembra a literatura de cordel), com 1 ou 2 cores de preenchimento.

Para cada direção, desenhe **o mesmo conjunto de teste** (são justamente os casos difíceis):
- Agro: `milho`, `soja`, `cafe`, `romã` (só para o teste: hoje não temos romã), `maca`, `pessego`, `caqui`, `cenoura`, `banana`, `laranja`, `limao`, `tangerina`, `gado`, `frango`;
- Indústria: `veiculos`, `farmaceuticos`, e mais três para testar se o estilo aguenta coisas mais específicas: `carro-eletrico` (carro com tomada ou raio), `caminhao` e `caixa-de-remedio` (caixa genérica, sem marca);
- Produtos da indústria em embalagem (o StatWorld tem cerca de 3 mil produtos da indústria, da pesquisa do IBGE, com produção e venda; eles vão ganhar páginas): `ketchup` (frasco de apertar), `milho-em-conserva` (lata), `batata-frita` (pacote de salgadinho), `refrigerante` (garrafa de 2 litros) e `papel-higienico` (rolo ou pacote). Embalagem **genérica**, sem marca, mas que se reconheça na hora. Repare na diferença entre o **produto do campo** (`milho`, a espiga) e o **produto da fábrica** (`milho-em-conserva`, a lata): os dois precisam parecer da mesma família e ao mesmo tempo ser claramente diferentes;
- Serviços: `financeiras`;
- Saúde, causas de morte: `circ` (coração e circulação), `cancer` e `ext` (causas externas: acidentes de trânsito, quedas, afogamentos, violência; sugestão: sinal de trânsito ou faixa de pedestre).

**Causas de morte** é um tema sério. O desenho deve ser sóbrio e respeitoso, com cara de livro de ciências e não de susto: nada de caveira, sangue, arma, cruz de cemitério ou expressão de dor.

## Regras que valem para as 3 direções

- **Nada com cara de IA**: nada de brilho de plástico, degradê exagerado, 3D liso ou "foto perfeita". Exigência do dono.
- **Dois tamanhos do mesmo ícone**, porque o site usa os dois:
  - **Grande (48 a 96 px)**: legenda, lista "Outros produtos", ficha, página do produto. Aqui cabe todo o desenho.
  - **Pequeno (16 a 20 px)**: dentro do mapa, em cada estado, e ao lado do nome nas listas. Aqui o desenho precisa ser simplificado (menos detalhe, mesma silhueta e mesmas cores) e continuar reconhecível. Mostre os dois lado a lado. Se o pequeno não ficar legível numa direção, diga.
- **Fundo transparente**; funcionar sobre o fundo claro e sobre o escuro do site. Se precisar, proponha um contorno ou disco atrás só no tema escuro.
- **A cor de cada item continua sendo a cor dele no site**, por exemplo a soja verde e o gado vermelho-terroso: as cores do mapa já existem (`--p-*` no agro, `--s-*` na indústria, `--sv-*` nos serviços; nas causas, `--c1` a `--c9` da Saúde). O ícone pode ter mais tons, mas o tom principal deve combinar com essa cor, para a legenda e o mapa contarem a mesma história.
- **Formato SVG** (vetor, arquivo leve, um por ícone, `id` igual ao nome da lista). Se uma direção só funcionar como imagem (textura de papel, por exemplo), diga quanto pesaria e mostre mesmo assim.
- **Coisas, nunca marcas.** Os ícones desenham tipos de coisa (um carro elétrico, um SUV, um caminhão, uma caixa de remédio), sem marca, logo, nome comercial ou modelo reconhecível de um fabricante (nada de um carro que pareça um BMW ou um Porsche). Quando o site falar de uma empresa, ele vai usar o logo oficial dela num espaço separado, como já faz no pequeno universo dos Fios. O estilo precisa funcionar bem ao lado de um logo real sem parecer que o redesenhou.
- **Um padrão para tudo**: mesma luz (vinda do alto à esquerda), mesmo ângulo (de frente ou três quartos, escolha um), mesma espessura de linha e mesmo "peso" visual entre os ícones, para que um milho e um carro pareçam da mesma família.

## Entrega

Uma página HTML de prévia com:
1. As 3 direções, uma embaixo da outra, cada uma com nome e uma frase de por que funciona.
2. Em cada direção, o conjunto de teste no **tamanho grande** e no **tamanho pequeno**, nos temas claro e escuro.
3. Em cada direção, um **pedaço de mapa do Brasil** (alguns estados, números de exemplo) com os ícones pequenos dentro dos estados, como no mapa do Agro, e uma **linha de lista** (ícone + nome + valor), para ver no lugar de verdade.
4. Lado a lado, os **pares que hoje se confundem**: romã × maçã, cenoura × banana, laranja × tangerina × limão.

Depois que o dono escolher uma direção, vem uma segunda rodada para redesenhar os cerca de 120 ícones e os das causas de morte no estilo escolhido. Depois virão os produtos da indústria. São 3 mil produtos. O plano é dar **um ícone próprio a cada produto que a pessoa reconhece na prateleira ou em casa** (comida, bebida, higiene, roupa, móveis, eletrodomésticos, veículos, remédios genéricos: cerca de 1.100) e **um ícone de grupo só para os insumos industriais**, que ninguém distingue a olho, como os 91 químicos orgânicos (acetona, ácido acético, acetato de etila…), que seriam 91 frascos iguais. Por isso o estilo precisa ser fácil de repetir em grande quantidade sem perder a qualidade: diga, em cada direção, se ela aguentaria centenas de ícones iguais em acabamento.

---

Quando receber, salve o arquivo HTML na pasta `design/icones-novo-padrao/` e avise o Claude.
