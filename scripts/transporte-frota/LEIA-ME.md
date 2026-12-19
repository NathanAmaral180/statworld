# Frota de veículos por município (Senatran)

**O que busca:** quantos veículos com placa cada município tem:
- por tipo: carros, motos, caminhões, ônibus, reboques;
- por combustível: flex, gasolina, etanol, diesel, gás, elétrico, híbrido.

Vem o último mês publicado e, para comparar, dezembro de 2016, 2024 e dos outros anos em que a Senatran publicou a mesma planilha em xlsx.

**De onde:** Secretaria Nacional de Trânsito (Senatran), Ministério dos Transportes, "Frota de veículos" (Renavam), uma página por ano:
https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/frota-de-veiculos-2026

**Como rodar** (de dentro da pasta `statworld`):

```
node scripts/transporte-frota/senatran.mjs
```

**Gera:** `dados/transporte/brasil-frota.json`:
- `atual[código IBGE]`: total e grupos;
- `combustivel[código IBGE]`;
- `dezembros[ano][código IBGE]`.

**Cuidados:**
- Frota registrada não é frota que circula: carro que saiu de uso e não foi baixado continua contando.
- A Senatran escreve os nomes das cidades do seu jeito (cortados em 30 letras, com erros de digitação). O script acha o código do IBGE pelo nome e aceita diferenças pequenas quando só há uma cidade parecida no estado. O que não achar vai para o aviso; complete `APELIDOS`.

**Conferência:** a frota total precisa ficar entre 120 e 160 milhões. Em outubro de 2026 deu 133,8 milhões, igual ao total da planilha.

**Se der erro:**
- `Segmentation fault`: a biblioteca de planilhas às vezes trava no Node 26. Rode de novo.
- "Não achei a planilha do último mês": a Senatran mudou o nome dos arquivos. Veja a página do ano.
