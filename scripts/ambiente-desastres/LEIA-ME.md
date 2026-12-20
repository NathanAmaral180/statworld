# Desastres registrados (Atlas Digital de Desastres no Brasil, Defesa Civil Nacional)

**Como rodar:** `node scripts/ambiente-desastres/atlas.mjs` (baixa um arquivo de 86 MB na primeira vez; depois leva uns 5 segundos).
**Saída:** `dados/ambiente/brasil-desastres.json`. Usado na aba Desastres do tema Meio ambiente (`src/lib/ambiente-desastres.ts`).
**Quando:** uma vez por ano, quando sai a versão nova (a de 1991 a 2025 saiu em agosto de 2026). Não está na atualização diária.

- O programa acha o arquivo mais novo sozinho na página de downloads do Atlas.
- Cada linha é um **registro feito por uma prefeitura**. Nem todo desastre é registrado e o registro melhorou com o tempo: nunca dizer que os desastres aumentaram só porque há mais registros.
- **Mortes não vão para a página (19 dez 2026):** o arquivo não traz os rompimentos de barragens de Mariana (2015) e Brumadinho (2019), e há registros de seca com números estranhos de mortos. O campo fica guardado em `danos`, só para conferência.
- Desabrigados e desalojados são contagens por evento: a mesma pessoa pode aparecer em vários. Não somar como se fossem pessoas diferentes.
- Conferência no fim: 76.190 registros, Campinas 25, Borá 2 (versão 1.1 de agosto de 2026). Numa versão nova, conferir à mão e trocar esses números.
