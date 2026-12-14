# Prisões: presos e vagas por estado (SISDEPEN)

**O que busca:** quantas pessoas estão presas e quantas vagas existem nas prisões de cada estado, no último dia de cada semestre, desde o 2º semestre de 2016. Também: presos sem condenação (provisórios), regime fechado, semiaberto e aberto, quem trabalha, quem estuda e quantas pessoas estão em prisão domiciliar (com e sem tornozeleira).

**De onde:** Secretaria Nacional de Políticas Penais (Senappen), bases de dados do SISDEPEN, uma planilha por semestre, com uma linha por estabelecimento:
https://www.gov.br/senappen/pt-br/servicos/sisdepen/bases-de-dados
Quando um semestre tem versão "retificado", o script usa essa.

**Como rodar** (de dentro da pasta `statworld`):

```
node scripts/seguranca-prisoes/sisdepen.mjs
```

Baixa cerca de 20 arquivos de 6 a 9 MB (guardados 7 dias numa pasta temporária, `statworld-sisdepen`) e leva 1 a 2 minutos.

**Gera:** `dados/seguranca/brasil-prisoes.json`, com `valores[UF][semestre]` (`"2025-2"` = dezembro de 2025): `presos`, `vagas`, `provisorios`, `fechado`, `semiaberto`, `aberto`, `trabalham`, `estudam`, `estabelecimentos`; e `domiciliar[UF][semestre]` (`comTornozeleira`, `semTornozeleira`).

**Regras:**
- Só entram as linhas "Cela física". Prisão domiciliar fica fora da conta de vagas (é o que a Senappen faz no total "presos em celas físicas").
- As penitenciárias federais entram no estado onde ficam.
- "trabalham" soma todas as vagas de trabalho; "estudam" soma alfabetização, ensino fundamental, médio e superior, curso técnico e capacitação profissional. A mesma pessoa pode estar em mais de uma atividade de estudo, então o número é de matrículas, não de pessoas.
- Estado sem estabelecimento no semestre = sem dado (`null`), nunca zero.

**Conferência:** o script para com erro se o 1º semestre de 2025 não der perto de 702.192 presos (701.637 nos estados + 555 no sistema federal, como publicado pela Senappen).

**Se der erro:**
- "mostrou só N semestres": a página mudou de endereço ou de formato. Abra o link acima e veja como os arquivos aparecem.
- "não achei a coluna": a Senappen mudou o nome de uma pergunta do formulário. Ajuste a lista `COLUNAS` no começo do script.
- "Conferência falhou": compare com o relatório do semestre na página de relatórios da Senappen antes de usar os números.
