# Script: gasto público em saúde (tema Saúde)

## O que faz
Busca no **Siconfi** (Tesouro Nacional) quanto cada **governo estadual** e cada **prefeitura** do Brasil gastou com **saúde** no último ano: função 10 (Saúde), despesas liquidadas, da Declaração de Contas Anuais (Anexo I-E, "despesa por função").

- **Estado** (mapa do Brasil): governo do estado + todas as prefeituras do estado, por habitante. Também a parte de cada um ("quem gasta").
- **Município** (mapa de SP): só a prefeitura, por habitante.

**O que entra e o que não entra:**
- entra o dinheiro que a **União repassa pelo SUS** a estados e prefeituras (ele passa pelo orçamento deles);
- **não** entra o que o Ministério da Saúde gasta diretamente (hospitais federais, compra centralizada de vacinas), nem planos e consultas particulares;
- no município não entra o que o governo do estado gasta na cidade (hospitais estaduais), porque as contas não separam isso por município.

Quando alguma prefeitura não entregou a declaração, a soma do estado usa o gasto por habitante das que entregaram (o arquivo diz quantas entregaram). No mapa de municípios, a prefeitura que não entregou aparece como "sem dado".

## De onde vem
- API do Siconfi: https://apidatalake.tesouro.gov.br/ords/siconfi/tt/dca (sem chave)
- Página de consulta: https://siconfi.tesouro.gov.br/siconfi/pages/public/consulta_finbra/finbra_list.jsf

## Como rodar
Abra o PowerShell na pasta `statworld` e digite:

```
node scripts/saude-gasto/baixar.mjs
```

Demora uns 20 minutos: é uma consulta por prefeitura (são 5.571). O ano é escolhido sozinho: o mais recente em que pelo menos 20 estados já entregaram (as declarações saem até 30 de abril do ano seguinte).

## O que ele cria
- `dados/saude/brasil-gasto.json`: Brasil (`BR`) e estados.
- `dados/saude/brasil-<uf>-gasto.json`: municípios.

## Quando roda
À mão, uma vez por ano (em maio ou junho, quando as declarações do ano anterior já chegaram).

## Se der erro
"O Siconfi não respondeu": a internet ou o Tesouro caíram. Rode de novo: as respostas já baixadas ficam guardadas numa pasta temporária (`statworld-siconfi`) e ele continua de onde parou. Para baixar tudo de novo do zero, apague essa pasta.
