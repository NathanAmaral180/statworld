# Aeroportos: passageiros, carga e rotas (ANAC)

**O que busca:** o movimento de cada aeroporto do Brasil, mês a mês, desde 2010:
- passageiros embarcados e desembarcados, com a parte internacional;
- carga;
- decolagens;
- as 15 rotas mais voadas a partir de cada aeroporto no último ano completo.

**De onde:** Agência Nacional de Aviação Civil (ANAC), "Dados Estatísticos do Transporte Aéreo". É um arquivo só, com todos os voos de todas as empresas desde 2000, uma linha por empresa × trecho × mês (~360 MB):
https://sistemas.anac.gov.br/dadosabertos/Voos%20e%20opera%C3%A7%C3%B5es%20a%C3%A9reas/Dados%20Estat%C3%ADsticos%20do%20Transporte%20A%C3%A9reo/

**Como rodar** (de dentro da pasta `statworld`):

```
node scripts/transporte-aeroportos/anac.mjs
```

Baixa o arquivo, que fica guardado 2 dias na pasta temporária `statworld-anac`, e lê aos pedaços. Leva de 2 a 5 minutos.

**Gera:** `dados/transporte/brasil-aeroportos.json`, com `aeroportos[código ICAO]`:
- nome e estado;
- `anos[AAAA]`, com `pax`, `paxInternacional`, `cargaKg` e `decolagens`, 12 meses cada;
- `rotas`.

**Regras:**
- Movimento = embarcados + desembarcados, pagos e grátis. Um passageiro de voo doméstico conta no aeroporto de saída e no de chegada.
- Mês sem nenhum voo comercial = 0, porque o arquivo cobre todas as empresas. Mês ainda não publicado = `null`.

**Conferência:** Guarulhos em agosto de 2026 precisa dar perto de 4,2 milhões, como a ANAC divulgou. O script deu 4.278.486.

**Se der erro:** "não achei a coluna": a ANAC mudou o nome de uma coluna; ajuste a lista no script.
