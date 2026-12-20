# Emissões de gases de efeito estufa (SEEG, versão 14)

**Como rodar:** `node scripts/ambiente-emissoes/seeg.mjs [planilha.xlsx]` (uns 15 segundos). Sem o caminho, baixa a planilha municipal (229 MB). O site do SEEG recusa programas (erro 403): se o download falhar, baixe pelo navegador em seeg.eco.br/dados ("municípios, CO₂e GWP-AR5") e passe o caminho.
**Saída:** `dados/ambiente/brasil-emissoes.json` (Brasil e estados, 1990 a 2025: setores, 18 fontes e remoções) e `dados/ambiente/brasil-emissoes-municipios.json` (cada cidade, só 2025). Usados na aba Emissões (`src/lib/ambiente-emissoes.ts`).
**Quando:** uma vez por ano (a versão 14 saiu em outubro de 2026). Não está na atualização diária. Trocar `VERSAO`, `FIM` e `URL`. Cada versão refaz todos os anos: nunca juntar versões.

- **Bruta** = linhas "Emissão". **Líquida** = bruta + "Remoção" (negativa). Ficam fora "Emissão NCI", "Remoção NCI" (não entram no inventário nacional) e "Bunker" (avião e navio para fora do país). É a conta que o próprio SEEG divulga.
- Começa em 1990: antes disso não há conta do uso da terra.
- Parte das emissões não tem estado (57 mi t em 2025, entram só no Brasil) ou tem estado e não tem cidade.
- Em 24 cidades a estimativa de resíduos fica abaixo de zero. O arquivo guarda como veio; a página mostra essas cidades sem total.
- O código da cidade é "1" + código do IBGE. Categoria nova na planilha para o programa: incluir em `FONTES` e dar o nome em `ambiente.json`.
- Por pessoa: população estimada do IBGE do mesmo ano. Ela fica guardada dentro dos dois arquivos, porque `dados/demografia` só tem os dois anos mais recentes. Boa Esperança do Norte (MT), cidade nova, não tem população no arquivo.
