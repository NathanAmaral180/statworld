# Script: quem não sabe ler e escrever, por idade (tema Educação)

## O que faz
Busca no **Censo Demográfico 2022** (IBGE) quantas pessoas de 15 anos ou mais **não sabem ler e escrever**, por grupo de idade (15 a 19 até 80 ou mais), para o Brasil, os estados e os municípios de um estado (padrão: São Paulo).

Os grupos 65 a 74 e 75 a 79 são montados pela diferença entre grupos publicados (o IBGE publica 65 ou mais, 75 ou mais e 80 ou mais).

## De onde vem
- IBGE, Sidra, tabela 9542 (pessoas de 15 anos ou mais, alfabetizadas ou não, por idade): https://sidra.ibge.gov.br/tabela/9542

## Como rodar
Abra o PowerShell na pasta `statworld` e digite:

```
node scripts/educacao-geracoes/baixar.mjs
```

Demora menos de 1 minuto. Outro estado: `$env:UF="MG"`.

## O que ele cria
- `dados/educacao/brasil-geracoes.json`: Brasil (`BR`) e estados.
- `dados/educacao/brasil-<uf>-geracoes.json`: municípios do estado.

## Quando roda
Só quando sair um Censo novo (a cada dez anos). Não precisa rodar de novo até lá.

## Se der erro
"O Sidra não respondeu": a internet ou o IBGE caíram; tente de novo mais tarde.
