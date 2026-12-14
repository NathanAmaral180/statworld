# Script: crimes registrados (Sinesp e SSP-SP)

## O que faz
Busca os **crimes registrados pelas polícias**, mês a mês, para a aba "Crimes registrados" do tema Segurança:

- `sinesp.mjs`: os **27 estados** (Sinesp, do Ministério da Justiça e Segurança Pública). Por exemplo, homicídio doloso, feminicídio, latrocínio, estupro, roubo e furto de veículo, roubo de carga, tráfico de drogas, armas apreendidas e mandados de prisão cumpridos.
- `ssp-sp.mjs`: os **645 municípios de São Paulo** (Secretaria da Segurança Pública de SP), pela estatística oficial dela: homicídio, latrocínio, estupro, roubo, furto, roubo e furto de veículo, roubo de carga, lesão corporal e mortes no trânsito. Traz também a produtividade policial do estado (prisões, flagrantes, armas e drogas apreendidas).

**Registro não é o mesmo que crime.** Só entra o que alguém foi registrar na polícia, e cada estado classifica do seu jeito. Para comparar mortes entre estados, o site usa o SIM, do Ministério da Saúde, em `scripts/seguranca-mortes/`. As duas bases nunca são somadas:

- o SIM conta pelo lugar onde a pessoa morava;
- a polícia conta pelo lugar onde o crime aconteceu.

## De onde vêm os dados
- Sinesp: página "Base de Dados e Notas Metodológicas dos Gestores Estaduais – Sinesp VDE", com uma planilha por ano (`bancovde-AAAA.xlsx`, desde 2015): https://www.gov.br/mj/pt-br/assuntos/sua-seguranca/seguranca-publica/estatistica/dados-nacionais-1/base-de-dados-e-notas-metodologicas-dos-gestores-estaduais-sinesp-vde-2022-e-2023
  - Nessa mesma página, cada estado explica os meses que não informou. Exemplo: Minas Gerais e Rio de Janeiro não mandaram 2025.
- SSP-SP: página "Dados mensais", https://www.ssp.sp.gov.br/estatistica/dados-mensais.
  - O script usa o serviço de dados que a própria página consulta (`https://www.ssp.sp.gov.br/v1/OcorrenciasMensais/...`), sem cadastro.
  - É a **estatística oficial** da SSP, não o número de boletins: a própria SSP avisa que as planilhas de boletins são outra coisa.

## Como rodar
```
node scripts/seguranca-crimes/sinesp.mjs
node scripts/seguranca-crimes/ssp-sp.mjs
```
- O Sinesp baixa cerca de 25 MB por ano e cada planilha tem uns 330 MB por dentro. A leitura demora alguns minutos.
- As planilhas ficam guardadas por 2 dias numa pasta temporária (`statworld-sinesp`). Para abrir o .xlsx, o script usa o 7-Zip do pacote `7zip-bin`, que vem com `npm install`.
- A SSP-SP faz cerca de 3.200 consultas (645 cidades × anos desde 2022), 4 por vez, e leva alguns minutos. Para começar de outro ano: `PRIMEIRO=2019 node scripts/seguranca-crimes/ssp-sp.mjs`.

## O que gera
- `dados/seguranca/brasil-ocorrencias.json`: `valores[crime][UF][ano]` = 12 meses. Também traz `faltam` (os estados que não informaram em cada ano), `ultimoMes` e a lista de crimes com o que cada um conta: `vitimas` (pessoas) ou `ocorrencias` (registros).
- `dados/seguranca/brasil-sp-ocorrencias.json`: `valores[códigoIBGE][ano][crime]` = 12 meses. Também traz o estado inteiro, a produtividade policial, os meses publicados de cada ano e a conferência "soma das cidades × estado".

## Regras
- **Mês não informado = `null`, nunca zero.** No Sinesp, o zero quer dizer "nenhum caso registrado" (as notas dos estados dizem isso); célula vazia quer dizer "não informado".
- Só entram as polícias dos estados ("Estadual"). As linhas da Polícia Federal e da Polícia Rodoviária Federal ficam de fora.
- Algumas linhas do Sinesp se repetem no mesmo mês (tentativa de homicídio, estupro). A nota do Ministério manda somar, e o script soma.

## Conferências automáticas
- Sinesp: os homicídios dolosos do Brasil em 2024 têm de ficar entre 30 e 45 mil. O Mapa da Segurança Pública 2025 dá cerca de 35 mil.
- SSP-SP:
  - os 645 municípios precisam ter código do IBGE;
  - a soma das cidades não pode passar de 2% de diferença do total do estado.

## Se der erro
- **"A página do Sinesp não lista nenhuma planilha"**: o Ministério mudou o endereço. Procure "Sinesp VDE base de dados" no gov.br/mj e troque `PAGINA` e `ARQ` no começo do `sinesp.mjs`.
- **"As colunas da planilha do Sinesp mudaram"**: abra uma planilha e confira a ordem das colunas no `sinesp.mjs`.
- **"Municípios da SSP sem código do IBGE"**: a SSP escreve o nome diferente do IBGE. Acrescente o par em `APELIDOS`, no `ssp-sp.mjs`.
- **"A SSP não respondeu"**: o site estava fora do ar. Tente de novo mais tarde.
- **Diferença acima de 2%**: anote o crime e o ano e confira na página "Dados mensais" da SSP antes de mudar o limite.
