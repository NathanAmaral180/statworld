# Script: indicadores do INEP e IDEB (tema Educação)

## O que faz
Baixa as planilhas de **indicadores educacionais** e do **IDEB** do INEP, para o Brasil, os estados e os municípios de um estado (padrão: São Paulo):

- **Taxas de rendimento**: aprovação, reprovação e abandono dos anos iniciais, dos anos finais e do ensino médio, por rede, e de cada série (usadas no "caminho" de 100 crianças, uma conta do StatWorld);
- **Adequação da formação docente**: parte dos professores com curso superior na área em que dão aula (grupos 1 a 5 do INEP), por etapa e rede;
- **Média de alunos por turma**, por etapa e rede;
- **IDEB** dos anos iniciais, anos finais e ensino médio, por rede, desde 2005, com as metas (até 2021) e as notas do SAEB do ano mais recente.

Quando um ano falta na planilha mais nova do IDEB, o script completa com a planilha da edição anterior.

## De onde vem
- Indicadores: https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/indicadores-educacionais (arquivos em `https://download.inep.gov.br/informacoes_estatisticas/indicadores_educacionais/<ano>/`)
- IDEB: https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/ideb/resultados (arquivos em `https://download.inep.gov.br/ideb/resultados/`)

## Como rodar
Abra o PowerShell na pasta `statworld` e digite:

```
node scripts/educacao-indicadores/baixar.mjs
```

Demora uns 2 minutos. Outro estado: `$env:UF="MG"`.

## O que ele cria
- `dados/educacao/brasil-indicadores.json`: Brasil (`BR`) e estados.
- `dados/educacao/brasil-<uf>-indicadores.json`: municípios do estado.

## Quando roda
À mão, uma vez por ano (taxas, formação e turma saem no começo do ano seguinte). O IDEB sai **a cada dois anos** (anos ímpares, divulgado no ano seguinte).

## Se der erro
- "Não achei a planilha": o INEP mudou o nome do arquivo. Veja o nome certo na página e ajuste a lista de arquivos no começo do script.
- "Não achei a coluna": a planilha mudou de formato; abra-a e confira os títulos das colunas.
- Os arquivos ficam numa pasta temporária (`statworld-inep-indicadores`); para baixar tudo de novo, apague a pasta.
