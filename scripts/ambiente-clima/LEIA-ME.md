# Chuva e calor (INMET)

**Como rodar:** `node scripts/ambiente-clima/inmet.mjs [pasta]` (baixa perto de 300 MB na primeira vez; depois de baixado, uns 40 segundos). Com a pasta, usa os arquivos que já estão lá.
**Saída:** `dados/ambiente/brasil-clima.json` (estações, mês a mês, extremos do ano e normais) e `dados/ambiente/brasil-clima-cidades.json` (cidade → estação mais perto e estação mais perto que tem normal). Usados na aba `/meio-ambiente/chuva-e-calor`.
**Quando:** uma vez por mês (o INMET costuma fechar o mês no começo do seguinte). Não está na atualização diária. Em janeiro, trocar `ANOS`.

**De onde vem**
- Medidas de hora em hora: `portal.inmet.gov.br/uploads/dadoshistoricos/<ano>.zip`. Estações: `apitempo.inmet.gov.br/estacoes/T`.
- Normais 1961–1990, 1981–2010 e 1991–2020: `portal.inmet.gov.br/normais` (planilhas .xls e .xlsx, lidas por `planilha.mjs`).
- Sede de cada cidade: IBGE, Localidades do Brasil 2022. Malha dos estados: a mesma do mapa do site.
- O INMET recusa o `curl` (a ligação cai); o Node entra normalmente.
- Avisos de hoje: não passam por aqui. O navegador de quem visita lê direto do INMET (está dito na página de privacidade).

**Regras**
- As horas do arquivo são de Londres (UTC): viram a hora de cada estado antes de formar o dia.
- Chuva do mês só entra com 95% das horas medidas. Temperatura, com no máximo 5 dias perdidos (dia medido = 22 horas ou mais). O resto é sem dado.
- A máxima do mês é a média das máximas de cada dia, como no normal.
- Entra a estação com 6 meses ou mais de medida no ano atual. Normal só se foi medido a até 10 km e 100 m de altitude.
- **Defeitos descartados:** salto de mais de 10 °C em uma hora; calor ou frio 8 °C além da vizinha que mais sentiu no mesmo dia; medidor de chuva travado (quase zero quando as vizinhas mediram muito). O programa mostra quantos foram. Regra mais dura joga fora onda de calor e friagem de verdade (já aconteceu no teste: Bertioga e Rio Branco).
- O cadastro do INMET às vezes traz a cidade errada (Lençóis aparece como Alagoinhas): vale primeiro o nome da estação.
- Estação nova com nome sem acento: incluir em `NOMES`.

**Conferido em 20 dez 2026:** 112 estações refeitas por outro programa, 5.577 valores iguais e 6 diferentes (meses com dia descartado). São Paulo (Mirante) somou 0,99 da chuva normal em três anos.
