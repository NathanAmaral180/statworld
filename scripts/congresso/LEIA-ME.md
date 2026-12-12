# Congresso: Câmara dos Deputados e Senado

**O que busca:** dados abertos oficiais da Câmara (https://dadosabertos.camara.leg.br/) e do Senado (https://www12.senado.leg.br/dados-abertos e https://www.senado.leg.br/transparencia).

**Como rodar** (na pasta `statworld`):
```
node --max-old-space-size=4096 scripts/congresso/baixar.mjs
```
Baixa ~500 MB para a pasta temporária `statworld-congresso` e consulta o histórico de cada deputado (uns 650 pedidos à API). Ano: `ANO=2026` (padrão).

**O que gera** (pasta `dados/politica/`):
- `brasil-camara-<ano>.json`: os 513 deputados em exercício (nome, partido, estado, endereço da foto oficial), cota parlamentar no ano (valor líquido) e por tipo de gasto, presença no Plenário, propostas apresentadas, partido no início e hoje (troca de partido e fusões), bancadas na posse e hoje, cota por estado e "o Congresso trabalhando" (projetos de lei e MPs por ano, desde 2019).
- `brasil-camara-votacoes-<ano>.json`: votações nominais do Plenário com o voto de cada deputado e a orientação de cada bancada.
- `brasil-senado-<ano>.json`: senadores em exercício (nome, partido, estado, gênero, foto oficial) e cota (CEAPS) no ano e por tipo.

**Como cada número é feito:**
- **Presença:** sessões deliberativas do Plenário (encerradas) com presença registrada ÷ sessões em que a pessoa estava **no exercício do mandato** (licenças e o tempo antes de assumir não contam). Não mostra justificativas de falta. Quem assumiu há pouco tem poucas sessões: o número de sessões vai junto.
- **Propostas:** PL, PLP, PEC e PDL apresentados no ano como autor(a) principal (requerimentos não contam).
- **Troca de partido:** partido no início da legislatura (ou ao assumir) × hoje. Fusões e incorporações (PSC → Podemos, PTB e Patriota → PRD, PROS → Solidariedade) não contam como troca (`FUSOES` no script).
- **Projetos que viraram lei:** pelo ano em que o projeto foi apresentado; "viraram lei" até a data da consulta (situação "Transformado em Norma Jurídica"). MPs: só quantas foram editadas por ano (a conversão em lei aparece em outro projeto, o PLV).
- Nunca CPF nem e-mail.

**Conferido (11 dez 2026):** bancadas na posse iguais ao resultado de 2022 (PL 99, PT 69, União 59); 93 sessões deliberativas do Plenário em 2026; 159 deputados trocaram de partido.

**Se der erro:**
- "heap out of memory": rode com `--max-old-space-size=4096`, como acima.
- "Sem resposta" da API: a Câmara cai às vezes; espere e rode de novo (os arquivos já baixados ficam guardados; `NOVO=1` baixa de novo).
- Senador "sem gasto de cota encontrado pelo nome": o CEAPS escreve o nome diferente; veja o nome no arquivo e ajuste a ligação no script. (Em dez 2026, Jorge Kajuru não aparece no CEAPS: fica `null`, nunca zero.)
