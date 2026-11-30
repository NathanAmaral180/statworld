# Rodada 13: Educação (Claude Design)

- Arquivo original: `StatWorld Educacao - Telas.html` (abrir no navegador; é uma "prancha" com todas as telas, claro/escuro, computador/celular).
- Pedido: `design/PEDIDO-tema-educacao.md`.
- Código descompactado em `codigo/` (`config-educacao.js` = abas, níveis, etapas, redes, situações e ficha; `telas-internas.html` = as telas). Diferente da Saúde, as telas usam o runtime "DC" do Claude Design (componentes em classe `DCLogic`, com React): para o site, o desenho precisa ser reescrito em JS simples, como o `molde-saude.js`.

**Todos os números são de exemplo ("00,0", selo "Exemplo").**

## Abas (4 grupos, 12 abas)
- **Na escola:** Visão geral (100 crianças → quantas terminam o médio na idade certa), Quem está na escola, Pública e privada, O caminho.
- **Aprendizagem:** IDEB e metas (SAEB × fluxo = IDEB; linha × meta por etapa e rede), Alfabetização, ENEM (réguas por área, sem ranking).
- **Estrutura:** As escolas ("planta da escola típica"), Professores, Gasto por aluno (FNDE/SIOPE).
- **Depois da escola:** Ensino superior (só o número do estado), Gerações (analfabetismo por idade).
- Níveis: Brasil por estado, SP por município, ficha do município, escola (futuro), mundo (futuro).

## Avaliação (29 nov 2026)
- Bom: letras com peso, formas que contam história (100 crianças, escola típica, IDEB como conta), sem ranking de "pior", regras de poucos alunos e "sem dado".
- Problemas: o mapa do Brasil é de **quadradinhos** (o dono já reprovou nas Jornadas) → usar o mapa real do site (`geo-br.js`). O mapa de SP veio só como espaço reservado ("componente do site") → usar o mapa de municípios que já temos. Pouco "uau" visual; o mais próximo é a escola típica.
