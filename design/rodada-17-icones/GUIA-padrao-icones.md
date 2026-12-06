# Padrão de ícones do StatWorld · "Caderno de campo"

Vale para todos os ícones do site: produtos do agro, setores e produtos da indústria, serviços, causas de morte, veículos e os próximos lotes (comida, bebida, higiene, roupa, casa, eletro, remédios). Fonte da verdade: design/rodada-17-icones/ (prévia + icones17.js).

## 1. Grade, área útil e margens
- Grade 64×64 (viewBox="0 0 64 64"). Área útil: de 4 a 60 nos dois eixos.
- Coisas largas (veículos, ônibus, vagens) usam a largura toda; coisas altas (garrafa, espiga, cenoura) usam a altura toda. Coisas redondas ficam num círculo de raio 20 centrado em (32, 37), um pouco abaixo do meio, para sobrar lugar para folha, cabinho ou tampa em cima.
- Peso visual igual entre ícones: a forma principal ocupa entre 55% e 70% da área útil. Se um ícone parecer leve, aumente a peça de apoio (folha, tampa), não a principal.
- Canto de selo: o círculo de centro (49, 49) e raio 14 fica reservado nos itens que podem receber selo (veículos, alimentos que podem ser congelados ou em conserva). Nada essencial ali.

## 2. Traço
| | Tema claro | Tema escuro |
|---|---|---|
| Contorno (tinta) | #2B241F | #F1EBDF |
| Espessura no grande | 1,3 na grade (≈ 1,5 px a 72 px; 2,4 px a 120 px) | igual |
| Segundo traço de esboço | 0,55, opacidade 45% | igual |
| Espessura no pequeno | 3 na grade (≈ 0,75 px a 16 px) | igual |
- O contorno treme de leve (feDisplacementMap, escala 1,4) e ganha um segundo traço mais fino com outro tremor (escala 2,2): é isso que dá cara de esboço. No pequeno, sem tremor e sem segundo traço.
- Detalhes internos (nervuras, vincos, costuras, grãos): na cor escura do próprio item, de 0,6 a 1,3, nunca na tinta.
- Pontas e junções arredondadas. Nada de preto puro.
- No tema escuro não há disco atrás: o contorno claro faz a separação.

## 3. Cor, tons, luz e sombra
- Cada peça tem uma cor base. A cor principal é a cor do item no site (--p-*, --s-*, --sv-*, --c*, --v-*). Item sem cor no site: cor natural, proposta como cor nova do item.
- No máximo 4 cores base por ícone: a principal + até 3 de apoio (folha, tampa, rótulo, metal, vidro).
- Tons derivados da base, nunca escolhidos à mão (color-mix in oklch):
  - escuro = 66% base + #241812
  - médio = 84% base + #241812 (peças de trás, segunda unidade)
  - claro = 55% base + branco (grãos, rótulo, polpa)
- Luz sempre do alto à esquerda. Em cada peça, nesta ordem:
  1. Sombra: a própria forma deslocada (−4,5; −4,5) recorta uma lua na borda de baixo à direita, pintada no tom escuro a 50%.
  2. Hachura de lápis: lua mais funda (−8; −8), linhas a 45° a cada 1,8, espessura 0,55, tom escuro a 75%.
  3. Luz: a forma deslocada (+5; +5) recorta uma lua no alto à esquerda, branco a 30%.
  4. Contorno duplo (seção 2).
  5. Brilho: um traço curto branco (70%) no alto à esquerda, só em coisas lisas (frutas, garrafas, metal, carroceria). Coisas foscas (folha, tecido, papel, pelo) sem brilho.
- Peças pequenas (folhas, tampas, cabos, sépalas) usam metade da força de sombra e luz.
- Grão de papel em todo o ícone grande (ruído fino escuro, até 15%).
- Proibido: degradê, brilho de plástico, sombra projetada no chão, 3D liso, reflexo de espelho, foto.

