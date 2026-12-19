# Acidentes nas rodovias federais (PRF)

**O que busca:** cada acidente atendido pela Polícia Rodoviária Federal nas BRs, de 2017 até o último mês publicado do ano atual. O script soma:
- por estado e por município (código do IBGE);
- por BR e por trecho de 10 km;
- por causa, tipo, hora e dia da semana;
- mês a mês.

**De onde:** PRF, dados abertos, "Documento CSV de Acidentes AAAA (Agrupados por ocorrência)":
https://www.gov.br/prf/pt-br/acesso-a-informacao/dados-abertos/dados-abertos-da-prf
Os arquivos ficam no Google Drive. O script acha o link de cada ano na própria página.

**Como rodar** (de dentro da pasta `statworld`):

```
node scripts/transporte-acidentes/prf.mjs
```

Baixa 10 arquivos de 3 a 5 MB, guardados 2 dias na pasta temporária `statworld-prf`, e leva uns 2 minutos.

**Gera:** `dados/transporte/brasil-acidentes-brs.json`:
- `porUF`, `porMunicipio`, `porBR`, `causas`, `tipos`: por ano, com acidentes, acidentes com morte, mortos, feridos e feridos graves;
- `mes`: mês a mês;
- `horaDia`: hora × dia da semana do último ano completo;
- `trechos`: pedaços de 10 km com morte, somando os últimos 5 anos completos.

**Cuidados:**
- Só rodovias federais e só o que a PRF atendeu. Estradas estaduais e ruas das cidades ficam de fora.
- "Mortos" é o que a PRF registrou na ocorrência. Não é o mesmo número da Saúde (SIM), que conta pela casa da vítima e por todas as vias. Nunca somar os dois.
- O ano atual vai até `ultimaData`.

**Conferência:** o script para com erro se 2024 não der entre 4 mil e 9 mil mortos. O anuário da PRF de 2024 tem cerca de 6,1 mil, e o script deu 6.163.

**Se der erro:**
- "Achei só N anos": a página da PRF mudou. Veja como os links aparecem agora.
- "não devolveu um arquivo zip": o Google Drive pediu confirmação. Rode de novo mais tarde.
- Aviso de municípios sem código: complete a lista `APELIDOS` no começo do script.
