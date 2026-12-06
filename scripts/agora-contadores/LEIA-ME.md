# Script: contadores da página "Brasil agora"

## O que faz
Baixa as séries **mês a mês** de onde partem os contadores ao vivo e os números "ano até agora" da página `/agora`:

| Na página | Fonte | O que vem |
|---|---|---|
| Exportações em <ano> | Secex/MDIC, Comex Stat (API oficial) | exportações de cada mês desde 2018, em US$ |
| Impostos federais em <ano> | Receita Federal, arquivo de dados abertos `arrecadacao-estado.csv` | arrecadação de cada mês desde 2018 (soma dos 27 estados), em R$ |
| Dívida do governo | Banco Central, série 13761 do SGS | dívida bruta do governo geral no fim de cada mês, em R$ |
| Empregos com carteira criados no ano | Banco Central, série 28763 do SGS (estoque do Novo Caged) | estoque de empregos no fim de cada mês |
| Inflação do ano até agora | IBGE, tabela 1737 do Sidra (variável 69) | IPCA acumulado no ano, mês a mês |

População, nascimentos e mortes não precisam deste script: vêm de `dados/demografia/` (estimativa do IBGE, projeção e Registro Civil).

## Como o contador anda (a conta fica em `src/lib/agora.ts`)
- **Âncora**: o último número oficial (por exemplo, exportações de janeiro a novembro).
- **Ritmo**: cada mês ainda não publicado vale a média do mesmo mês nos 3 anos anteriores, vezes o quanto os últimos 12 meses ficaram acima ou abaixo dos mesmos meses daqueles anos. O valor do mês é espalhado por igual pelos segundos do mês (horário de Brasília).
- **Dívida**: parte do último saldo e anda na variação média dos últimos 12 meses.
- **Teste**: a página "Como o contador acerta" refaz a conta para os 12 meses anteriores, só com os dados que existiam em cada época, e mostra o erro.
- Quando sai o dado oficial novo, este script baixa e o contador se acerta sozinho.

## Como rodar
Abra o PowerShell na pasta `statworld` e digite:

```
node scripts/agora-contadores/baixar.mjs
```

Ele também roda todo dia no robô (`scripts/atualizar/rodar.mjs`).

## O que ele cria
`dados/agora/brasil-contadores.json`. Não edite à mão.

## Cuidados
- O Comex Stat lê o período como "estes meses em cada ano" (pedir de 2018-01 a 2026-11 traz só janeiro a novembro de todos os anos). Por isso o script pede ano por ano.
- O arquivo da Receita não traz a data de divulgação de cada mês: a página mostra "consultado em".
- A dívida vem em R$ milhões no Banco Central; o script converte para reais.

## Se der erro
- "Não consegui baixar": o site da fonte pode estar fora do ar. Tente mais tarde (o arquivo antigo continua valendo).
- "falta o mês …" ou "esperava 27 estados": a fonte mudou ou veio incompleta. Peça ajuda ao Claude.
- "O arquivo da Receita mudou de formato": a Receita trocou o cabeçalho do arquivo. Peça ajuda ao Claude.
