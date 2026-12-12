# Cores dos partidos (tema Política)

**O que faz:** escolhe a cor de cada partido nos gráficos e mapas de Política, seguindo a folha de cores do design (rodada 8, `design/rodada-8-politica/`, tela Cores):
- cada partido entra só com o **tom** (matiz) de uma cor do **logo oficial**; a claridade e a força são iguais para todos (nenhum partido fica mais vivo ou mais "bonito");
- dois partidos com tons a menos de 25° se afastam igualmente;
- no máximo 10 partidos com cor; os outros em cinza, sempre com o nome escrito.

**De onde vêm as cores:** medidas pixel a pixel nos logos oficiais publicados na Wikipédia / Wikimedia Commons (11 dez 2026). Os sites dos partidos não publicam o código da cor em texto. Logos usados: PT (2021), PL, União Brasil, Progressistas, PSD, MDB (2017), Republicanos, PSB, Podemos, PSOL (roxo).

**Como rodar** (na pasta `statworld`):
```
node scripts/politica-cores/escolher.mjs
```
Ele testa todas as combinações de cores dos logos e fica com a que muda menos as cores (pesando pelo tamanho da bancada). Copie os valores `h` para `src/config/temas/politica.json` (`partidos.lista.<sigla>.h`) e anote em `corOficial` a cor usada.

**Resultado de 11 dez 2026:** quase todos usam a cor principal do logo. PSD (verde) e Republicanos (amarelo) usam outra cor do próprio logo, porque o azul deles ficaria colado no azul do PL. Nenhum tom mudou mais de 22°. PSDB e PDT ficaram fora dos 10 (cinza).

**Quando refazer:** a cada eleição (mudam os 10 maiores) ou quando um partido trocar de logo: atualize `CORES` e `PESO` no script.
