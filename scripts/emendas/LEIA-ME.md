# Emendas parlamentares

**O que busca:** o arquivo único de emendas parlamentares do Portal da Transparência (Controladoria-Geral da União): https://portaldatransparencia.gov.br/download-de-dados/emendas-parlamentares/UNICO (~50 MB compactado, ~460 MB aberto).

**Como rodar** (na pasta `statworld`, depois do `scripts/congresso/`, que dá os nomes de deputados e senadores):
```
node scripts/emendas/baixar.mjs
```

**O que gera:** `dados/politica/brasil-emendas.json`
- Por ano da emenda, desde 2019: empenhado e pago no Brasil, por estado, por município (código do IBGE), por área (função), por tipo (individual, bancada, comissão, relator) e por autor (ligado ao deputado ou senador em exercício quando o nome bate).
- `porMes`: valor recebido pelos favorecidos em cada mês (Brasil e estados), para o ano atual crescendo por cima dos anteriores.

**Como cada número é feito:** pago = pago no próprio ano + restos a pagar pagos nos anos seguintes. Por isso o "pago" de um ano cresce com o tempo e fica um pouco acima das notícias que contam só o pago dentro do ano. Emendas sem estado (nacionais ou sem informação) ficam em `semLocalDefinido`. Os arquivos trazem nomes de favorecidos (empresas e pessoas): aqui só entram somas por lugar e mês.

**Conferido (11 dez 2026):** 2024 com R$ 44,8 bi empenhados e R$ 40,5 bi pagos; as notícias falam em R$ 37,6 a 38,4 bi pagos dentro de 2024 (o que bate com o método acima).

**Se der erro:** o Portal às vezes demora; rode de novo (o arquivo fica guardado na pasta temporária `statworld-emendas`; `NOVO=1` baixa de novo). Se o Portal mudar o nome de uma coluna, o script para com valores zerados: confira o cabeçalho do CSV.
