# Rodada 25: O que ocupa a terra, sem quadrados (design recebido em 20 dez 2026)

Original no claude.ai (privado do dono), na mesma conversa da rodada 24, página "Terra: a paisagem (3 versões)": https://claude.ai/artifact/5d5GSDiyu4Sn6BmFKc7qeg
Pedido: `design/PEDIDO-terra-paisagem.md`. Código em `codigo/`:
- `Pais.dc.html` desenha as três versões; `Pais-<versão>-<lugar>` são as telas; `PaisFicha*` explicam cada uma;
- `silhuetas/*.svg`: uma por uso, repetem de lado sem emenda.

| Versão | Ideia |
|---|---|
| A · Cascata | A paisagem em cima e cada uso numa linha embaixo (a preferida do design) |
| B · Serra | Cada uso é um morro; a altura é quanto ocupa de cada 100; tracejado = 1985 |
| C · Planetinha | A terra dá uma volta num planeta pequeno; lista ao lado com nome e número |

**O dono escolheu: "2 e 3 ficaram bons" (Serra e Planetinha).** As duas estão na aba Terra (`/meio-ambiente/terra`) desde 20 dez, com os números de `dados/` (o design só tinha 1985, 2005 e 2025). O player (`src/componentes/player/`) não é do design.
No site: `TerraSilhuetas.astro`, `TerraDesenho.astro`, `terra-desenho.css`, `terra-desenho-cliente.ts` (em `src/componentes/ambiente/`) e `src/lib/ambiente-terra-desenho.ts`.
Para outros "de cada 100" do site (gastos, vereadores), o design sugere a ideia da Cascata, com cor e nome no lugar das silhuetas.
