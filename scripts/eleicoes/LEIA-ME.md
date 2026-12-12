# Eleições (TSE)

Baixa o resultado das **eleições gerais** do Portal de Dados Abertos do TSE e resume:
- **Presidente, governador e senador:** votos de cada candidato no 1º e no 2º turno, comparecimento, abstenção, votos válidos, brancos e nulos. Brasil (com o exterior), exterior sozinho, cada estado, os municípios e as zonas eleitorais de um estado (padrão: São Paulo).
- **Deputados federais, estaduais e distritais:** quem foi eleito (com os votos), bancadas por partido em cada estado (e no Brasil, para a Câmara), votos de cada partido (nominais + legenda) e, nos municípios do estado, os 5 mais votados.
- **Candidatos:** só dados públicos da candidatura: nome de urna, número, partido, federação, coligação, gênero, cor ou raça, idade na eleição, escolaridade, ocupação e situação (eleito, 2º turno, não eleito, suplente). **Nunca CPF, e-mail ou título de eleitor**, que vêm no arquivo do TSE e são descartados.

Fontes (arquivos .zip em https://cdn.tse.jus.br/estatistica/sead/odsele/, página https://dadosabertos.tse.jus.br/):
- `votacao_candidato_munzona_<ano>.zip`: votos por candidato, município e zona. São uns 460 MB, ou 6 GB descompactado; o script lê de dentro do .zip, sem descompactar.
- `detalhe_votacao_munzona_<ano>.zip`: aptos, comparecimento, abstenção, brancos e nulos.
- `votacao_partido_munzona_<ano>.zip`: votos de legenda e nominais por partido.
- `consulta_cand_<ano>.zip`: os candidatos.
- Lista de municípios do IBGE (API de localidades), para trocar o código de município do TSE pelo do IBGE.

## Como rodar
Abra o PowerShell na pasta `statworld` e digite:

```
node scripts/eleicoes/baixar.mjs
```

Na 1ª vez, baixa uns 500 MB e demora uns 10 minutos; depois usa os arquivos guardados.
- Outro ano: `$env:ANO=2022`.
- Outro estado nos municípios: `$env:UF="MG"`.
- Para baixar de novo (o TSE atualiza os arquivos quando muda alguma decisão): `$env:NOVO=1`.

Gera:
- `dados/politica/brasil-eleicoes-<ano>.json`: Brasil e estados, mais a lista de candidatos (chave = número sequencial do candidato no TSE, `SQ_CANDIDATO`).
- `dados/politica/brasil-<uf>-eleicoes-<ano>.json`: os municípios (código do IBGE) e as zonas (`<município>-<zona>`) do estado, mais a tabela TSE → IBGE.

## Conferência
- O script soma os votos dos candidatos e dos partidos e compara com os votos válidos de cada estado. Se não bater, escreve "AVISOS" no fim.
- Conferido em 10 dez 2026 com a divulgação do TSE: presidente no 2º turno, 64.256.232 × 59.826.041 votos (51,79% × 48,21% dos válidos), abstenção de 19,2%; no 1º turno, 47,03% × 45,16% e abstenção de 21,08%. Bateu exatamente.

## Cuidados
- **Pendentes:** se o TSE ainda não publicou quem foi eleito num estado (todos os deputados com a situação em branco), o estado vai para `pendentes`. Os votos por partido ficam `null` ali e as bancadas e a soma do Brasil ficam sem esse estado: nunca zero. Em 10 dez 2026, os deputados federais e estaduais do **Amapá** estavam assim (última totalização em 19 out). Rode de novo mais tarde para ver se o TSE fechou.
- No Senado de 2026 cada eleitor tinha 2 votos (2 vagas por estado): os votos válidos somam quase o dobro do comparecimento.
- O TSE atualiza os arquivos quando há recontagem ou decisão da Justiça; a data de geração fica em `fonte.arquivosGeradosEm`.

## Se der erro
- **"Sem código do IBGE":** o TSE escreve o nome de alguma cidade diferente do IBGE. Acrescente o par em `APELIDOS`, no começo do script (ex.: `'SP|MOJI MIRIM': 'MOGI MIRIM'`).
- **"O IBGE não respondeu":** tente de novo mais tarde.
- **Erro no curl ou arquivo corrompido:** apague a pasta temporária `statworld-eleicoes` (no PowerShell: `Remove-Item -Recurse $env:TEMP\statworld-eleicoes`) e rode de novo.
- **O TSE mudou o nome de alguma coluna:** o script não acha o campo e os números vêm zerados. Abra o `leiame.pdf` que vem dentro do .zip e ajuste o nome no script.

## Outros programas desta pasta (11 dez 2026)
Todos usam `comum.mjs` (download do TSE, leitura dos CSV sem descompactar, ligação TSE → IBGE pelo nome com a lista `APELIDOS`).

### `municipais.mjs` — prefeitos e vereadores (eleição de 2024)
- Busca no TSE: `consulta_cand`, `consulta_vagas`, `detalhe_votacao_munzona` e `votacao_candidato_munzona` de 2024.
- Gera `dados/politica/brasil-municipais-2024.json` (as 5.569 cidades com eleição, pelo código do IBGE) e `brasil-sp-municipais-2024.json` (cidades de SP: candidatos a prefeito com votos por zona e lista de vereadores).
- **Prefeito:** vale a eleição mais recente com alguém eleito; as eleições suplementares ("Eleição Extraordinária") estão no mesmo arquivo de 2024. `cassacaoComRecurso`: o TSE marca a cassação, mas ainda cabe recurso (ex.: Campinas, dez 2026). `semEleito`: nenhum eleito nos dados (eleição anulada, candidatura barrada ou suplementar sem resultado; 12 cidades em dez 2026).
- **Câmara:** vagas do TSE, eleitos, partidos, mulheres, cor ou raça e idade. `pendentes`: vagas ainda sem eleito nos dados (22 câmaras em dez 2026, todas com situação "#NULO" no TSE), nunca zero.
- Conferido: PSD 890, MDB 860 e PP 746 prefeituras (dez 2026); as notícias do fim de 2024 davam PSD 885, MDB 853 e PP 746 (antes das suplementares e decisões da Justiça).
- Rodar: `node scripts/eleicoes/municipais.mjs` (~130 MB).

### `filiados.mjs` — filiados a partidos
- Busca: `filiacao_partidaria/perfil_filiacao_partidaria.zip` (números já somados, sem nomes; ~230 MB, 3,5 GB descompactado) e os eleitores aptos de 2026.
- Gera `dados/politica/brasil-filiados.json`: Brasil, estados e municípios, total, por partido e gênero, e "por mil eleitores".
- Conferido: 16,1 milhões de filiados em nov 2026 (101 por mil eleitores).

### `campanha.mjs` — gastos de campanha (eleições gerais de 2026)
- Busca: `prestacao_contas/prestacao_de_contas_eleitorais_candidatos_2026.zip` (~380 MB) e os votos de cada candidatura.
- Gera `dados/politica/brasil-campanha-2026.json`: cada candidatura (mesma chave do TSE de `brasil-eleicoes-2026.json`) com despesas contratadas e pagas, receitas por fonte (FEFC, Fundo Partidário, outros) e origem, parte estimável e votos por turno; somas por partido e cargo. Sem CPF/CNPJ nem nomes de doadores e fornecedores.
- O gasto é o **declarado pelas campanhas**; a Justiça Eleitoral ainda julga as contas.

## Se aparecer "Sem código do IBGE"
O TSE escreve o nome da cidade diferente do IBGE (ex.: "MUNHOZ DE MELLO" × "Munhoz de Melo") ou a cidade mudou de nome (ex.: Governador Edison Lobão → Ribeirãozinho do Maranhão). Acrescente o par em `APELIDOS`, no `comum.mjs`, e rode de novo.
