# Mortes violentas (tema Segurança)

**O que busca:** as mortes por causas externas do **SIM** (Sistema de Informações sobre Mortalidade, Ministério da Saúde), contadas pelo lugar onde a pessoa **morava**:
- **homicídio** = agressões (CID-10 X85–Y09) + intervenções legais (Y35–Y36), a mesma conta do Atlas da Violência do Ipea;
- **trânsito** = acidentes de transporte terrestre (V01–V89);
- **suicídio** = lesões autoprovocadas voluntariamente (X60–X84);
- **intenção indeterminada** (Y10–Y34): não se sabe se foi agressão, acidente ou suicídio. Onde há muitas, o homicídio pode estar abaixo do real.

**De onde:** TabNet do DATASUS, "Óbitos por causas externas": http://tabnet.datasus.gov.br/cgi/deftohtm.exe?sim/cnv/ext10uf.def (estados) e `ext10sp.def` (municípios de SP). População: IBGE (Projeções da População, revisão 2024, para os estados ano a ano; Censo 2022 e Estimativas 2025 para os municípios), já baixada pelos scripts da Demografia.

**Como rodar** (na pasta `statworld`):
```
node scripts/seguranca-mortes/baixar.mjs
```
Para outro estado: `UF=MG node scripts/seguranca-mortes/baixar.mjs`. Faz cerca de 70 consultas e demora alguns minutos. As respostas ficam guardadas por 2 dias numa pasta temporária: se o DATASUS cair no meio, rode de novo e ele só refaz o que faltou.

**O que gera** (pasta `dados/seguranca/`):
- `brasil-mortes-violentas.json`: Brasil e estados, de 2014 até o último ano (o último é **preliminar**): óbitos e taxa por 100 mil de cada causa. E o **perfil do homicídio** no último ano fechado: sexo, idade de homens e de mulheres, cor ou raça, escolaridade, local da morte (todos, homens, mulheres), meio (arma de fogo, objeto cortante, contundente, força física, outro), taxa de mulheres e de homens; no Brasil, também a matriz "meio × local" e as mortes de cada causa por idade.
- `brasil-sp-mortes-violentas.json`: os 645 municípios de SP ano a ano (homicídio, trânsito, suicídio, intenção indeterminada) e a **média dos 3 últimos anos fechados** com a taxa e o perfil (sexo, cor ou raça, local, idade).

**Contas do StatWorld (ditas no próprio arquivo, em `calculos`):**
- taxa = óbitos ÷ população × 100 mil;
- taxa de mulheres = homicídios de mulheres ÷ (população do ano × parte de mulheres no Censo 2022);
- municípios: óbitos dos 3 anos somados ÷ 3 ÷ população média (Censo 2022 e uma reta até a estimativa de 2025);
- o meio vale só para as agressões (a intervenção legal não traz o meio).

**Conferência automática:** o script para com erro se a soma dos estados não bater com o total do Brasil (a diferença só pode ser de quem morava no exterior ou em estado ignorado). Também mostra a soma dos municípios de SP ao lado do total do estado.

**Cuidados:**
- "Local" é onde a pessoa **morreu**, não onde foi agredida: muitas vítimas morrem no hospital.
- A escolaridade do SIM mistura duas escalas (anos de estudo antigos e novos) e tem muito "ignorado": use com aviso.
- Cidade que não aparece no TabNet num ano não teve nenhuma morte por causa externa registrada naquele ano: vale 0. Cidade sem população no IBGE fica sem taxa (null).

**Se der erro:**
- "O TabNet não respondeu": o DATASUS cai às vezes. Espere uns minutos e rode de novo.
- "A soma dos estados não bate": o formato da tabela mudou. Abra o link acima, faça a mesma consulta à mão e compare.
- Ano novo: o script pega sozinho os anos que o formulário oferece; o ano corrente fica de fora.
