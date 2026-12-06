# Pedido ao Claude Design: ícones das causas de morte

> **NÃO COLAR AINDA (6 dez 2026).** O dono quer um padrão novo de ícones, coloridos e desenhados. Primeiro vai a rodada de teste `design/PEDIDO-novo-padrao-icones.md` (já traz 3 causas). Depois da escolha do estilo, este pedido deve ser reescrito no estilo escolhido: a lista de causas e as regras de respeito abaixo continuam valendo.

Antes de colar, escolha no Claude Design o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Ele já tem os prints da aba Causas de morte (grupo **Telas**). Depois copie o texto abaixo e cole.

---

A aba **Saúde · Causas de morte** do StatWorld ganhou dois quadros novos:
- **"Em que causa de morte cada estado mais passa o Brasil"**: uma linha por estado, com a causa e quantas vezes a taxa do estado passa a do país.
- **"De que se morre em cada estado"**: barras 100%, uma por estado, repartidas pelas causas.

Hoje cada causa aparece só com um quadradinho de cor. Queremos o mesmo "uau" do mapa do Agro, em que cada lugar mostra **o que** ele é. Para isso, cada causa precisa de um ícone, que vai entrar antes do nome dela nesses quadros, na legenda e, depois, num mapa do Brasil com o ícone da causa que mais se destaca em cada estado.

Use o Design System **StatWorld** e não crie estilo novo. As cores das causas já existem (`--c1` a `--c9` da Saúde): **não mude as cores**, só desenhe os ícones.

**Ícones, no MESMO estilo dos ícones do agro, da indústria e dos serviços que já existem**
Grade 24×24, só traço, uma cor (`currentColor`), pontas arredondadas, traço 1,5, legível a 14 px dentro do mapa e ao lado do nome na lista. É um tema sério: o ícone deve ser sóbrio e respeitoso. Nada de caveira, sangue, arma, cruz de cemitério ou expressão de dor. Um ícone por causa (grupos de capítulos da CID-10), com o nome exatamente igual ao da lista:

- `circ`: doenças do coração e da circulação (infarto, AVC, pressão alta)
- `cancer`: câncer (neoplasias)
- `ext`: causas externas, ou seja, acidentes de trânsito, quedas, afogamentos e violência. Sugestão neutra: um sinal de trânsito ou uma faixa de pedestre, nada violento.
- `resp`: doenças respiratórias (pneumonia, bronquite, enfisema)
- `endo`: diabetes e outras doenças endócrinas e da nutrição
- `dig`: doenças digestivas (fígado, estômago, intestino)
- `inf`: doenças infecciosas, inclusive covid-19 (vírus, bactérias, dengue, tuberculose)
- `nerv`: doenças do sistema nervoso (Alzheimer, Parkinson, epilepsia)
- `out`: outras causas (as que não entram nos grupos acima)
- `mal`: causa mal definida, ou seja, a declaração de óbito não diz a causa. Algo como um documento com um ponto de interrogação.
- `causas`: ícone geral da aba Causas de morte

**Entrega:** a mesma forma de antes. Uma página HTML de prévia com:
- os ícones lado a lado, com o nome embaixo;
- os tamanhos do mapa (14 px) e da lista (16 px);
- os temas claro e escuro, cada ícone pintado com a cor da sua causa;
- cada ícone como `<svg>` com `id` igual ao nome da lista.

Se quiser, mostre também como ficaria um mapa do Brasil com o ícone da causa em cada estado (só como ideia; números de exemplo).

---

Quando receber, salve o arquivo HTML na pasta `design/icones-causas/` e avise o Claude.
