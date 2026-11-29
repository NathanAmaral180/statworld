# Produtos da indústria, um por um (IBGE) + estimativa de 2025 e 2026

## O que faz
Busca **todos os produtos que a indústria brasileira fabrica** (cerca de 3 mil: ketchup, maionese, café solúvel, suco de laranja, carne de boi, gasolina, pneus, biscoitos…), com a **quantidade produzida** e o **valor da produção** de cada ano, de 2014 ao ano mais recente do IBGE (hoje 2024).

Depois calcula uma **estimativa do StatWorld** para os anos que o IBGE ainda não publicou (hoje 2025 e 2026), usando a produção mensal da indústria.

## De onde vem
- IBGE, **Pesquisa Industrial Anual - Produto** (PIA-Produto), Sidra:
  - tabela 7752 (2014 a 2023): https://sidra.ibge.gov.br/tabela/7752
  - tabela 10476 (2024, série nova): https://sidra.ibge.gov.br/tabela/10476
- IBGE, **Pesquisa Industrial Mensal - Produção Física** (PIM-PF), para a estimativa:
  - tabela 8885 (grupos e classes de atividade): https://sidra.ibge.gov.br/tabela/8885
  - tabela 8888 (seções e divisões): https://sidra.ibge.gov.br/tabela/8888

## Como a estimativa é feita
1. Ponto de partida: a quantidade de 2024 (PIA-Produto).
2. **2025**: cresce como a produção física da atividade do produto em 2025 inteiro contra 2024 (PIM-PF). A atividade é a mais detalhada que a PIM acompanha: a classe (ex.: 10.11 Abate de reses), senão o grupo (10.9 Outros produtos alimentícios), senão a divisão.
3. **2026**: os meses já publicados (hoje até setembro) contra os mesmos meses de 2025, supondo o mesmo ritmo até dezembro.
4. Supõe que cada produto acompanha a sua atividade (o ketchup cresce como "outros produtos alimentícios"). Por isso é **estimativa**, com o selo, e é refeita quando o IBGE publicar o ano de verdade.
5. Produtos em sigilo no último ano ("X" do IBGE) não são estimados.

## Cuidados
- **Quebra de série em 2024**: a tabela de 2024 é uma série nova do IBGE (mudou o método e a lista). Muitos produtos mudam de patamar só por isso (ex.: maionese 467 mil t em 2023 → 174 mil t em 2024). **Não compare 2024 com os anos antes.**
- Cada produto tem a sua unidade (toneladas, mil litros, mil m³, unidades…): campo `unidade`.
- O IBGE não divulga dado por empresa ou marca (sigilo).
- Para combustíveis, a ANP é a fonte melhor (mensal e por produto).

## Como rodar
Na pasta `statworld`:
```
node scripts/industria-produtos/baixar.mjs
```
Leva cerca de 1 minuto.

## O que gera
`dados/industria/brasil-produtos.json`: para cada produto, `codigo` (Prodlist do IBGE), `nome`, `unidade`, `classe` (atividade CNAE), `q` e `v` (quantidade e valor em R$ mil, um por ano de `anos`; null = sigilo ou sem dado), `vendida` (último ano) e `estimativa` (atividade usada e, por ano, quantidade e variação %).

## Quando roda
Toda segunda-feira, pelo robô (`scripts/atualizar/rodar.mjs`): a PIM sai todo mês, e a estimativa de 2026 se atualiza sozinha. Quando o IBGE publicar a PIA-Produto de 2025, o script passa a usar 2025 como ponto de partida sem mudar nada.

## Se der erro
- "O IBGE não respondeu": espere e rode de novo.
- Se o IBGE trocar o número da tabela (nova série), atualize `T_NOVA`/`T_SERIE` no começo do script.
