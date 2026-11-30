# Script: internações no SUS (tema Saúde)

## O que faz
Busca no **SIH/SUS** (Sistema de Informações Hospitalares do Ministério da Saúde, pelo TabNet do DATASUS) as internações pagas pelo SUS, contadas pelo **lugar onde a pessoa mora**:
- no **último ano fechado** (contas apresentadas de janeiro a dezembro), por grupo de causa (capítulo da CID-10 do diagnóstico principal);
- **mês a mês desde janeiro de 2019**, pelo mês do atendimento.

Faz isso para o Brasil, os estados e os municípios de um estado (padrão SP). Divide pela população estimada pelo IBGE (por mil habitantes).

**Os 3 últimos meses são preliminares:** o hospital pode apresentar a conta meses depois do atendimento, então esses meses ainda vão subir. O site mostra a linha tracejada.

Internações em hospitais privados pagas por planos ou particulares **não entram**.

## De onde vem
http://tabnet.datasus.gov.br/cgi/deftohtm.exe?sih/cnv/nruf.def (Brasil e estados) e `sih/cnv/nrsp.def` (municípios de SP; para outro estado troque `sp` pela sigla).

## Como rodar
Abra o PowerShell na pasta `statworld` e digite:

```
node scripts/saude-sus/baixar.mjs
```

Demora uns 10 minutos. Para outro estado: `$env:UF="MG"; node scripts/saude-sus/baixar.mjs`.

## O que ele cria
- `dados/saude/brasil-sus.json`: Brasil (`BR`) e estados.
- `dados/saude/brasil-<uf>-sus.json`: municípios.

## Quando roda
Toda segunda-feira, pela rotina automática (`scripts/atualizar/`). O DATASUS publica um mês novo por mês.

## Se der erro
- "O TabNet não respondeu": o DATASUS está lento ou fora do ar (acontece bastante). Rode de novo mais tarde: o que já tinha baixado fica guardado por 2 dias numa pasta temporária, então ele continua de onde parou.
- Se o nome de algum campo mudar no formulário, peça ajuda ao Claude.
