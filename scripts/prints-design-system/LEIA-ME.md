# Prints do site para o Design System (Claude Design)

**O que faz:** abre cada página do site no ar no Microsoft Edge (sem janela) e tira prints no tamanho do computador (1440 × 900) e do celular (390 × 844), mais algumas páginas no tema escuro. Assim o Claude Design vê como cada página está hoje, sem o dono precisar mandar print.

**De onde:** o próprio site no ar (`https://statworld.nathanjulho180.workers.dev`). As visitas desses prints **não contam** no contador (o script bloqueia o `/api/`). O aviso de cookies não aparece: o script guarda a escolha "só o necessário" antes.

## Robô dos prints (o jeito mais barato, desde 11 dez 2026)

Um comando só, na pasta `statworld`:
```
node scripts/prints-design-system/robo.mjs politica,politica-camara
```
(sem os nomes = todas as páginas). Ele tira os prints, compara com os que já estão no Design System e separa **só os novos ou mudados** em `design/telas-atuais/envio.json`. No fim ele mostra uma frase curta: cole essa frase no Claude.

O Claude então só faz três coisas, sem abrir nenhuma imagem: envia os arquivos pelo caminho (`upload_asset`), roda `node scripts/prints-design-system/enviar.mjs aplicar <ids.json> <pasta>` (atualiza `blobs.json`, o índice `design-system.json` e a lista `Telas.md`) e publica os dois arquivos de texto (`publish_files`). O envio ao claude.ai precisa da conta do dono, por isso essa última parte não roda sozinha.

**Como rodar só os prints, sem o robô** (na pasta `statworld`):
- Todas as páginas: `node scripts/prints-design-system/tirar-prints.mjs`
- Só as que mudaram: `SO=saude,educacao-ideb node scripts/prints-design-system/tirar-prints.mjs` (os nomes são os `id` de `paginas.json`)

**O que gera:** `design/telas-atuais/<id>-pc-1.jpg` e `-pc-2.jpg` (1ª e 2ª tela do computador), `<id>-cel-1.jpg` e `-cel-2.jpg` (celular), `<id>-pc-1-escuro.jpg` e `lista.json`. Essa pasta fica fora do GitHub (é refeita quando precisar).

**Lista de páginas:** `paginas.json`. Página nova no site = uma linha nova lá.

**Depois de tirar os prints:** enviar ao Design System StatWorld (https://claude.ai/artifact/YMjJ44DR6MjzvcKEkBqvwD) os arquivos que mudaram, como imagens do grupo **Telas**, e atualizar a lista em `project/Telas.md` (o Claude faz isso pelas ferramentas de artifact).

**Se der erro:**
- "Não achei o Microsoft Edge": instale o Edge ou ajuste o caminho no começo do script.
- "O Edge não respondeu": feche outros Edge abertos em modo de teste e rode de novo.
- Print em branco ou pela metade: a página demora para montar; aumente a espera (`espera(3000)`) no script.
