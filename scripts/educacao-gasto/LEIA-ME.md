# Script: gasto público em educação (tema Educação)

## O que faz
Busca no **Siconfi** (Tesouro Nacional) quanto cada **governo estadual** e cada **prefeitura** do Brasil gastou com **educação** no último ano: função 12 (Educação), despesas liquidadas, da Declaração de Contas Anuais (Anexo I-E, "despesa por função").

O site divide esse gasto pelos alunos da rede pública do Censo Escolar (`scripts/educacao-censo-escolar/`):
- **Estado** (mapa do Brasil): governo do estado + prefeituras ÷ alunos das redes estadual e municipal;
- **Município** (mapa de SP): só a prefeitura ÷ alunos da rede municipal.

**O que entra e o que não entra:** entram o FUNDEB e os repasses da União, pessoal, merenda e transporte; também o ensino superior estadual, onde há. **Não** entra o que a União gasta diretamente (universidades e institutos federais). Prefeituras que não entregaram a declaração ficam de fora, junto com os alunos delas.

## De onde vem
- API do Siconfi: https://apidatalake.tesouro.gov.br/ords/siconfi/tt/dca (sem chave)
- Página de consulta: https://siconfi.tesouro.gov.br/siconfi/pages/public/consulta_finbra/finbra_list.jsf

## Como rodar
Abra o PowerShell na pasta `statworld` e digite:

```
node scripts/educacao-gasto/baixar.mjs
```

Demora de 20 minutos a mais de uma hora: é uma consulta por prefeitura (são 5.571). O ano é escolhido sozinho: o mais recente em que pelo menos 20 estados já entregaram.

## O que ele cria
- `dados/educacao/brasil-gasto.json`: estados (governo do estado e prefeituras) e cada prefeitura do Brasil.
- `dados/educacao/brasil-<uf>-gasto.json`: prefeituras do estado.

## Quando roda
À mão, uma vez por ano (em maio ou junho, quando as declarações do ano anterior já chegaram).

## Se der erro
"O Siconfi não respondeu": a internet ou o Tesouro caíram. Rode de novo: as respostas já baixadas ficam numa pasta temporária (`statworld-siconfi-educacao`) e ele continua de onde parou.
