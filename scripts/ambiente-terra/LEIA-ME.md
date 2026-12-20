# O que ocupa a terra (MapBiomas, Coleção 11)

**Como rodar:** `node scripts/ambiente-terra/mapbiomas.mjs` (baixa uns 95 MB na primeira vez; depois leva uns 10 segundos).
**Saída:** `dados/ambiente/brasil-terra.json` (Brasil e estados, hectares ano a ano, o que virou o quê e de onde veio cada lavoura) e `dados/ambiente/brasil-terra-municipios.json` (quanto cada uso ocupa de cada 100 partes de cada cidade, em inteiros que somam 100, ano a ano). Usados nas abas O que ocupa a terra e De onde veio a lavoura (`src/lib/ambiente-terra.ts`).
**Quando:** uma vez por ano, quando sai a coleção nova (a 11 saiu em agosto de 2026). Não está na atualização diária. Trocar `COLECAO` e os dois endereços.

- **Cada coleção refaz todos os anos:** nunca juntar anos de coleções diferentes.
- As classes viram dez grupos (`CLASSES`). Código que não está na lista para o programa. O 13 aparece nas planilhas, mas não na legenda (lá é 77): é vegetação rasteira, vai em "Campo e brejo".
- "Pasto ou lavoura" é o *mosaico de usos*: o satélite não separa os dois. Não somar com pasto nem com lavoura.
- "O que virou o quê" compara só 1985 com 2025. A fonte avisa que somar as mudanças de cada ano não dá o mesmo.
- As lagoas dos Patos e Mirim (4300002 e 4300001) têm código próprio: contam no Rio Grande do Sul, mas não são cidades. Fernando de Noronha não está no arquivo ("sem dado").
- Conferências no fim: Brasil com a mesma área em todos os anos, 27 estados, mudanças e cidades fechando com os estados, inteiros somando 100 em toda cidade e todo ano.
