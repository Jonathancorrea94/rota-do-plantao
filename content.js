/*
 * Rota do Plantão — conteúdo de base.
 * Origem: lideranca_enfermeira_isis.md (base de contexto consolidada em 26/11/2026).
 * Textos marcados como "base" foram preservados do documento; os marcados como
 * "proposta" são sugestões novas, revisáveis pela usuária.
 * Este arquivo NÃO contém dados pessoais, nomes de colegas ou dados clínicos.
 */
window.CONTEUDO = {
  // §5 — PDI de 90 dias (base). "pratica" = sugestão de foco diário para a semana (proposta).
  pdi: [
    { semana: 1, fase: 1, tema: 'Identidade, autoconhecimento e autoridade profissional',
      pratica: 'No briefing, comunique as prioridades com frases curtas e afirmativas. Fundamente suas decisões: é isso que constrói autoridade técnica.' },
    { semana: 2, fase: 1, tema: 'Insegurança, autoconfiança e medo de julgamentos',
      pratica: 'Registre um momento em que você sustentou uma decisão. Consultar protocolos e pedir apoio também é conduta segura.' },
    { semana: 3, fase: 1, tema: 'Inteligência emocional e gatilhos',
      pratica: 'Perceba o que faz sua voz e sua postura mudarem. Anote o gatilho no fechamento do plantão.' },
    { semana: 4, fase: 1, tema: 'Comunicação verbal, tom de voz e linguagem corporal',
      pratica: 'Antes de orientar alguém, respire e diminua o ritmo da fala. Observe postura e expressão facial.' },
    { semana: 5, fase: 2, tema: 'Mapeamento dos perfis da equipe',
      pratica: 'Faça a conversa individual do dia e registre ao menos um fato observável na ficha da pessoa.' },
    { semana: 6, fase: 2, tema: 'Liderança situacional e abordagens individuais',
      pratica: 'Para cada delegação, escolha o nível certo: ensinar, orientar e acompanhar, ou delegar e supervisionar.' },
    { semana: 7, fase: 2, tema: 'Comunicação assertiva, cobranças e feedback',
      pratica: 'Use a cobrança em 5 passos: investigar, esclarecer, orientar, definir responsável e prazo, acompanhar.' },
    { semana: 8, fase: 2, tema: 'Conflitos, amizade e limites profissionais',
      pratica: 'Aplique os mesmos critérios a todos, inclusive a quem é seu amigo. Se precisar, use o modelo de fala "Amizade".' },
    { semana: 9, fase: 3, tema: 'Confiança e segurança psicológica',
      pratica: 'Agradeça quem trouxer uma dúvida, um erro ou um risco. Relembre o semáforo de limites no briefing.' },
    { semana: 10, fase: 3, tema: 'Comunicação assistencial e fluxo de informações',
      pratica: 'Peça informações completas e no momento certo. Incentive o SBAR conforme atribuições e protocolos.' },
    { semana: 11, fase: 3, tema: 'Delegação, acompanhamento e desenvolvimento profissional',
      pratica: 'Delegue dizendo o quê, como, quando e quando me comunicar. Confira somente nas rondas combinadas.' },
    { semana: 12, fase: 3, tema: 'Avaliação da evolução e consolidação da identidade',
      pratica: 'Compare suas autoavaliações e diários. Releia e ajuste seu manifesto.' }
  ],
  fases: {
    1: { nome: 'Liderar a si mesma', resultado: 'Posicionamento e equilíbrio' },
    2: { nome: 'Liderar pessoas', resultado: 'Compreensão da equipe e conversas difíceis' },
    3: { nome: 'Liderar confiança e resultados', resultado: 'Confiança, autonomia responsável e previsibilidade' }
  },

  // §4 — Seis pilares do PDI (base)
  pilares: [
    { titulo: 'Segurança e autoridade profissional', texto: 'Decisões fundamentadas, limites e coerência.' },
    { titulo: 'Inteligência emocional', texto: 'Identificar gatilhos, administrar frustrações, voz e postura.' },
    { titulo: 'Comunicação assertiva', texto: 'Orientar, cobrar, corrigir, discordar e escutar.' },
    { titulo: 'Conhecimento e gestão de pessoas', texto: 'Adaptar abordagens e desenvolver competências.' },
    { titulo: 'Construção de confiança', texto: 'Justiça, previsibilidade, disponibilidade e segurança psicológica.' },
    { titulo: 'Excelência assistencial', texto: 'Organização, autonomia responsável, qualidade e segurança do paciente.' }
  ],

  // §1 — Princípios orientadores (base)
  principiosOrientadores: [
    'Firme sem ser autoritária; humanizada sem ser permissiva.',
    'Respeitada sem precisar ser temida; acessível sem perder autoridade.',
    'Exigente sem desrespeitar; justa sem favoritismo.',
    'Segura sem deixar de reconhecer erros e limites.',
    'Estratégica sem perder sensibilidade humana.',
    'Liderar com firmeza nas decisões, equilíbrio nas emoções, clareza na comunicação e humanidade nas relações.',
    'Desenvolver profissionais competentes, responsáveis e autônomos, que saibam que podem contar com a enfermeira.'
  ],

  // §11 — Manifesto e dez princípios (base, proposta revisável)
  manifesto: [
    'Quero exercer uma liderança pautada na responsabilidade, na ética, na competência técnica, no respeito e na segurança assistencial.',
    'Quero ser firme nas minhas decisões, mas consciente da forma como me comunico. Quero ser exigente com a qualidade do trabalho, sem deixar de reconhecer as dificuldades e os esforços da minha equipe.',
    'Quero construir autoridade por meio da coerência das minhas atitudes, e não apenas pela posição hierárquica que ocupo. Quero desenvolver profissionais, e não criar pessoas dependentes da minha liderança.',
    'Quero saber ouvir antes de julgar, orientar antes de simplesmente cobrar e reconhecer antes de apenas apontar falhas.',
    'Quero preservar minha determinação, organização e compromisso com resultados, desenvolvendo inteligência emocional, flexibilidade e capacidade de compreender pessoas.',
    'Não quero ser uma líder que precisa controlar tudo para que as coisas funcionem. Quero construir uma equipe que compreenda suas responsabilidades e trabalhe com segurança, autonomia e comprometimento.'
  ],
  proposito: 'Meu propósito é conduzir pessoas, desenvolver competências e alcançar resultados coletivos, sem perder a essência humana da enfermagem.',
  principios: [
    'Minha autoridade será construída pela competência, coerência e respeito.',
    'Não utilizarei minha posição hierárquica como mecanismo de intimidação.',
    'Buscarei compreender antes de julgar, sem deixar de responsabilizar quando necessário.',
    'Serei justa nas decisões, independentemente das relações pessoais.',
    'Minha disponibilidade para ensinar terá como objetivo desenvolver autonomia.',
    'Administrarei minhas emoções para que frustrações não determinem como trato as pessoas.',
    'Respeitarei diferenças individuais, mantendo padrões profissionais e segurança assistencial.',
    'Incentivarei comunicação transparente sobre dúvidas, dificuldades, erros e riscos.',
    'Reconhecerei limitações e manterei compromisso com aprendizado contínuo.',
    'Construirei uma liderança em que a equipe encontre direcionamento, segurança, respeito e confiança.'
  ],

  // §5 — Autoavaliação mensal, 0 a 10 (base). Nenhuma nota inicial foi preenchida.
  competencias: [
    { id: 'seguranca', nome: 'Segurança profissional' },
    { id: 'autoridade', nome: 'Autoridade e posicionamento' },
    { id: 'emocional', nome: 'Inteligência emocional' },
    { id: 'assertiva', nome: 'Comunicação assertiva' },
    { id: 'conflitos', nome: 'Conflitos' },
    { id: 'equipe', nome: 'Conhecimento da equipe' },
    { id: 'imparcialidade', nome: 'Imparcialidade' },
    { id: 'delegacao', nome: 'Delegação' },
    { id: 'confianca', nome: 'Confiança' },
    { id: 'assistencial', nome: 'Comunicação assistencial' }
  ],

  // §5 — Atividade pendente: investigação da insegurança (base)
  investigacao: [
    'Em quais situações mais se sente insegura como líder?',
    'Ao cobrar um profissional, o que mais preocupa na reação dele?',
    'Sente que precisa provar sua competência para ser respeitada? Por quê?',
    'Receia ser considerada autoritária, arrogante ou difícil ao exercer autoridade?',
    'Existe alguma liderança que admira? Quais características gostaria de desenvolver?'
  ],

  // §10 — Diário de liderança, modelo aprimorado (base). "opcoes" = resposta rápida (proposta).
  diario: [
    { id: 'q1', pergunta: 'Qual foi meu maior acerto como líder neste plantão?' },
    { id: 'q2', pergunta: 'Como me senti antes, durante e depois da reunião de alinhamento?' },
    { id: 'q3', pergunta: 'Como a equipe reagiu às minhas orientações?' },
    { id: 'q4', pergunta: 'Os profissionais demonstraram autonomia e iniciativa?', opcoes: ['Sim', 'Em parte', 'Não'] },
    { id: 'q5', pergunta: 'Recebi informações completas e no momento adequado?', opcoes: ['Sim', 'Em parte', 'Não'] },
    { id: 'q6', pergunta: 'Qual situação exigiu maior controle emocional?' },
    { id: 'q7', pergunta: 'Em algum momento demonstrei insegurança?', opcoes: ['Não', 'Um pouco', 'Sim'] },
    { id: 'q8', pergunta: 'Meu tom de voz e minha postura foram adequados?', opcoes: ['Sim', 'Em parte', 'Não'] },
    { id: 'q9', pergunta: 'O que aprendi individualmente sobre os profissionais?' },
    { id: 'q10', pergunta: 'Reconheci algum comportamento positivo?', opcoes: ['Sim', 'Não'] },
    { id: 'q11', pergunta: 'O que preciso melhorar no próximo plantão?', ajuste: true }
  ],

  // §8 — Briefing de 5 minutos (base)
  briefing: [
    { min: '0–1', etapa: 'Abertura', conteudo: 'Cumprimentar e apresentar o objetivo.' },
    { min: '1–2', etapa: 'Prioridades', conteudo: 'Demandas que exigem atenção hoje.' },
    { min: '2–3', etapa: 'Responsabilidades', conteudo: 'Distribuir e alinhar atividades, exames, medicações e pendências.' },
    { min: '3–4', etapa: 'Autonomia e comunicação', conteudo: 'O que pode ser resolvido e o que deve ser comunicado.' },
    { min: '4–5', etapa: 'Escuta e encerramento', conteudo: 'Dúvidas, sugestões, barreiras e confirmação do alinhamento.' }
  ],
  briefingFala: [
    'Bom dia, equipe! Vamos fazer nosso alinhamento rápido para organizarmos o plantão e estabelecermos nossas prioridades.',
    'Quero que vocês tenham autonomia e iniciativa nas atividades que são de responsabilidade de cada um. Antecipem as demandas, acompanhem as solicitações de medicações, os horários e os exames dos pacientes.',
    'Caso exista alguma dificuldade, atraso, alteração no quadro clínico ou qualquer situação que necessite da minha intervenção, preciso ser comunicada de forma clara, completa e no momento adequado.',
    'Quero que vocês saibam que estou disponível para orientar, esclarecer dúvidas e auxiliar sempre que necessário.',
    'Conto com a colaboração e a responsabilidade de cada um para que tenhamos um plantão organizado, tranquilo e, principalmente, seguro para os nossos pacientes.',
    'Alguém tem alguma dúvida, dificuldade ou informação importante que precisamos alinhar antes de começarmos?'
  ],

  // §8 — Limites da autonomia (base), organizados em semáforo (proposta, editável)
  limitesPadrao: {
    verde: [
      'Acompanhar solicitações à farmácia',
      'Acompanhar fluxo de exames',
      'Organizar materiais e atividades',
      'Auxiliar colegas dentro das atribuições',
      'Antecipar demandas operacionais'
    ],
    amarelo: [
      'Atrasos que possam comprometer a assistência',
      'Exames não realizados ou atrasos relevantes',
      'Dúvidas técnicas'
    ],
    vermelho: [
      'Alterações clínicas',
      'Intercorrências',
      'Erros e riscos assistenciais',
      'Falta de recursos que comprometa a segurança'
    ]
  },
  limitesRegras: [
    'Delegação não autoriza alterar prescrições, horários de medicação ou tomar decisões clínicas fora das competências profissionais.',
    'Alertas urgentes não devem aguardar reuniões.',
    'Seguir protocolos locais e supervisão adequada.'
  ],

  // §4 — Exemplos de comunicação (base)
  modelosFala: [
    { id: 'pendencia', titulo: 'Pendência', texto: '“Percebi que a atividade que alinhamos ainda não foi realizada. Houve alguma dificuldade ou ficou alguma dúvida? Precisamos resolver essa pendência dentro do prazo necessário. Caso exista algum impedimento, preciso que você me comunique.”' },
    { id: 'amizade', titulo: 'Amizade', texto: '“Quero alinhar uma situação profissional com você. Independentemente da nossa relação pessoal, tenho uma responsabilidade como enfermeira e preciso garantir que os mesmos critérios sejam aplicados a toda a equipe.”' },
    { id: 'questionamento', titulo: 'Questionamento', texto: '“Estou disponível para ouvir seu questionamento. Entretanto, precisamos manter uma comunicação profissional e respeitosa. Se existe algum risco na orientação, precisamos avaliá-lo agora. As demais questões podemos alinhar individualmente.”' },
    { id: 'erro', titulo: 'Erro', texto: '“Precisamos compreender o que aconteceu, avaliar as consequências e adotar as medidas necessárias para evitar que essa situação se repita.”', nota: 'Priorizar contenção do risco e fluxos institucionais de notificação quando pertinentes.' },
    { id: 'reconhecimento', titulo: 'Reconhecimento', texto: '“Percebi sua organização e iniciativa durante o plantão. Essa postura contribuiu para o funcionamento da equipe e para a qualidade da assistência. Quero reconhecer seu trabalho.”', nota: 'Descreva o comportamento específico e o impacto, sem comparações entre profissionais.' }
  ],

  // §4 — Estratégias práticas (base)
  estrategias: [
    { titulo: 'Cobrança', texto: 'Investigar → esclarecer → orientar → definir responsável e prazo → acompanhar.' },
    { titulo: 'Correção', texto: 'Ensinar e demonstrar quando necessário, orientar a correção, avaliar competência e promover autonomia. Não assumir repetidamente a tarefa alheia nem delegar fora das atribuições.' },
    { titulo: 'Amizade', texto: 'Separar vínculo pessoal, relação profissional e responsabilidades funcionais; aplicar critérios equivalentes.' },
    { titulo: 'Questionamento', texto: 'Distinguir dúvida legítima, desrespeito e alerta urgente de segurança. Escutar alertas imediatamente; tratar divergências não urgentes individualmente quando apropriado.' },
    { titulo: 'Estresse', texto: 'Identificar sinais de alteração da voz, postura, expressão facial e velocidade da fala; ajustar a resposta sem retardar ações urgentes.' },
    { titulo: 'Delegação', texto: 'Definir o que, quem, como, quando e quando comunicar à enfermeira; supervisionar conforme risco e competência.' },
    { titulo: 'Reconhecimento', texto: 'Descrever comportamento específico e impacto, sem comparações entre profissionais.' },
    { titulo: 'Comunicação', texto: 'Incentivar informações completas e precoces; utilizar SBAR (Situação, Breve histórico, Avaliação/observações pertinentes, Recomendação ou solicitação) conforme atribuições e protocolos.' }
  ],

  // §4 — Liderança situacional (base)
  situacional: [
    ['Emergência', 'Diretiva, com abertura imediata para alertas de risco'],
    ['Novos profissionais', 'Educativa'],
    ['Dificuldade técnica', 'Orientação e acompanhamento'],
    ['Equipe competente e experiente', 'Delegação e supervisão adequada'],
    ['Conflitos', 'Mediação e investigação'],
    ['Melhoria de processos', 'Participativa'],
    ['Descumprimento de protocolo', 'Correção firme, justa e conforme procedimentos institucionais'],
    ['Desmotivação', 'Escuta, apoio e alinhamento']
  ],

  // §6 — Competência × comprometimento (base)
  matriz: [
    ['Menor', 'Maior', 'Ensinar e capacitar'],
    ['Maior', 'Maior', 'Delegar e estimular autonomia'],
    ['Menor', 'Menor', 'Investigar barreiras, orientar e acompanhar'],
    ['Maior', 'Menor', 'Investigar causas, alinhar expectativas e engajar']
  ],

  // §6 — Ficha individual reutilizável (base)
  ficha: [
    { id: 'experiencia', rotulo: 'Tempo de experiência' },
    { id: 'fortes', rotulo: 'Pontos fortes observados' },
    { id: 'dificuldades', rotulo: 'Dificuldades técnicas ou comportamentais observadas' },
    { id: 'comunicacao', rotulo: 'Estilo de comunicação' },
    { id: 'feedback', rotulo: 'Reação a orientações e feedback' },
    { id: 'pressao', rotulo: 'Comportamento sob pressão' },
    { id: 'autonomia', rotulo: 'Autonomia por atividade' },
    { id: 'estrategia', rotulo: 'Estratégia de liderança proposta' },
    { id: 'revisao', rotulo: 'Revisão posterior' }
  ],

  // Proposta — como a líder está chegando ao plantão
  checkin: [
    { id: 'tranquila', rotulo: 'Tranquila' },
    { id: 'confiante', rotulo: 'Confiante' },
    { id: 'cansada', rotulo: 'Cansada', alerta: true },
    { id: 'tensa', rotulo: 'Tensa', alerta: true },
    { id: 'sobrecarregada', rotulo: 'Sobrecarregada', alerta: true }
  ],

  // Proposta — perguntas para a conversa individual de 2 minutos
  conversaPerguntas: [
    'Como está sendo o plantão para você hoje?',
    'Em que tipo de atividade você se sente mais seguro(a)?',
    'Tem algo que dificulta o seu trabalho e em que eu possa ajudar?',
    'Como você prefere receber orientações e feedback?',
    'Tem alguma coisa que você gostaria de aprender ou assumir?'
  ],

  // Liderança situacional aplicada à delegação (proposta, a partir da §4 e §6)
  niveis: [
    { id: 'ensinar', rotulo: 'Ensinar', desc: 'Demonstrar e acompanhar de perto' },
    { id: 'acompanhar', rotulo: 'Orientar e acompanhar', desc: 'Orientar e conferir com mais frequência' },
    { id: 'delegar', rotulo: 'Delegar e supervisionar', desc: 'Dar autonomia e conferir na ronda' }
  ],

  statusDelegacao: [
    { id: 'combinado', rotulo: 'Combinado' },
    { id: 'andamento', rotulo: 'Em andamento' },
    { id: 'feito', rotulo: 'Feito' },
    { id: 'impedimento', rotulo: 'Impedimento comunicado' },
    { id: 'naofeito', rotulo: 'Não feito' }
  ],

  tiposRegistro: [
    { id: 'observacao', rotulo: 'Observação', curto: 'Obs.' },
    { id: 'reconhecimento', rotulo: 'Reconhecimento', curto: 'Rec.' },
    { id: 'orientacao', rotulo: 'Orientação / correção', curto: 'Ori.' },
    { id: 'conversa', rotulo: 'Conversa individual', curto: 'Conv.' }
  ]
};
