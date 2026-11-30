# Pedido ao Claude Design: tema Educação (Brasil, estados e municípios)

Antes de colar, escolha no Claude Design o Design System **StatWorld** (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD). Depois copie o texto abaixo e cole.

---

O StatWorld ("Os números do mundo, explicados.") já tem no ar os temas **Economia**, **Demografia** e **Saúde**: Brasil por estado e São Paulo por município (mapa dos municípios em cinzas, com o destaque na cor da bandeira do estado), com a ficha do município. Na Demografia e na Saúde você criou formas próprias (população ao vivo com selo de estimativa, pirâmide com ▶, halteres, cada 100 pessoas, barras 100%, faixa provável para números pequenos) e elas funcionaram. Agora vem o tema **Educação**.

Use o Design System **StatWorld** (tokens, componentes, ícones, tema claro e escuro). Mantenha o que já existe: cabeçalho, abas em dois níveis, ficha, selos (Censo, Anual, Mensal, Estimativa, Projeção, Preliminar), carimbo "fonte · data" e "sem dado" com hachura.

**Use a criatividade:** proponha a melhor forma para cada assunto, mesmo que o site ainda não tenha nada parecido. Nem todo dado fica melhor em mapa. O dono escolhe depois o que entra.

**Nada de cara de relatório nem de "feito por IA":** sem gradiente roxo, neon ou vidro fosco, sem ícones genéricos em grade, sem texto de marketing. Quero ponto de vista autoral, letras com peso (nada de traço fino demais) e pelo menos uma forma que dê vontade de compartilhar, como o mapa do Agro, que mostra **o que** cada lugar é e não só **quanto**.

## O que existe de dado (fontes oficiais; números ainda a conferir)
Quase tudo vem do **INEP** (Ministério da Educação) e existe **por município**, muitas vezes por escola:
- **Quem está na escola:** matrículas por etapa (creche, pré-escola, anos iniciais, anos finais, ensino médio, EJA, educação profissional, educação especial), por rede (federal, estadual, municipal, privada), por ano desde 2007 (Censo Escolar, anual).
- **As escolas:** número de escolas e o que elas têm: internet, biblioteca, laboratório de ciências, quadra, água tratada, esgoto, acessibilidade (Censo Escolar).
- **Os professores:** número de docentes, formação (com curso superior na área em que dão aula), alunos por turma (Censo Escolar).
- **Quem avança e quem fica para trás:** taxas de aprovação, reprovação e abandono; distorção idade-série (alunos 2 anos ou mais atrasados) (INEP, Indicadores Educacionais).
- **O quanto se aprende:** IDEB por etapa e rede, de 2005 a 2023, a cada 2 anos, com a meta; notas do SAEB em português e matemática; alfabetização no 2º ano (Indicador Criança Alfabetizada).
- **ENEM:** notas médias por área e redação, por município de residência ou da escola (anual).
- **Ensino superior:** matrículas, cursos, ingressantes e concluintes, pública × privada, presencial × a distância (Censo da Educação Superior).
- **A população adulta:** taxa de analfabetismo e anos de estudo; o Censo 2022 tem por município; a PNAD Contínua tem por estado e por ano (IBGE).
- **Quanto se gasta:** gasto por aluno e o FUNDEB por estado e município (FNDE, SIOPE), e o gasto em educação da classificação internacional **COFOG**, que o site já usa nas Contas públicas.
- **Comparação internacional:** níveis da classificação **ISCED** (UNESCO) e o PISA (só países), para quando o site tiver o mundo.

## Ideias (pode mudar tudo)
- "Para cada 100 crianças que entram no 1º ano, quantas terminam o ensino médio na idade certa" (um funil ou um caminho que vai perdendo gente).
- O IDEB como "quanto falta para a meta", por etapa, e a evolução desde 2005.
- "A escola típica de cada lugar": o que ela tem e o que falta (internet, biblioteca, quadra), como um desenho que muda ao trocar o lugar.
- Rede pública × privada: quem estuda onde, em cada etapa.
- Analfabetismo por idade: os mais velhos e os mais novos, mostrando a mudança entre gerações.
- ENEM: as notas de cada lugar, comparadas ao estado e ao país, sem ranking de "pior cidade".
- Ficha do município com os números de Educação comparados ao estado e ao país.

## Cuidados obrigatórios
- **Linguagem neutra e respeitosa.** Nada de "pior escola", "cidade mais burra" ou alarme. Os números falam sozinhos, com a explicação do que medem.
- **Taxas, não só totais.** Comparar por aluno, por habitante ou por faixa de idade.
- **Números pequenos variam muito.** Municípios com poucas escolas ou poucos alunos precisam de aviso ou de média de vários anos. O INEP não divulga o IDEB quando há poucos alunos: isso é "sem dado", nunca zero.
- **Comparar o comparável:** rede pública e privada, etapas e anos diferentes não se misturam sem aviso. O ENEM depende de quem faz a prova (não é toda a população).
- **Anos diferentes por fonte:** o IDEB é a cada 2 anos, o Censo Escolar é anual, o Censo do IBGE é de 2022. Cada número com o seu ano e o seu selo.
- Nenhum anúncio perto de mapa, ficha ou gráfico. Nada de fotos de crianças identificáveis.

## Níveis
- **Brasil por estado** e **estado por município**, no mesmo molde das rodadas 5, 6 e 7 (busca, filtro por região, ranking longo, "312º de 645").
- Proponha as **abas** do tema, em grupos, e o que cada uma mostra em cada nível. Use as situações já existentes quando o dado não existir no nível: "só o número do estado", "sem dado neste nível" ou "em breve".
- Se fizer sentido, proponha também como seria um nível **escola** no futuro (só o desenho; não precisa ser completo).

## Telas que preciso (claro e escuro, desktop 1440 e celular 375)
1. Visão geral de Educação do Brasil.
2. Uma tela de cada aba que você propuser, com a melhor forma para aquele dado.
3. Educação de São Paulo por município (Visão geral) e uma aba com uma forma que não seja mapa.
4. A ficha de um município com os números de Educação.

## Restrições
- Nada exclusivo do Brasil nem de São Paulo: nomes, níveis, etapas, cores e textos vêm de configuração (outros países têm outras etapas; use a ISCED como ponte).
- Nada de números inventados: textos de exemplo marcados ("00,0") com o selo "exemplo".
- Todo número com fonte, data e selo de frequência. "Sem dado" com hachura, nunca zero.
- Funcionar com teclado e leitor de tela. No celular, textos curtos.
- Nada de faixas "… hoje" no topo das abas.
- De preferência **um código só** para todas as abas e níveis, como na Saúde (`molde-saude.js`), com a configuração separada.

---

Quando receber, coloque os arquivos numa pasta nova `design/rodada-13-educacao/` e avise o Claude.
