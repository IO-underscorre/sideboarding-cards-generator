import type { MessageSchema } from '../schema'

/**
 * Brazilian Portuguese messages, translated from `en.ts`, which documents each key, for
 * Brazilian Magic players (and the language Wizards prints Magic in for Portuguese speakers):
 * see "Translations" in CONTRIBUTING.md and the glossary in `src/i18n/README.md`.
 */
const ptBR: MessageSchema = {
  app: {
    title: 'Sideboarding Cards Generator',
    shortTitle: 'Sideboarding',
    skip: 'Pular para o editor de matchups',
    undo: 'Desfazer',
    undone: 'Última alteração desfeita.',
    about: 'Sobre e privacidade',
    settings: 'Configurações',
    close: 'Fechar',
    info: 'O que fazem as opções de “{field}”',
    moreInfo: 'Mais sobre “{field}”',
    chosen: 'em uso',
  },

  settings: {
    title: 'Configurações',
    language: 'Idioma',
    app: 'App',
    installHint: 'Abra pela tela inicial ou pela área de trabalho, até sem internet.',
    install: 'Instalar o app',
    data: 'Seus decks',
    dataHint:
      'Salvos automaticamente, só neste navegador. Um backup junta todos os decks e as imagens deles em um arquivo: guarde uma cópia ou use o backup para levar os decks para outro dispositivo ou navegador.',
    export: 'Exportar backup',
    import: 'Importar backup',
  },

  theme: {
    label: 'Tema',
    auto: 'Automático',
    light: 'Claro',
    dark: 'Escuro',
    hint: 'Automático segue o modo claro ou escuro do seu sistema ou navegador.',
  },

  mat: {
    label: 'Prévias das cartas',
    preview: 'Prévia da carta: {name}',
    previewSplit: 'Prévia da carta dividida: {first} e {second}',
    previewEmpty: 'Prévia de uma carta vazia: este deck ainda não tem matchups',
    previous: 'Carta anterior',
    next: 'Próxima carta',
    position: '{current} / {total}',
    positionLong: 'Carta {current} de {total}',
    shown: 'Carta {current} de {total}: {name}.',
    positionFace: 'Carta {current} de {total}, {side}',
    shownFace: 'Carta {current} de {total}, {side}: {name}.',
    sides: {
      front: 'frente',
      back: 'verso',
      left: 'metade esquerda',
      right: 'metade direita',
    },
    downloadPng: 'Baixar PNG',
    overflow: 'Texto muito longo: encurte as notas para imprimir maior.',
    overflowSplit:
      'Texto muito longo para meia carta: transforme a carta em dupla face para imprimir maior.',
  },

  sheet: {
    title: 'Folha de impressão',
    cards: 'nenhuma carta | {n} carta | {n} cartas',
    sheets: 'nenhuma folha | {n} folha | {n} folhas',
    thumb: 'Carta {index}: {name}',
    thumbFace: 'Carta {index}, {side}: {name}',
    thumbSplit: 'Carta dividida {index}: {first} e {second}',
    untitled: 'sem nome',
    paper: 'Tamanho do papel',
    papers: {
      a4: 'A4 (210 × 297 mm)',
      a3: 'A3 (297 × 420 mm)',
      a5: 'A5 (148 × 210 mm)',
      letter: 'Carta EUA (216 × 279 mm)',
      legal: 'Ofício EUA (216 × 356 mm)',
      tabloid: 'Tabloide (279 × 432 mm)',
      card: 'Uma carta por página (63 × 88 mm)',
    },
    perSheet: 'Cartas por folha',
    guides: 'Guias de corte',
    guideKinds: {
      marks: 'Marcas de corte',
      lines: 'Linhas até a borda',
      outlines: 'Contorno das cartas',
      none: 'Nenhuma',
    },
    index: 'Carta de índice',
    indexKinds: {
      off: 'Nenhuma',
      on: 'No início do PDF',
    },
    indexHints: {
      off: 'O PDF começa pelo primeiro matchup.',
      on: 'Uma carta antes de todas as outras, com todos os matchups e o número de cada um.',
    },
    downloadPdf: 'Baixar PDF',
    preparing: 'Preparando o PDF…',
    hint: 'Cartas em tamanho real: imprima em 100% (não em “ajustar à página”) e corte nas guias.',
    hintNoGuides: 'Cartas em tamanho real: imprima em 100% (não em “ajustar à página”).',
    hintCard:
      'Cada carta em uma página própria, em tamanho real e sem margens: para uma gráfica ou uma impressora de cartões.',
    hintDuplexLong: 'Imprima frente e verso, virando pela borda longa.',
    hintDuplexShort: 'Imprima frente e verso, virando pela borda curta.',
    options: 'Opções de impressão',
    what: 'O que imprimir',
    how: 'Como imprimir',
    done: 'Pronto',
    perSheetShort: '{n} por folha',
    paperHint:
      'O papel da sua impressora. Uma carta por página é para uma gráfica ou uma impressora de cartões.',
    perSheetHint: 'Se forem menos do que cabem, ficam juntas no meio da folha.',
    perSheetCard: 'Com Uma carta por página, cada página leva uma carta só.',
    guidesCard: 'Com Uma carta por página, a página é a carta: não tem margens para guias.',
    paperFits: 'Até {n} carta por folha. | Até {n} cartas por folha.',
    guideHints: {
      marks: 'Linhas curtas fora das cartas, alinhadas com as bordas, como nas gráficas.',
      lines: 'Linhas de cada borda das cartas até a borda do papel, para uma guilhotina.',
      outlines: 'Uma linha fina em volta de cada carta, para recortar com tesoura.',
      none: 'Nada: para uma máquina de corte, ou se você mesmo medir.',
    },
    backs: 'Cartas dupla face',
    backKinds: {
      beside: 'Verso ao lado da frente',
      fold: 'Frente e verso juntos, para dobrar',
      duplex: 'Verso do outro lado da folha',
    },
    backHints: {
      beside: 'Recorte e coloque costas com costas no mesmo sleeve.',
      fold: 'Recorte cada par inteiro e dobre para trás na linha tracejada: frente e verso ficam juntos. Eles têm páginas próprias.',
      duplex:
        'Imprima frente e verso: cada verso cai atrás da sua frente, e as cartas simples ficam com o verso em branco.',
    },
    offset: 'Mover os versos',
    offsetHint:
      'Se os versos não caírem bem atrás das frentes, imprima uma folha, meça quanto estão fora e mova-os nessa medida. Números negativos movem para a esquerda ou para cima.',
    offsetX: 'Para a direita (mm)',
    offsetY: 'Para baixo (mm)',
    preview: 'Prévia da página {page} de {pages}',
    previewBack: 'Prévia da página {page} de {pages}, o verso da folha',
    previousPage: 'Página anterior',
    nextPage: 'Próxima página',
    page: '{page} / {pages}',
    pageLong: 'Página {page} de {pages}',
  },

  deck: {
    select: 'Deck',
    edit: 'Editar deck',
    more: 'Mais ações do deck',
    done: 'Concluído',
    region: 'Deck',
    sample:
      'Exemplo: um deck de Boros Burn do Modern com sete matchups, entre eles uma carta dupla face e uma carta dividida. Quando você montar ou importar um deck seu, ele vai ocupar o lugar do exemplo.',
    sampleSteps: {
      deck: 'Novo deck: dê um nome e cole a lista dele.',
      plan: 'Adicione um matchup para cada oponente: as cartas que entram e saem. Para planos diferentes jogando primeiro e segundo, adicione uma segunda face.',
      print: 'Baixe o PDF, imprima em tamanho real e recorte as cartas.',
    },
    saveError:
      'Não salvo: este navegador não deixa o site guardar dados (em uma janela anônima, por exemplo). Exporte um backup nas Configurações para não perder seus decks.',
    name: 'Nome do deck',
    border: 'Borda',
    borders: {
      black: 'Preta',
      white: 'Branca',
      silver: 'Prateada',
    },
    list: 'Lista do deck',
    listSummary: '{main} main · {side} side',
    listEmpty: 'vazia',
    listPlaceholder: 'Deck\n4 Lightning Bolt\n...\n\nSideboard\n2 Rest in Peace',
    listHint:
      'Uma carta por linha, como o Arena e o Magic Online (MTGO) exportam: “4 Lightning Bolt”. Coloque “Sideboard”, ou uma linha em branco, antes do sideboard. Depois as cartas aparecem em todos os matchups.',
    listInfo: {
      formats:
        'Cole a lista como o Arena ou o Magic Online (MTGO) exportam; sites como Moxfield e MTGGoldfish também exportam assim. Códigos de coleção e números de colecionador, como “(MH2) 123”, são ignorados.',
      sideboard:
        'O sideboard começa depois de uma linha “Sideboard” ou de uma linha em branco; uma linha que começa com “SB:” vai para o sideboard onde quer que esteja.',
      changes:
        'Mude a lista quando quiser: todos os matchups mostram as cartas novas, e os planos mantêm as deles, mesmo as que não estão mais na lista.',
    },
    untitled: 'Sem nome',
    defaultName: 'Novo deck',
    actions: {
      create: 'Novo deck',
      copyGuide: 'Copiar o guia como texto',
      delete: 'Excluir deck',
    },
  },

  matchup: {
    heading: 'Matchups',
    add: 'Matchup',
    addLabel: 'Adicionar um matchup',
    untitled: 'Sem nome',
    empty: 'Nenhum matchup neste deck.',
    addFirst: 'Adicionar o primeiro',
    opponent: 'Oponente',
    opponentPlaceholder: 'ex.: Izzet Murktide',
    subtitle: 'Subtítulo',
    subtitlePlaceholder: 'ex.: jogando primeiro',
    subtitleInfo:
      'Uma linha embaixo do título, por exemplo jogando primeiro ou segundo, ou qual versão do deck você enfrenta. Se ficar vazia, a carta mostra “{example}”. Com Na carta desligado, a carta fica sem ela e o plano ganha o espaço.',
    colors: 'Cores do oponente',
    colorNames: {
      W: 'Branco',
      U: 'Azul',
      B: 'Preto',
      R: 'Vermelho',
      G: 'Verde',
    },
    ins: 'Entram',
    outs: 'Saem',
    cardCount: '{n} cartas | {n} carta | {n} cartas',
    oneLess: 'Uma cópia a menos de {card}',
    oneMore: 'Uma cópia a mais de {card}',
    count: {
      ins: '{n} de {owned} entrando',
      outs: '{n} de {owned} saindo',
      insTyped: '{n} entrando, não está na lista do deck',
      outsTyped: '{n} saindo, não está na lista do deck',
    },
    changed: '{card}: {count}. {balance}',
    cardExample: 'ex.: 2 Duress',
    addCard: {
      ins: 'Adicionar uma carta que entra',
      outs: 'Adicionar uma carta que sai',
    },
    addButton: 'Adicionar',
    insEmpty:
      'As cartas do seu sideboard aparecem aqui quando você cola a sua lista em Editar deck. Até lá, digite-as em “Adicionar uma carta que entra”.',
    outsEmpty:
      'As cartas do seu deck principal aparecem aqui quando você cola a sua lista em Editar deck.',
    balance: {
      empty: 'Nenhuma mudança ainda.',
      balanced: 'Equilibrado: {ins} entrando, {outs} saindo.',
      tooManyIn: '{ins} entrando, {outs} saindo: tire mais {diff}.',
      tooManyOut: '{outs} saindo, {ins} entrando: coloque mais {diff}.',
    },
    notes: 'Notas',
    notesPlaceholder: 'ex.: jogando primeiro ou segundo, cartas para ficar de olho',
    onCard: 'Na carta',
    subtitleOffCard: 'Não é impresso: fica aqui e no guia em texto.',
    notesOffCard: 'Não são impressas: ficam aqui e no guia em texto.',
    notesOffSplit: 'Não são impressas em uma carta dividida: ficam aqui e no guia em texto.',
    notesInfo:
      'Impressas embaixo do plano, em itálico: o que lembrar durante a partida. Com Na carta desligado, elas ficam aqui e no guia em texto (Copiar o guia como texto, nas ações do deck), e o plano ganha o espaço delas, então o texto dele pode ficar maior.',
    notesInfoSplit:
      'Uma carta dividida não tem espaço para notas: elas ficam aqui e no guia em texto (Copiar o guia como texto, nas ações do deck). Para imprimi-las, transforme a carta em dupla face.',
    image: 'Imagem da carta (opcional)',
    addImage: 'Adicionar imagem',
    changeImage: 'Trocar imagem',
    removeImage: 'Remover imagem',
    imageAdded: 'Imagem adicionada à carta.',
    imageChanged: 'Imagem da carta trocada.',
    imageRemoved: 'Imagem removida da carta.',
    moveUp: 'Mover para antes',
    moveDown: 'Mover para depois',
    moved: 'Movido para a posição {position} de {total}.',
    duplicate: 'Duplicar',
    delete: 'Excluir matchup',
    copyName: '{name} (cópia)',
    copyFallback: 'Matchup',
    pair: {
      add: 'Adicionar uma segunda face',
      title: 'Adicionar uma segunda face',
      intro: 'Este matchup e o que você escolher são impressos em uma só carta, um em cada face.',
      layout: 'Tipo de carta',
      layouts: {
        dfc: 'Carta dupla face',
        split: 'Carta dividida',
      },
      layoutHints: {
        dfc: 'Uma face na frente, a outra no verso.',
        split:
          'As duas faces na frente, lado a lado e menores: só título, subtítulo e as cartas que entram e saem.',
      },
      layoutInfo: {
        dfc: 'Cada face é uma carta inteira, com notas e imagem. Em Opções de impressão você escolhe onde fica o verso: ao lado da frente, unido a ela para dobrar, ou do outro lado da folha. Depois frente e verso vão em um só sleeve.',
        split:
          'Como as cartas divididas de Magic: cada metade é uma carta reduzida e girada um quarto de volta. Uma carta só para imprimir e recortar, nada para juntar costas com costas; as notas ficam no app e no guia em texto.',
      },
      source: 'Segunda face',
      copy: 'Uma cópia deste matchup',
      copyHint:
        'Depois é só mudar o que for diferente, por exemplo jogando primeiro e jogando segundo.',
      empty: 'Um matchup vazio',
      existing: 'Outro matchup do deck',
      existingSelect: 'Matchup',
      confirm: 'Adicionar',
      added: 'Segunda face adicionada e selecionada.',
      front: 'Frente de uma carta dupla face',
      back: 'Verso de uma carta dupla face',
      left: 'Metade esquerda de uma carta dividida',
      right: 'Metade direita de uma carta dividida',
      single: 'Carta simples',
      splitHint: 'Cada metade imprime só o título, o subtítulo e as cartas que entram e saem.',
      group: 'Carta dupla face {number}',
      groupSplit: 'Carta dividida {number}',
      swap: 'Trocar frente e verso',
      swapSplit: 'Trocar as metades',
      swapped: 'Frente e verso trocados: este matchup agora está {side}.',
      swappedSplit: 'Metades trocadas: este matchup agora está {side}.',
      sides: {
        front: 'na frente',
        back: 'no verso',
        left: 'à esquerda',
        right: 'à direita',
      },
      toSplit: 'Transformar em carta dividida',
      toDfc: 'Transformar em dupla face',
      madeSplit: 'Agora é uma carta dividida: as duas faces estão na frente.',
      madeDfc: 'Agora é uma carta dupla face: uma face de cada lado.',
      separate: 'Separar em duas cartas',
      separated: 'Agora são duas cartas simples.',
    },
  },

  card: {
    opponent: 'Oponente',
    subtitle: 'Sideboard · {deck}',
    myDeck: 'meu deck',
    ins: 'ENTRAM',
    outs: 'SAEM',
    none: 'nenhuma',
    updated: 'atual. {date}',
    emptyTitle: 'Nenhum matchup',
    emptyNotes: 'Adicione um matchup no editor para criar a primeira carta.',
    index: 'Índice',
  },

  guide: {
    heading: '{deck} — guia de sideboard',
    versus: 'vs {opponent}',
    ins: 'ENTRAM',
    outs: 'SAEM',
    notes: 'Notas',
  },

  toast: {
    undo: 'Desfazer',
    matchupDeleted: 'Matchup excluído.',
    deckDeleted: 'Deck “{name}” excluído.',
    guideCopied: 'Guia copiado para a área de transferência.',
    copyFailed: 'Não foi possível copiar o guia: o navegador não deixou.',
    imported: 'Deck importado. | {n} decks importados.',
    invalidBackup: 'Arquivo inválido: escolha um backup exportado deste app.',
    imageFailed: 'Não foi possível ler esta imagem: tente outro arquivo.',
    pdfFailed: 'Não foi possível criar o PDF.',
    pngFailed: 'Não foi possível criar o PNG.',
    offlineReady: 'Agora funciona também sem internet.',
  },

  update: {
    available: 'Há uma nova versão disponível.',
    announce:
      'Há uma nova versão disponível. Os botões Atualizar e Mais tarde estão no fim da página.',
    reload: 'Atualizar',
    later: 'Mais tarde',
  },

  about: {
    title: 'Sobre e privacidade',
    intro:
      'Um projeto pessoal e gratuito de {owner}: seu plano de sideboard para cada matchup, em uma carta que viaja junto com o seu deck.',
    contact: 'Dúvidas, ideias ou bugs? Escreva para {email}.',
    unofficial: {
      heading: 'Conteúdo de fã não oficial',
      notice:
        'Sideboarding Cards Generator is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.',
      trademarks:
        'Magic: The Gathering e os nomes das suas cartas são propriedade da Wizards of the Coast LLC, usados aqui como permite a sua {policy}.',
      policy: 'Fan Content Policy',
    },
    privacy: {
      heading: 'Privacidade',
      updated: 'Atualizado em {date}.',
      device: {
        heading: 'Seus decks ficam no seu dispositivo',
        body: 'Seus decks, as imagens deles e suas escolhas de tema, idioma e impressão ficam salvos só neste navegador, neste dispositivo (no IndexedDB e no localStorage), assim como os arquivos do app, para que ele funcione sem internet. Nada disso é enviado para mim nem para mais ninguém: não há contas, cookies, estatísticas, anúncios nem rastreadores. Os backups e as cartas que você baixa são arquivos no seu dispositivo, seus para guardar ou compartilhar.',
      },
      banner: {
        heading: 'Por que não há aviso de cookies',
        body: 'O que o app guarda no seu navegador serve só às funções que você usa: guardar seus decks, lembrar suas escolhas, funcionar sem internet. Um armazenamento estritamente necessário como este não exige consentimento pelas regras da União Europeia e da Itália, então não há nada para aceitar.',
      },
      delete: {
        heading: 'Como apagar seus dados',
        body: 'Exclua decks no app, ou apague os dados deste site nas configurações do navegador para remover tudo, inclusive a cópia offline. Se quiser manter seus decks, exporte um backup antes.',
      },
      hosting: {
        heading: 'Hospedagem',
        body: 'O site é hospedado no GitHub Pages, um serviço da GitHub, Inc. Como qualquer servidor web, ele recebe o seu endereço IP quando você abre o site, e o GitHub o registra por motivos de segurança. Eu não tenho acesso a esses registros. O GitHub explica como os trata na sua {policy}.',
        policy: 'declaração de privacidade',
      },
      email: {
        heading: 'Se você me escrever',
        body: 'Uso seu endereço e sua mensagem só para responder, e apago os dois quando não forem mais necessários.',
      },
      rights: {
        heading: 'Contato e seus direitos',
        body: 'Este site é mantido por {owner}, no endereço {email}. Pelo Regulamento Geral sobre a Proteção de Dados da União Europeia (GDPR), você pode me perguntar quais dados pessoais seus eu tenho (na prática, só os e-mails que você me enviou) e pedir que sejam corrigidos ou apagados. Para os registros do GitHub, fale com o GitHub como explica a declaração de privacidade dele. Você também pode apresentar uma reclamação ao {authority}, a autoridade italiana de proteção de dados, ou à autoridade de proteção de dados do seu país.',
        authority: 'Garante per la protezione dei dati personali',
      },
    },
    keyboard: {
      heading: 'Atalhos de teclado',
      skip: {
        keys: 'Tab',
        action:
          'Se for a primeira tecla, no topo da página: mostra um link que pula direto para o editor de matchups.',
      },
      undo: {
        keys: 'Ctrl+Z (⌘Z no Mac)',
        action: 'Desfaz a última alteração, em qualquer deck.',
      },
      step: {
        keys: '← e →',
        action: 'Mostra a carta anterior ou a próxima, quando você não está digitando em um campo.',
      },
      escape: {
        keys: 'Esc',
        action: 'Fecha uma janela, um menu ou uma mensagem na parte de baixo da tela.',
      },
    },
    credits: {
      heading: 'Créditos e licença',
      fonts: 'Fontes: Cinzel, Crimson Pro e Figtree, sob a SIL Open Font License.',
      icons: 'Ícones: Material Symbols do Google, sob a {license}.',
      apache: 'Apache License 2.0',
      libraries: 'Feito com Vue, Pinia, vue-i18n, idb-keyval e Workbox.',
      licenses: 'O texto completo das licenças está em {file}.',
      code: 'O código-fonte é livre, sob a licença MIT, no {github}.',
      github: 'GitHub',
    },
  },

  sample: {
    prowess: {
      subtitle: 'Mate as criaturas',
      notes:
        'Searing Blood em Swiftspear ou Slickshot mata e dá 3 na cara. Kor Firewalker anula o burn deles.',
    },
    energyPlay: {
      subtitle: 'Jogando primeiro',
      notes:
        'O deck mais rápido é você: burn na cara. Roiling Vortex impede que Guide of Souls e Phlage deem vida a eles.',
    },
    energyDraw: {
      subtitle: 'Jogando segundo',
      notes:
        'Eles são mais rápidos: mate primeiro Guide of Souls e Ocelot Pride, depois vá na cara. Path nas ameaças grandes.',
    },
    eldrazi: {
      subtitle: 'Pare o combo',
      notes:
        'Use Bolt em Basking Broodscale assim que entrar e Smash em Blade of the Bloodchief: o combo precisa dos dois.',
    },
    affinity: {
      subtitle: 'Artefatos primeiro',
      notes:
        'Smash primeiro em Cranial Plating: cada Smash também causa 3 de dano a eles. Guarde os Bolts para Pinnacle Emissary.',
    },
    livingEnd: {
      subtitle: 'Hate de cemitério',
      notes: 'Rest in Peace até o turno 2 quase ganha o jogo. Conte o dano antes de cada cascata.',
    },
    amulet: {
      subtitle: 'É corrida',
      notes: 'Burn só na cara. Guarde Skewer para fechar depois do combate.',
    },
  },
}

export default ptBR
