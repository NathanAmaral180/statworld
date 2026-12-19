# Desmatamento (INPE, PRODES)

**O que busca:** duas medidas que **nunca se somam**:
1. **Amazônia Legal:** a taxa oficial de desmatamento por ano e por estado, de 1988 até o último ano.
2. **Outros biomas** (Cerrado, Caatinga, Mata Atlântica, Pampa e Pantanal): a soma da área de cada polígono desmatado, por ano e estado.

**De onde:** TerraBrasilis, do INPE (https://terrabrasilis.dpi.inpe.br/), licença CC BY-SA 4.0.
- taxas: arquivo `rates<ANO>.json` do painel do PRODES;
- biomas: servidor de mapas (WFS), camadas `prodes-<bioma>-nb:yearly_deforestation`.

**Como rodar** (de dentro da pasta `statworld`):

```
node scripts/ambiente-desmatamento/prodes.mjs
```

São uns 6 milhões de polígonos: a primeira vez leva cerca de meia hora. Cada página baixada fica guardada 7 dias na pasta temporária `statworld-prodes`; se parar no meio, é só rodar de novo que ele continua de onde estava.

**Gera:** `dados/ambiente/brasil-desmatamento.json`.

**Cuidados:**
- O **ano do PRODES vai de agosto a julho**: "2026" é agosto de 2025 a julho de 2026.
- **Estimativa:** o último ano da Amazônia Legal sai primeiro como estimativa. Quando o INPE publicar o valor fechado, tire o ano de `ESTIMATIVA` no script e rode de novo.
- **Blocos de anos:** em parte da série, um mapa junta mais de um ano (por exemplo, 2001 a 2004). O arquivo guarda `de` e `ate` de cada bloco; a página mostra a média por ano.
- No arquivo do INPE, 1993 e 1994 têm o mesmo valor em todos os estados da Amazônia Legal.
- Poucos polígonos vêm sem estado: contam no total do bioma (`porUF.SEM`), mas em nenhum estado.
- O Cerrado vai até 2026; os outros, até 2025 (conferido em 18 dez 2026).

**Conferência:** o script para se
- os valores de 1988 não forem os da tabela oficial;
- o número de polígonos baixados não for igual ao que o servidor informa;
- o Cerrado de 2026 ficar a mais de 60 km² dos 5.516,69 km² publicados pelo INPE.

**Se der erro:**
- "Não consegui baixar": o servidor do INPE cai às vezes. Rode de novo; ele continua de onde parou.
- "Conferência falhou … polígonos": o INPE atualizou a camada no meio do download. Apague a pasta temporária `statworld-prodes` e rode de novo.
- Ano novo: rode com `ANO=2027` e confira o novo valor do Cerrado na página do INPE.
