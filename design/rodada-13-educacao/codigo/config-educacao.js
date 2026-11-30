// Configuração do tema Educação. Nada aqui é exclusivo do molde: países, níveis, etapas,
// redes, cores e textos vêm daqui. Outro país troca este arquivo (etapas ligadas à ISCED).
window.STATWORLD_EDU = {
  tema: 'educacao',
  temas: [
    { id: 'economia', rotulo: 'Economia' },
    { id: 'demografia', rotulo: 'Demografia' },
    { id: 'saude', rotulo: 'Saúde' },
    { id: 'educacao', rotulo: 'Educação' }
  ],
  pais: { id: 'BR', nome: 'Brasil', de: 'do Brasil', unidade: 'estado', unidades: 'estados' },
  // Preposição contraída por lugar ("a escola típica do Pará"); ausente = "de"
  deUF: { AC: 'do', AP: 'do', AM: 'do', PA: 'do', MA: 'do', CE: 'do', RN: 'do', PI: 'do', MT: 'do', MS: 'do', TO: 'do', DF: 'do', ES: 'do', PR: 'do', RJ: 'do', RS: 'do', BA: 'da', PB: 'da', SC: 'da' },
  niveis: [
    { id: 'pais', rotulo: 'Brasil por estado', curto: 'Por estado' },
    { id: 'uf', rotulo: 'Estado por município', curto: 'Por município' },
    { id: 'municipio', rotulo: 'Ficha do município', curto: 'Município' },
    { id: 'escola', rotulo: 'Escola (futuro)', curto: 'Escola' },
    { id: 'mundo', rotulo: 'Mundo (futuro)', curto: 'Mundo' }
  ],
  // Etapas nacionais com a ponte ISCED (UNESCO) para outros países
  etapas: [
    { id: 'creche', rotulo: 'Creche', curto: 'Creche', idade: '0–3 anos', isced: '01', peso: 9, taxa: 38, serie: [0.55, 1] },
    { id: 'pre', rotulo: 'Pré-escola', curto: 'Pré', idade: '4–5 anos', isced: '02', peso: 11, taxa: 93, serie: [0.85, 1.02] },
    { id: 'ef1', rotulo: 'Anos iniciais', curto: 'Iniciais', idade: '6–10 anos', isced: '1', peso: 31, taxa: 98, serie: [1.12, 0.9] },
    { id: 'ef2', rotulo: 'Anos finais', curto: 'Finais', idade: '11–14 anos', isced: '2', peso: 25, taxa: 95, serie: [1.1, 0.88] },
    { id: 'em', rotulo: 'Ensino médio', curto: 'Médio', idade: '15–17 anos', isced: '3', peso: 16, taxa: 76, serie: [1.02, 0.95] },
    { id: 'eja', rotulo: 'EJA', curto: 'EJA', idade: 'sem idade de referência', isced: '1–3 (adultos)', peso: 5, taxa: null, serie: [1.6, 0.8] },
    { id: 'prof', rotulo: 'Educação profissional', curto: 'Profissional', idade: 'sem idade de referência', isced: '35 / 45', peso: 5, taxa: null, serie: [0.6, 1.1] }
  ],
  especial: 'Educação especial atravessa todas as etapas e é contada à parte.',
  redes: [
    { id: 'federal', rotulo: 'Federal', cor: 'var(--c4)' },
    { id: 'estadual', rotulo: 'Estadual', cor: 'var(--c1)' },
    { id: 'municipal', rotulo: 'Municipal', cor: 'var(--c2)' },
    { id: 'privada', rotulo: 'Privada', cor: 'var(--c3)' }
  ],
  // Formas de exemplo (só para o desenho; números reais vêm do INEP)
  redePesos: {
    creche: [0.2, 1, 64, 35], pre: [0.2, 1, 75, 24], ef1: [0.3, 13, 68, 19], ef2: [0.4, 41, 42, 17],
    em: [3, 84, 0.6, 12], sup: [14, 7, 1, 78]
  },
  series: ['1º', '2º', '3º', '4º', '5º', '6º', '7º', '8º', '9º', '1ª', '2ª', '3ª'],
  marcos: [
    { rotulo: 'Entram no 1º ano', curto: '1º ano' },
    { rotulo: 'Chegam ao 5º ano na idade certa', curto: '5º ano' },
    { rotulo: 'Chegam ao 9º ano na idade certa', curto: '9º ano' },
    { rotulo: 'Terminam o ensino médio na idade certa', curto: 'Fim do médio' }
  ],
  categoriasCaminho: [
    { id: 'ef1', rotulo: 'Anos iniciais', cor: 'var(--c2)' },
    { id: 'ef2', rotulo: 'Anos finais', cor: 'var(--c1)' },
    { id: 'em', rotulo: 'Ensino médio', cor: 'var(--c4)' }
  ],
  categoriasRede: [
    { id: 'mun', rotulo: 'Prefeitura atende a maioria', cor: 'var(--c2)' },
    { id: 'est', rotulo: 'Estado atende a maioria', cor: 'var(--c1)' },
    { id: 'div', rotulo: 'Dividido (nenhuma passa de 60%)', cor: 'var(--c3)' }
  ],
  ideb: {
    edicoes: [2005, 2007, 2009, 2011, 2013, 2015, 2017, 2019, 2021, 2023],
    ultimaMeta: 2021,
    etapas: [
      { id: 'ef1', rotulo: 'Anos iniciais', ini: 3.8, fim: 6.0, meta: [3.9, 6.0] },
      { id: 'ef2', rotulo: 'Anos finais', ini: 3.5, fim: 5.0, meta: [3.5, 5.5] },
      { id: 'em', rotulo: 'Ensino médio', ini: 3.4, fim: 4.3, meta: [3.4, 5.2] }
    ],
    redes: [
      { id: 'publica', rotulo: 'Pública', ajuste: 0 },
      { id: 'estadual', rotulo: 'Estadual', ajuste: 0.1 },
      { id: 'municipal', rotulo: 'Municipal', ajuste: -0.1 },
      { id: 'privada', rotulo: 'Privada', ajuste: 1.5 }
    ]
  },
  enem: [
    { rotulo: 'Linguagens', min: 400, max: 650 },
    { rotulo: 'Ciências humanas', min: 400, max: 650 },
    { rotulo: 'Ciências da natureza', min: 400, max: 650 },
    { rotulo: 'Matemática', min: 400, max: 650 },
    { rotulo: 'Redação', min: 400, max: 800 }
  ],
  infra: [
    { id: 'net', rotulo: 'Internet para os alunos', curto: 'Internet', area: 'net', pub: 78, pri: 96 },
    { id: 'sala', rotulo: 'Salas de aula', curto: 'Salas', area: 'sala', estrutura: true },
    { id: 'bib', rotulo: 'Biblioteca ou sala de leitura', curto: 'Biblioteca', area: 'bib', pub: 46, pri: 80 },
    { id: 'lab', rotulo: 'Laboratório de ciências', curto: 'Laboratório', area: 'lab', pub: 12, pri: 38 },
    { id: 'acess', rotulo: 'Acessível para pessoas com deficiência', curto: 'Acessível', area: 'acess', pub: 52, pri: 64 },
    { id: 'quadra', rotulo: 'Quadra de esportes', curto: 'Quadra', area: 'quadra', pub: 38, pri: 62 },
    { id: 'agua', rotulo: 'Água tratada', curto: 'Água', area: 'agua', pub: 88, pri: 99 },
    { id: 'esgoto', rotulo: 'Esgoto na rede pública', curto: 'Esgoto', area: 'esgoto', pub: 56, pri: 90 }
  ],
  formacao: [
    { rotulo: 'Superior na área em que dá aula', cor: 'var(--acc)' },
    { rotulo: 'Superior em outra área', cor: 'var(--c3)' },
    { rotulo: 'Sem curso superior', cor: 'var(--soft)' }
  ],
  gasto: [
    { rotulo: 'Educação infantil', min: 0, max: 20 },
    { rotulo: 'Ensino fundamental', min: 0, max: 20 },
    { rotulo: 'Ensino médio', min: 0, max: 20 }
  ],
  fundeb: [
    { rotulo: 'Impostos de estados e municípios', cor: 'var(--acc)', peso: 77 },
    { rotulo: 'Complementação da União', cor: 'var(--c3)', peso: 23 }
  ],
  idades: [
    { rotulo: '15 a 19', de: 15, ate: 19, base: 0.8, anos: 10.4 },
    { rotulo: '20 a 24', de: 20, ate: 24, base: 1.1, anos: 11.6 },
    { rotulo: '25 a 29', de: 25, ate: 29, base: 1.6, anos: 11.8 },
    { rotulo: '30 a 39', de: 30, ate: 39, base: 2.8, anos: 11.0 },
    { rotulo: '40 a 49', de: 40, ate: 49, base: 4.6, anos: 9.8 },
    { rotulo: '50 a 59', de: 50, ate: 59, base: 7.4, anos: 8.4 },
    { rotulo: '60 a 69', de: 60, ate: 69, base: 11.8, anos: 7.0 },
    { rotulo: '70 a 79', de: 70, ate: 79, base: 18.5, anos: 5.4 },
    { rotulo: '80 ou mais', de: 80, ate: 99, base: 27, anos: 4.0 }
  ],
  anoCenso: 2022,
  // Unidades da federação: posição no mosaico (coluna, linha)
  ufs: [
    { sigla: 'RR', nome: 'Roraima', regiao: 'N', col: 1, row: 0 }, { sigla: 'AP', nome: 'Amapá', regiao: 'N', col: 3, row: 0 },
    { sigla: 'AC', nome: 'Acre', regiao: 'N', col: 0, row: 1 }, { sigla: 'AM', nome: 'Amazonas', regiao: 'N', col: 1, row: 1 },
    { sigla: 'PA', nome: 'Pará', regiao: 'N', col: 2, row: 1 }, { sigla: 'MA', nome: 'Maranhão', regiao: 'NE', col: 3, row: 1 },
    { sigla: 'CE', nome: 'Ceará', regiao: 'NE', col: 4, row: 1 }, { sigla: 'RN', nome: 'Rio Grande do Norte', regiao: 'NE', col: 5, row: 1 },
    { sigla: 'RO', nome: 'Rondônia', regiao: 'N', col: 1, row: 2 }, { sigla: 'MT', nome: 'Mato Grosso', regiao: 'CO', col: 2, row: 2 },
    { sigla: 'TO', nome: 'Tocantins', regiao: 'N', col: 3, row: 2 }, { sigla: 'PI', nome: 'Piauí', regiao: 'NE', col: 4, row: 2 },
    { sigla: 'PB', nome: 'Paraíba', regiao: 'NE', col: 5, row: 2 }, { sigla: 'MS', nome: 'Mato Grosso do Sul', regiao: 'CO', col: 1, row: 3 },
    { sigla: 'GO', nome: 'Goiás', regiao: 'CO', col: 2, row: 3 }, { sigla: 'DF', nome: 'Distrito Federal', regiao: 'CO', col: 3, row: 3 },
    { sigla: 'BA', nome: 'Bahia', regiao: 'NE', col: 4, row: 3 }, { sigla: 'PE', nome: 'Pernambuco', regiao: 'NE', col: 5, row: 3 },
    { sigla: 'PR', nome: 'Paraná', regiao: 'S', col: 1, row: 4 }, { sigla: 'SP', nome: 'São Paulo', regiao: 'SE', col: 2, row: 4 },
    { sigla: 'MG', nome: 'Minas Gerais', regiao: 'SE', col: 3, row: 4 }, { sigla: 'ES', nome: 'Espírito Santo', regiao: 'SE', col: 4, row: 4 },
    { sigla: 'AL', nome: 'Alagoas', regiao: 'NE', col: 5, row: 4 }, { sigla: 'SC', nome: 'Santa Catarina', regiao: 'S', col: 1, row: 5 },
    { sigla: 'RJ', nome: 'Rio de Janeiro', regiao: 'SE', col: 3, row: 5 }, { sigla: 'SE', nome: 'Sergipe', regiao: 'NE', col: 5, row: 5 },
    { sigla: 'RS', nome: 'Rio Grande do Sul', regiao: 'S', col: 1, row: 6 }
  ],
  regioes: [
    { id: '', rotulo: 'Todas as regiões' }, { id: 'N', rotulo: 'Norte' }, { id: 'NE', rotulo: 'Nordeste' },
    { id: 'CO', rotulo: 'Centro-Oeste' }, { id: 'SE', rotulo: 'Sudeste' }, { id: 'S', rotulo: 'Sul' }
  ],
  destaque: {
    uf: 'SP', nome: 'São Paulo', municipios: 645,
    corBandeira: { claro: 'oklch(0.53 0.2 27)', escuro: 'oklch(0.7 0.17 27)' },
    municipio: 'Ribeirão Preto',
    escola: { nome: 'Escola estadual (exemplo)', rede: 'Estadual', etapas: ['Anos finais', 'Ensino médio'] },
    regioes: [
      { id: '', rotulo: 'Todas as regiões' }, { id: 'sp', rotulo: 'São Paulo' }, { id: 'cps', rotulo: 'Campinas' },
      { id: 'sor', rotulo: 'Sorocaba' }, { id: 'rp', rotulo: 'Ribeirão Preto' }, { id: 'sjc', rotulo: 'São José dos Campos' },
      { id: 'bau', rotulo: 'Bauru' }, { id: 'mar', rotulo: 'Marília' }, { id: 'pp', rotulo: 'Presidente Prudente' },
      { id: 'ara', rotulo: 'Araçatuba' }
    ],
    amostra: [
      { nome: 'Ribeirão Preto', reg: 'rp' }, { nome: 'São Paulo', reg: 'sp' }, { nome: 'Campinas', reg: 'cps' },
      { nome: 'Guarulhos', reg: 'sp' }, { nome: 'Sorocaba', reg: 'sor' }, { nome: 'São José dos Campos', reg: 'sjc' },
      { nome: 'Santo André', reg: 'sp' }, { nome: 'Osasco', reg: 'sp' }, { nome: 'Bauru', reg: 'bau' },
      { nome: 'Piracicaba', reg: 'cps' }, { nome: 'Franca', reg: 'rp' }, { nome: 'Marília', reg: 'mar' },
      { nome: 'Presidente Prudente', reg: 'pp' }, { nome: 'Araçatuba', reg: 'ara' }, { nome: 'Registro', reg: 'sor' },
      { nome: 'Borá', reg: 'mar', pequeno: true }
    ]
  },
  grupos: [
    { id: 'escola', rotulo: 'Na escola', curto: 'Escola', abas: ['visao', 'matriculas', 'rede', 'caminho'] },
    { id: 'aprendizagem', rotulo: 'Aprendizagem', curto: 'Aprender', abas: ['ideb', 'alfabetizacao', 'enem'] },
    { id: 'estrutura', rotulo: 'Estrutura', curto: 'Estrutura', abas: ['escolas', 'professores', 'gasto'] },
    { id: 'depois', rotulo: 'Depois da escola', curto: 'Depois', abas: ['superior', 'geracoes'] }
  ],
  // niveis: ok | so-estado | sem-dado | em-breve.  formas: o que a aba mostra em cada nível
  abas: {
    visao: { rotulo: 'Visão geral', curto: 'Geral', fonte: 'INEP · IBGE',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'ok', mundo: 'em-breve' },
      formas: { pais: 'Mosaico: onde o caminho perde mais gente', uf: 'Mapa: quem cuida dos anos finais + lista', municipio: 'Ficha com régua município × estado × país', escola: 'Planta da escola + IDEB', mundo: 'ISCED e PISA' } },
    matriculas: { rotulo: 'Quem está na escola', curto: 'Matrículas', fonte: 'INEP · Censo Escolar',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'ok', mundo: 'em-breve' },
      formas: { pais: 'Barra 100% por etapa + cada 100 da idade', uf: 'Idem + mapa por taxa', municipio: 'Linha na ficha', escola: 'Matrículas por etapa' } },
    rede: { rotulo: 'Pública e privada', curto: 'Redes', fonte: 'INEP · Censo Escolar',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'sem-dado', mundo: 'em-breve' },
      formas: { pais: 'Escada de barras 100%: quem cuida de cada etapa', uf: 'Idem + mapa categórico', municipio: 'Barra 100% na ficha', escola: 'A escola é de uma rede só' } },
    caminho: { rotulo: 'O caminho', curto: 'Caminho', fonte: 'INEP · Indicadores de fluxo',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'ok', mundo: 'sem-dado' },
      formas: { pais: '100 crianças em 4 marcos + fluxo por etapa', uf: 'Idem; municípios pequenos com média de 3 anos', municipio: 'Grade de 100 na ficha', escola: 'Aprovação e abandono da escola' } },
    ideb: { rotulo: 'IDEB e metas', curto: 'IDEB', fonte: 'INEP · IDEB',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'ok', mundo: 'sem-dado' },
      formas: { pais: 'Linha × meta por etapa e rede', uf: 'Régua dos municípios (enxame) + linha', municipio: 'Régua com faixa provável', escola: 'Linha da escola, com sem dado' } },
    alfabetizacao: { rotulo: 'Alfabetização', curto: 'Alfabet.', fonte: 'INEP · Indicador Criança Alfabetizada',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'em-breve', mundo: 'sem-dado' },
      formas: { pais: 'Cada 100 crianças do 2º ano + trajetória da meta', uf: 'Idem + mapa', municipio: 'Linha com faixa provável', escola: 'Em breve' } },
    enem: { rotulo: 'ENEM', curto: 'ENEM', fonte: 'INEP · ENEM',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'sem-dado', mundo: 'sem-dado' },
      formas: { pais: 'Réguas por área, sem ranking', uf: 'Réguas com os municípios em traços', municipio: 'Régua na ficha + quem fez a prova', escola: 'O INEP não divulga por escola' } },
    escolas: { rotulo: 'As escolas', curto: 'Escolas', fonte: 'INEP · Censo Escolar',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'ok', mundo: 'em-breve' },
      formas: { pais: 'Planta da escola típica', uf: 'Idem + mapa por item', municipio: 'Tem / falta na ficha', escola: 'Planta da própria escola' } },
    professores: { rotulo: 'Professores', curto: 'Profs.', fonte: 'INEP · Censo Escolar',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'ok', mundo: 'em-breve' },
      formas: { pais: 'Formação por etapa + a turma típica', uf: 'Idem', municipio: 'Linha na ficha', escola: 'Turma típica da escola' } },
    gasto: { rotulo: 'Gasto por aluno', curto: 'Gasto', fonte: 'FNDE · SIOPE',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'sem-dado', mundo: 'em-breve' },
      formas: { pais: 'Régua por etapa + de onde vem o FUNDEB', uf: 'Idem, municípios em traços', municipio: 'Linha na ficha', escola: 'Sem gasto por escola' } },
    superior: { rotulo: 'Ensino superior', curto: 'Superior', fonte: 'INEP · Censo da Educação Superior',
      niveis: { pais: 'ok', uf: 'so-estado', municipio: 'so-estado', escola: 'sem-dado', mundo: 'em-breve' },
      formas: { pais: 'Quatro quadrados: pública/privada × presencial/distância', uf: 'Só o número do estado', municipio: 'Só o número do estado', escola: 'Não se aplica' } },
    geracoes: { rotulo: 'Gerações', curto: 'Gerações', fonte: 'IBGE · Censo 2022 · PNAD Contínua',
      niveis: { pais: 'ok', uf: 'ok', municipio: 'ok', escola: 'sem-dado', mundo: 'em-breve' },
      formas: { pais: 'Analfabetismo por idade, com ano de nascimento', uf: 'Idem (Censo 2022)', municipio: 'Linha na ficha (Censo 2022)', escola: 'Não se aplica' } }
  },
  situacoes: {
    'so-estado': { curto: 'Só estado', selo: 'Só o número do estado', titulo: 'Este dado não existe por município', texto: 'O Censo da Educação Superior conta onde fica o curso ou o polo, não onde o aluno mora. Mostramos o número do estado.' },
    'sem-dado': { curto: 'Sem dado', selo: 'Sem dado neste nível', titulo: 'Sem dado neste nível', texto: 'A fonte não publica este número para este nível.' },
    'em-breve': { curto: 'Em breve', selo: 'Em breve', titulo: 'Em breve', texto: 'A fonte publica este dado; ainda estamos preparando.' }
  },
  selos: { censo: 'Censo', anual: 'Anual', mensal: 'Mensal', estimativa: 'Estimativa', projecao: 'Projeção', preliminar: 'Preliminar', bienal: 'A cada 2 anos', exemplo: 'Exemplo' },
  ficha: [
    { grupo: 'Na escola', rotulo: 'Crianças de 0 a 3 anos na creche', unidade: 'por 100 crianças', selo: 'anual', fonte: 'INEP · IBGE · 0000' },
    { grupo: 'Na escola', rotulo: 'Alunos na rede pública', unidade: '% das matrículas', selo: 'anual', fonte: 'INEP · Censo Escolar · 0000' },
    { grupo: 'Na escola', rotulo: 'Terminam o médio na idade certa', unidade: 'de cada 100', selo: 'anual', fonte: 'INEP · Fluxo · 0000' },
    { grupo: 'Aprendizagem', rotulo: 'IDEB anos iniciais · rede municipal', unidade: '0 a 10', selo: 'bienal', fonte: 'INEP · IDEB · 0000' },
    { grupo: 'Aprendizagem', rotulo: 'IDEB ensino médio · rede municipal', tipo: 'semdado', nota: 'A rede municipal não oferece esta etapa aqui.', selo: 'bienal', fonte: 'INEP · IDEB · 0000' },
    { grupo: 'Aprendizagem', rotulo: 'Alfabetizadas no 2º ano', unidade: 'de cada 100', selo: 'anual', tipo: 'pequeno', nota: 'Poucos alunos avaliados: faixa provável.', fonte: 'INEP · ICA · 0000' },
    { grupo: 'Aprendizagem', rotulo: 'ENEM · média (residência)', unidade: 'pontos', selo: 'anual', nota: 'Só quem fez a prova: 00 de cada 100 concluintes.', fonte: 'INEP · ENEM · 0000' },
    { grupo: 'Estrutura', rotulo: 'Escolas públicas com internet', unidade: '% das escolas', selo: 'anual', fonte: 'INEP · Censo Escolar · 0000' },
    { grupo: 'Estrutura', rotulo: 'Professores com superior na área', unidade: '% dos docentes', selo: 'anual', fonte: 'INEP · Censo Escolar · 0000' },
    { grupo: 'Estrutura', rotulo: 'Gasto por aluno · rede municipal', unidade: 'R$ por ano', selo: 'anual', fonte: 'FNDE · SIOPE · 0000' },
    { grupo: 'Depois da escola', rotulo: 'Não sabem ler e escrever (15+)', unidade: '% da população', selo: 'censo', fonte: 'IBGE · Censo · 2022' },
    { grupo: 'Depois da escola', rotulo: 'Anos de estudo (25+)', unidade: 'média', selo: 'censo', fonte: 'IBGE · Censo · 2022' },
    { grupo: 'Depois da escola', rotulo: 'Matrículas no ensino superior', tipo: 'soestado', nota: 'Só o número do estado.', selo: 'anual', fonte: 'INEP · Censo Sup. · 0000' }
  ]
};
