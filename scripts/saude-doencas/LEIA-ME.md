# Script: doenças acompanhadas (tema Saúde)

## O que faz
Busca no **SINAN** (Sistema de Informação de Agravos de Notificação do Ministério da Saúde, pelo TabNet do DATASUS), pelo **lugar onde a pessoa mora**:
- **Dengue** e **chikungunya**: casos prováveis por **semana epidemiológica** dos primeiros sintomas, no ano atual e nos 5 anteriores (o site mostra a faixa "de quanto a quanto variou" nesses anos). Caso provável = notificado que não foi descartado por exame.
- **Tuberculose**: casos confirmados por ano do diagnóstico, desde 2001.

Brasil, estados e os municípios de um estado (padrão SP). O site divide pela população estimada pelo IBGE (por 100 mil habitantes).

**As últimas semanas são preliminares:** os casos são notificados com atraso e esses números sobem nas atualizações seguintes. O último ano da tuberculose também é preliminar.

## De onde vem
- Dengue: http://tabnet.datasus.gov.br/cgi/deftohtm.exe?sinannet/cnv/denguebbr.def
- Chikungunya: `sinannet/cnv/chikunbr.def`
- Tuberculose: `sinannet/cnv/tubercbr.def`

## Como rodar
Abra o PowerShell na pasta `statworld` e digite:

```
node scripts/saude-doencas/baixar.mjs
```

Demora uns 10 minutos. Para outro estado: `$env:UF="MG"; node scripts/saude-doencas/baixar.mjs`.

## O que ele cria
- `dados/saude/brasil-doencas.json`: Brasil (`BR`) e estados.
- `dados/saude/brasil-<uf>-doencas.json`: municípios.

## Quando roda
Toda segunda-feira, pela rotina automática (`scripts/atualizar/`).

## Ainda não entram
Aids e sífilis congênita (o design prevê): os formulários do TabNet dessas doenças não responderam nos testes de 29 nov 2026.

## Se der erro
- "O TabNet não respondeu": o DATASUS está lento ou fora do ar (acontece bastante). Rode de novo: o que já tinha baixado fica guardado por 2 dias numa pasta temporária.
- "Não achei o filtro…" ou "Não achei o campo…": o DATASUS mudou o nome de um campo no formulário. Peça ajuda ao Claude.
