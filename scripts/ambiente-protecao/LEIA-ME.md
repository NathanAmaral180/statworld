# Áreas protegidas e bichos ameaçados (Ministério do Meio Ambiente)

**Como rodar:** `node scripts/ambiente-protecao/mma.mjs`, **no Git Bash** (ele traz o `pdftotext`, que lê os PDFs). Leva poucos segundos.
**Saída:** `dados/ambiente/brasil-areas-protegidas.json` e `dados/ambiente/brasil-especies-ameacadas.json`. Usados nas abas Áreas protegidas e Bichos ameaçados (`src/lib/ambiente-protecao.ts`).
**Quando:** o cadastro das áreas (CNUC) sai umas duas vezes por ano; as listas de bichos, a cada poucos anos. Não estão na atualização diária.

## Áreas protegidas (CNUC)
- O programa pega sozinho o CSV mais novo em dados.mma.gov.br. Licença Creative Commons Atribuição.
- **As áreas se sobrepõem: nunca somar hectares.** Unidade em mais de um estado conta em cada um.
- Só estão no cadastro as unidades de hoje: "nascendo" usa o ano de criação e não mostra as que foram extintas.
- Quatro municípios têm grafia diferente do IBGE (lista `TROCAS`). Se aparecer o aviso "municípios sem código", acrescentar lá.
- Conferência: 3.576 unidades em julho de 2026, Campinas 9, Borá nenhuma.

## Bichos ameaçados
- São **duas listas**: bichos de terra (Portaria MMA 1.704, de junho de 2026, 790) e peixes e invertebrados aquáticos (Portaria GM/MMA 1.667, de abril de 2026, 490). Total: 1.280.
- O PDF é lido linha por linha: o programa exige os números de 1 até o total, um grupo e um só risco em cada linha; se algo falhar, ele para.
- Uma espécie (linha 394 da lista da água, *Arinosaster patriciae*) não tem família definida ("Incertae Sedis"); o programa já trata.
- As listas não dizem estado nem bioma, e só trazem nome científico.
- Portaria nova: trocar endereço, número e total em `LISTAS`.