## 4. Ângulo de vista
- Vista plana, sem perspectiva.
- De frente: frutas, legumes, grãos, comida pronta, cabeça de animal, placas, prédios, roupas (estendidas).
- De perfil, virado para a direita: veículos e animais de corpo inteiro (frango, porco, peixe).
- Cilindros (lata, rolo, pote, copo, balde): de frente, vistos um pouco de cima, com a boca em elipse (altura da elipse ≈ 1/4 da largura).
- Caixas (remédio, leite longa vida, eletrodomésticos, móveis): três quartos leve, com a frente, um lado direito estreito e o tampo. O lado é mais escuro e o tampo mais claro, porque a luz vem da esquerda.
- Coisas pequenas que vêm em quantidade (grãos, frutas pequenas, ovos): 2 ou 3 unidades sobrepostas; a de trás no tom médio.

## 5. Versão pequena (14 a 20 px)
- Sai da grande, não é redesenhada: tira texturas, nervuras, brilho, hachura, luz e grão; mantém as formas de cor e as cores.
- Contorno vai para 3, sem tremor.
- Linhas que são a identidade da coisa ficam e engrossam (mínimo 3): o vinco do café, a costura do pêssego, o cabinho da maçã, as pernas do frango, o garfo da moto.
- Teste obrigatório: a 16 px, o ícone precisa se distinguir dos vizinhos de cor parecida. Se não, aumente a peça que identifica (a coroa da romã, o gomo da tangerina), não o contorno.

## 6. Embalagens genéricas
- Sem marca, sem texto, sem logo e sem as cores de uma marca conhecida.
- O rótulo é uma faixa clara (creme ou branca) com um desenho pequeno do conteúdo, feito com o próprio ícone do campo reduzido: a espiga na lata de milho, o tomate no ketchup, a batata na janela do pacote.
- No pequeno, quem identifica é a silhueta da embalagem: frasco de apertar com bico, lata, pacote com serrilha, garrafa PET com base de pétalas, caixa em três quartos, pote, saco, rolo.
- Cor da embalagem: a cor principal do item no site; sem cor no site, uma cor ligada ao conteúdo.
- Campo × fábrica: o produto de fábrica feito de um produto do campo usa o desenho do campo no rótulo. Mesmo desenhista, coisa diferente.
- Insumos industriais que ninguém distingue a olho (químicos, ligas, resinas) usam um ícone de grupo (frasco, tambor, lingote, saco de pó), não um por produto.

## 7. Selos
- Círculo de raio 12,4 com centro em (49, 49), cerca de 40% do ícone, com um anel da cor do fundo (2 de largura) para separar do desenho. Fundo da página, contorno e pictograma na tinta: uma cor só, para funcionar sem depender de cor.
- Aparece a partir de 20 px. Abaixo disso, só a base; a informação vai por extenso na legenda e na lista.
- Combustível:
  - gota = líquido (gasolina, etanol, flex, diesel). A letra é texto do site, por idioma (G, E, F, D; em inglês P para petrol), só a partir de 48 px.
  - raio = elétrico
  - meia gota + raio = híbrido
  - meia gota + plugue = híbrido plug-in
  - cilindro = GNV
- Outros usos do mesmo sistema: floco de neve (congelado), pote pequeno (em conserva), folha (orgânico), seta circular (reciclado), relógio (dado provisório). Sempre um pictograma de uma cor; nunca texto desenhado no SVG.

## 8. Arquivos
- Um SVG por ícone, id igual ao nome da lista, sem acento: roma, maca, milho-em-conserva, caixa-de-remedio.
- Grande e pequeno no mesmo arquivo, como dois <symbol> (id e id-p).
- Cores por variável CSS (var(--p-milho), var(--tinta)) para o tema escuro trocar sozinho.
- Filtros (tremor, grão), hachura e máscaras comuns ficam num arquivo único de definições. Ids internos de cada ícone começam com o nome do ícone (laranja-corpo, laranja-corpo-sombra) para não colidir na página.

## 9. Antes de entregar um lote
- Mesma luz (alto à esquerda), mesmo contorno, mesmo peso em todos.
- Cor principal = cor do site.
- Pequeno testado a 14, 16 e 20 px, nos temas claro e escuro, ao lado dos vizinhos de cor.
- Nada de marca, texto ou logo. Nada que lembre um modelo de fabricante.
- Canto de selo livre quando o item pode ter selo.
- Temas sérios: nada de sangue, caveira, arma, cruz de cemitério ou expressão de dor; tom de livro de ciências.