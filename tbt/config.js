/* =====================================================================
   CONFIGURAÇÕES DO SORTEIO TBT — edite somente este arquivo.
   ===================================================================== */
window.CONFIG = {
  // URL do Google Apps Script do TBT (termina com /exec). Planilha própria do TBT.
  // Enquanto estiver vazio, o site roda em "modo de teste" e NÃO confere nem salva nada.
  urlBackend: 'https://script.google.com/macros/s/AKfycbzEf06xEFjSb-66GAFNeHt35dVj96DoaysPlH41lpN8Jp3UceLKwcZRzLQ7LB-dm6siJQ/exec',

  campanha: {
    selo: 'Exclusivo para concluintes dos polos Ipupiara-BA e Barra do Mendes-BA',
    titulo: 'TBT UniFatecie',
    subtitulo: 'Relembre a sua conquista, poste nos stories e concorra a uma Pós-Graduação!',
    premio: '1 curso de Pós-Graduação à sua escolha',
    premioDetalhe: 'Qualquer curso, exceto Engenharia de Segurança do Trabalho',
    // Depois desta data/hora o site para de aceitar participações (horário de Brasília)
    encerramento: '2026-12-11T23:59:00-03:00',
    dataSorteio: '12/12/2026',
    textoDatas: 'Participe até sexta, 11/12, às 23h59 • Sorteio e matrícula em 12/12',
  },

  // Perfil que o concluinte deve marcar nos stories (sem o @)
  perfilInstagram: 'unifatecie.ipupiara',

  // Usados no painel do sorteio (filtro por polo, se a lista de concluintes tiver a coluna Polo)
  polos: ['Polo Ipupiara-BA', 'Polo Barra do Mendes-BA'],

  regulamento: [
    'Podem participar ex-alunos que concluíram um curso de Graduação ou de Pós-Graduação nos polos Ipupiara-BA e Barra do Mendes-BA e que estão no pré-cadastro de concluintes do polo.',
    'Cada concluinte participa uma única vez.',
    'Para valer, é obrigatório publicar a arte nos stories do Instagram marcando @unifatecie.ipupiara até sexta-feira, 11/12/2026, às 23h59.',
    'O story precisa ficar no ar por 24 horas. Quem não marcar o perfil será desclassificado.',
    'O sorteio e a matrícula do ganhador acontecem em 12/12/2026. O ganhador será contatado pelo Instagram.',
    'Prêmio: 1 curso de Pós-Graduação à escolha do ganhador, exceto Engenharia de Segurança do Trabalho.',
    'Os dados informados (nome, curso e @ do Instagram) serão usados apenas para este sorteio.',
  ],

  // Painel do sorteio: mostra o número de inscrição (não há RA no TBT)
  sorteio: { exibir: 'numero' },

  // ---------------------------------------------------------------
  // ARTE: modelo pronto (feito no Canva), com a área da foto transparente.
  // Coordenadas no tamanho dos stories (1080 x 1920).
  // ---------------------------------------------------------------
  arte: {
    largura: 1080,
    altura: 1920,
    // Retângulo da foto (centro x/y), um pouco maior que a janela, girado para acompanhar a moldura
    foto: { formato: 'retangulo', x: 536, y: 1089, largura: 672, altura: 546, cantos: 0, rotacao: -3 },
    modelo: {
      imagem: 'modelo.webp',
      campos: [
        // Barra "Seu nome"
        { chave: 'nome', x: 346, y: 1414, larguraMax: 508, alturaMax: 84, tamMax: 46, tamMin: 26, maxLinhas: 1, peso: 'italic 800', cor: '#262626' },
        // Barra "Seu curso" + linha de detalhe (Graduação/Pós-Graduação • Concluído em MM/AAAA)
        {
          chave: 'curso', x: 364, y: 1537, larguraMax: 490, alturaMax: 98, tamMax: 40, tamMin: 22, maxLinhas: 2, peso: 'italic 800', cor: '#262626',
          detalhe: { chave: 'detalhe', tam: 24, tamMin: 18, peso: 'italic 600', cor: '#555555', espaco: 12 },
        },
      ],
    },
  },

  // Só para o modo de teste (sem planilha): lista de cursos de exemplo
  cursosDemo: [
    { curso: 'Pedagogia', tipo: 'Graduação' },
    { curso: 'Administração', tipo: 'Graduação' },
    { curso: 'Neuropsicopedagogia Clínica e Institucional', tipo: 'Pós-Graduação' },
    { curso: 'Gestão Escolar', tipo: 'Pós-Graduação' },
  ],
};
