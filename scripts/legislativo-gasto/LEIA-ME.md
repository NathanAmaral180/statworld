# Quanto custa o Legislativo

**O que busca:** Siconfi (Tesouro Nacional), Declaração de Contas Anuais, Anexo I-E (despesa por função), **função 01 Legislativa**, despesas liquidadas, de cada governo estadual e de cada município. API: https://apidatalake.tesouro.gov.br/ords/siconfi/tt/dca

**Como rodar** (na pasta `statworld`):
```
node scripts/legislativo-gasto/baixar.mjs
```
Uma consulta por município (uns 15 minutos). As respostas ficam guardadas na pasta temporária `statworld-siconfi-legislativo`: se cair no meio, rodar de novo continua de onde parou. O ano é o mais recente em que pelo menos 20 estados já entregaram.

**O que gera:** `dados/politica/brasil-legislativo-gasto.json`
- `estados`: o governo do estado (Assembleia Legislativa + Tribunal de Contas do estado, e dos municípios onde houver), com as subfunções Ação Legislativa (031) e Controle Externo (032) separadas, e a soma das câmaras municipais.
- `municipios`: a Câmara de Vereadores de cada cidade (em São Paulo e no Rio de Janeiro, também o Tribunal de Contas do Município).
- O "por habitante" é calculado no site, com a população do IBGE.

**Cuidado:** a função Legislativa dos estados **inclui o Tribunal de Contas**. O texto da página precisa dizer isso. `null` = não entregou a declaração (nunca zero).

**Se der erro:** "O Siconfi não respondeu": espere e rode de novo (o script tenta 10 vezes cada consulta).
