# Focos de calor (INPE, Programa Queimadas)

**O que busca:** cada foco de calor visto pelo satélite de referência no Brasil, de 2003 até hoje. O script soma:
- por estado e por bioma, mês a mês;
- por município (código do IBGE), o total de cada um dos últimos 5 anos fechados e do ano atual.

**De onde:** https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/
- anos fechados: pasta `anual/Brasil_sat_ref` (um zip por ano);
- ano atual: pasta `mensal/Brasil` (um arquivo por mês).

Os nomes dos municípios viram código com a lista do IBGE.

**Como rodar** (de dentro da pasta `statworld`):

```
node scripts/ambiente-queimadas/inpe.mjs
```

Na primeira vez baixa uns 800 MB e leva alguns minutos, porque os arquivos mensais são grandes. Tudo fica guardado na pasta temporária `statworld-queimadas`; depois, só os dois últimos meses são baixados de novo.

**Gera:** `dados/ambiente/brasil-queimadas.json` e `dados/geo/brasil-municipios-nomes.json` (nome de cada município pelo código do IBGE).

**Cuidados:**
- **Só o satélite de referência (`AQUA_M-T`).** Os arquivos mensais misturam vários satélites. Somar todos daria dezenas de vezes mais focos e não serviria para comparar anos.
- Foco **não é** incêndio nem área queimada. Um incêndio grande gera vários focos, e um fogo pequeno pode não aparecer.
- O ano atual vai até `ultimaData`. Os meses depois dela estão como 0 no arquivo: a página usa `mesesAtual` e não mostra esses meses.
- Município que não aparece num ano teve **nenhum foco** (zero de verdade).

**Conferência:** o script para se 2025 não der exatamente 136.393 focos, ou se mais de 1% dos focos ficar sem município.

**Se der erro:**
- "Não consegui baixar": o servidor do INPE cai às vezes. Rode de novo mais tarde.
- "não achei a coluna": o INPE mudou o formato do arquivo. Veja a primeira linha dele.
- Se o INPE trocar o satélite de referência, mude `REFERENCIA` e confira um mês que exista nos dois arquivos.
