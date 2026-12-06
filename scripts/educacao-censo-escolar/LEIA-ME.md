# Script: Censo Escolar (tema Educação)

## O que faz
Baixa os **microdados do Censo Escolar da Educação Básica** (INEP), o arquivo com uma linha por escola, e soma por Brasil, estado e município de um estado (padrão: São Paulo):

- **matrículas** por etapa (creche, pré-escola, anos iniciais, anos finais, ensino médio, EJA, educação profissional, educação especial) e por rede (federal, estadual, municipal, privada);
- matrículas **em cada série**, do 1º ano do fundamental à 3ª série do médio;
- parte dos alunos em **tempo integral**;
- **escolas** em funcionamento com alunos, por rede, e o que elas têm: internet para os alunos, biblioteca ou sala de leitura, laboratório de ciências, quadra, água potável, esgoto na rede pública, algum recurso de acessibilidade, e o número de salas de aula (mediana);
- os alunos da rede municipal de **cada município do Brasil** (usados no gasto por aluno).

O lugar é o município **da escola** (não o de quem estuda nela).

## De onde vem
- INEP, microdados do Censo Escolar: https://www.gov.br/inep/pt-br/acesso-a-informacao/dados-abertos/microdados/censo-escolar
- Arquivo: `https://download.inep.gov.br/dados_abertos/microdados_censo_escolar_<ano>.zip` (às vezes com `_` no fim do nome; o script tenta os dois).

## Como rodar
Abra o PowerShell na pasta `statworld` e digite:

```
node scripts/educacao-censo-escolar/baixar.mjs
```

Baixa uns 540 MB e demora uns 5 minutos. O ano é o mais recente publicado; para escolher: `$env:ANO=2024; node scripts/educacao-censo-escolar/baixar.mjs`. Outro estado: `$env:UF="MG"`.

## O que ele cria
- `dados/educacao/brasil-escolas.json`: Brasil (`BR`) e estados.
- `dados/educacao/brasil-<uf>-escolas.json`: municípios do estado.

## Quando roda
À mão, uma vez por ano: o INEP publica os microdados do Censo Escolar no começo do ano seguinte (o de 2025 saiu no início de 2026).

## Se der erro
- "Não achei o arquivo": o INEP mudou o nome ou o endereço. Abra a página dos microdados, veja o nome do .zip e ajuste a função `baixar` no script.
- Erro de certificado: o site do INEP tem um certificado que o Node não reconhece; o script usa o `curl -k` por isso.
- O arquivo baixado fica numa pasta temporária (`statworld-censo-escolar`); se ele estiver corrompido, apague a pasta e rode de novo.
