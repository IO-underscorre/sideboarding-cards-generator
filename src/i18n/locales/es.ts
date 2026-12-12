import type { MessageSchema } from '../schema'

/**
 * Spanish messages, translated from `en.ts`, which documents each key, for Spanish-speaking
 * Magic players in Spain and Latin America alike: see "Translations" in CONTRIBUTING.md and the
 * glossary in `src/i18n/README.md`.
 */
const es: MessageSchema = {
  app: {
    title: 'Sideboarding Cards Generator',
    shortTitle: 'Sideboarding',
    skip: 'Saltar al editor de matchups',
    undo: 'Deshacer',
    undone: 'Último cambio deshecho.',
    about: 'Información y privacidad',
    settings: 'Configuración',
    close: 'Cerrar',
    info: 'Qué hacen las opciones de «{field}»',
    moreInfo: 'Más sobre «{field}»',
    chosen: 'en uso',
  },

  settings: {
    title: 'Configuración',
    language: 'Idioma',
    app: 'App',
    installHint: 'Ábrela desde la pantalla de inicio o el escritorio, también sin conexión.',
    install: 'Instalar la app',
    data: 'Tus mazos',
    dataHint:
      'Se guardan solos, solo en este navegador. Una copia de seguridad reúne todos los mazos y sus imágenes en un archivo: guárdala, o úsala para pasarlos a otro dispositivo o navegador.',
    export: 'Exportar copia de seguridad',
    import: 'Importar copia de seguridad',
  },

  theme: {
    label: 'Tema',
    auto: 'Automático',
    light: 'Claro',
    dark: 'Oscuro',
    hint: 'Automático sigue el modo claro u oscuro de tu sistema o navegador.',
  },

  mat: {
    label: 'Vistas previas de las cartas',
    preview: 'Vista previa de la carta: {name}',
    previewSplit: 'Vista previa de la carta partida: {first} y {second}',
    previewEmpty: 'Vista previa de una carta vacía: este mazo aún no tiene matchups',
    previous: 'Carta anterior',
    next: 'Carta siguiente',
    position: '{current} / {total}',
    positionLong: 'Carta {current} de {total}',
    shown: 'Carta {current} de {total}: {name}.',
    positionFace: 'Carta {current} de {total}, {side}',
    shownFace: 'Carta {current} de {total}, {side}: {name}.',
    sides: {
      front: 'cara frontal',
      back: 'cara trasera',
      left: 'mitad izquierda',
      right: 'mitad derecha',
    },
    downloadPng: 'Descargar PNG',
    flip: 'Dar la vuelta a la carta',
    overflow: 'Texto muy largo: acorta las notas para imprimirlo más grande.',
    overflowSplit:
      'Texto muy largo para media carta: haz la carta de dos caras para imprimirlo más grande.',
  },

  sheet: {
    title: 'Hoja de impresión',
    cards: 'ninguna carta | {n} carta | {n} cartas',
    sheets: 'ninguna hoja | {n} hoja | {n} hojas',
    thumb: 'Carta {index}: {name}',
    thumbFace: 'Carta {index}, {side}: {name}',
    thumbSplit: 'Carta partida {index}: {first} y {second}',
    untitled: 'sin nombre',
    paper: 'Tamaño del papel',
    papers: {
      a4: 'A4 (210 × 297 mm)',
      a3: 'A3 (297 × 420 mm)',
      a5: 'A5 (148 × 210 mm)',
      letter: 'Carta EE. UU. (216 × 279 mm)',
      legal: 'Legal EE. UU. (216 × 356 mm)',
      tabloid: 'Tabloide (279 × 432 mm)',
      card: 'Una carta por página (63 × 88 mm)',
    },
    perSheet: 'Cartas por hoja',
    guides: 'Guías de corte',
    guideKinds: {
      marks: 'Marcas de corte',
      lines: 'Líneas hasta el borde',
      outlines: 'Contorno de las cartas',
      none: 'Ninguna',
    },
    index: 'Carta de índice',
    indexKinds: {
      off: 'Ninguna',
      on: 'Al principio del PDF',
    },
    indexHints: {
      off: 'El PDF empieza por el primer matchup.',
      on: 'Una carta antes de todas las demás, con todos los matchups y su número.',
    },
    downloadPdf: 'Descargar PDF',
    preparing: 'Preparando el PDF…',
    hint: 'Cartas a tamaño real: imprime al 100\u00a0% (no «ajustar a la página») y recorta por las guías.',
    hintNoGuides: 'Cartas a tamaño real: imprime al 100\u00a0% (no «ajustar a la página»).',
    hintCard:
      'Cada carta en su propia página, a tamaño real y sin márgenes: para una imprenta o una impresora de tarjetas.',
    hintDuplexLong: 'Imprime a doble cara, volteando por el borde largo.',
    hintDuplexShort: 'Imprime a doble cara, volteando por el borde corto.',
    options: 'Opciones de impresión',
    what: 'Qué imprimir',
    how: 'Cómo imprimir',
    done: 'Listo',
    perSheetShort: '{n} por hoja',
    paperHint:
      'El papel de tu impresora. Una carta por página es para una imprenta o una impresora de tarjetas.',
    perSheetHint: 'Si son menos de las que caben, quedan juntas en el centro de la hoja.',
    perSheetCard: 'Con Una carta por página, cada página lleva una sola carta.',
    guidesCard: 'Con Una carta por página, la página es la carta: no tiene márgenes para guías.',
    paperFits: 'Hasta {n} carta por hoja. | Hasta {n} cartas por hoja.',
    guideHints: {
      marks: 'Líneas cortas fuera de las cartas, alineadas con sus bordes, como en las imprentas.',
      lines: 'Líneas desde cada borde de las cartas hasta el borde del papel, para una guillotina.',
      outlines: 'Una línea fina alrededor de cada carta, para recortar con tijeras.',
      none: 'Nada: para una máquina de corte, o si mides tú.',
    },
    backs: 'Cartas de dos caras',
    backKinds: {
      beside: 'Cara trasera junto a la frontal',
      fold: 'Las dos caras unidas, para doblar',
      duplex: 'Cara trasera al otro lado de la hoja',
    },
    backHints: {
      beside: 'Recórtalas y ponlas espalda con espalda en la misma funda.',
      fold: 'Recorta cada pareja entera y dóblala hacia atrás por la línea discontinua: las dos caras quedan unidas. Van en páginas aparte.',
      duplex:
        'Imprime a doble cara: cada cara trasera cae detrás de su frontal, y las cartas sueltas quedan con el dorso en blanco.',
    },
    offset: 'Mover las caras traseras',
    offsetHint:
      'Si las caras traseras no caen justo detrás de las frontales, imprime una hoja, mide cuánto se desvían y muévelas eso mismo. Los números negativos las mueven a la izquierda o hacia arriba.',
    offsetX: 'A la derecha (mm)',
    offsetY: 'Hacia abajo (mm)',
    preview: 'Vista previa de la página {page} de {pages}',
    previewBack: 'Vista previa de la página {page} de {pages}, el dorso de la hoja',
    previousPage: 'Página anterior',
    nextPage: 'Página siguiente',
    page: '{page} / {pages}',
    pageLong: 'Página {page} de {pages}',
  },

  deck: {
    select: 'Mazo',
    edit: 'Editar mazo',
    more: 'Más acciones del mazo',
    done: 'Listo',
    region: 'Mazo',
    sample:
      'Ejemplo: un mazo de Boros Burn de Modern con siete matchups, entre ellos una carta de dos caras y una carta partida. Cuando crees o importes un mazo propio, ocupará el lugar del ejemplo.',
    sampleSteps: {
      deck: 'Mazo nuevo: ponle nombre y pega su lista.',
      plan: 'Añade un matchup por cada rival: las cartas que entran y salen. Para planes distintos empezando y robando, añade una segunda cara.',
      print: 'Descarga el PDF, imprímelo a tamaño real y recorta las cartas.',
    },
    saveError:
      'No se ha guardado: este navegador no deja que el sitio guarde datos (en una ventana privada, por ejemplo). Exporta una copia de seguridad desde Configuración para no perder tus mazos.',
    name: 'Nombre del mazo',
    border: 'Borde',
    borders: {
      black: 'Negro',
      white: 'Blanco',
      silver: 'Plateado',
    },
    list: 'Lista del mazo',
    listSummary: '{main} main · {side} side',
    listEmpty: 'vacía',
    listPlaceholder: 'Deck\n4 Lightning Bolt\n...\n\nSideboard\n2 Rest in Peace',
    listHint:
      'Una carta por línea, como las exportan Arena y Magic Online (MTGO): «4 Lightning Bolt». Pon «Sideboard», o una línea vacía, antes del sideboard. Así las cartas aparecen en cada matchup.',
    listInfo: {
      formats:
        'Pega la lista como la exportan Arena o Magic Online (MTGO); webs como Moxfield y MTGGoldfish también la exportan así. Los códigos de edición y los números de colección, como «(MH2) 123», se ignoran.',
      sideboard:
        'El sideboard empieza tras una línea «Sideboard» o una línea vacía; una línea que empieza por «SB:» va al sideboard esté donde esté.',
      changes:
        'Cambia la lista cuando quieras: cada matchup muestra las cartas nuevas y los planes conservan las suyas, incluso las que ya no están en la lista.',
    },
    untitled: 'Sin nombre',
    defaultName: 'Mazo nuevo',
    actions: {
      create: 'Mazo nuevo',
      copyGuide: 'Copiar la guía como texto',
      delete: 'Eliminar mazo',
    },
  },

  matchup: {
    heading: 'Matchups',
    add: 'Matchup',
    addLabel: 'Añadir un matchup',
    untitled: 'Sin nombre',
    empty: 'No hay matchups en este mazo.',
    addFirst: 'Añadir el primero',
    opponent: 'Rival',
    opponentPlaceholder: 'p. ej. Izzet Murktide',
    subtitle: 'Subtítulo',
    subtitlePlaceholder: 'p. ej. empezando',
    subtitleInfo:
      'Una línea bajo el título, por ejemplo empezando o robando, o qué versión del mazo tienes enfrente. Si la dejas vacía, la carta muestra «{example}». Con En la carta desactivado, la carta no lleva subtítulo y el plan ocupa su espacio.',
    colors: 'Colores del rival',
    colorNames: {
      W: 'Blanco',
      U: 'Azul',
      B: 'Negro',
      R: 'Rojo',
      G: 'Verde',
    },
    ins: 'Entran',
    outs: 'Salen',
    cardCount: '{n} cartas | {n} carta | {n} cartas',
    oneLess: 'Una copia menos de {card}',
    oneMore: 'Una copia más de {card}',
    count: {
      ins: '{n} de {owned} dentro',
      outs: '{n} de {owned} fuera',
      insTyped: '{n} dentro, no está en la lista del mazo',
      outsTyped: '{n} fuera, no está en la lista del mazo',
    },
    changed: '{card}: {count}. {balance}',
    cardExample: 'p. ej. 2 Duress',
    addCard: {
      ins: 'Añadir una carta que entra',
      outs: 'Añadir una carta que sale',
    },
    addButton: 'Añadir',
    insEmpty:
      'Las cartas de tu sideboard aparecen aquí cuando pegas tu lista en Editar mazo. Mientras tanto, escríbelas en «Añadir una carta que entra».',
    outsEmpty:
      'Las cartas de tu mazo principal aparecen aquí cuando pegas tu lista en Editar mazo.',
    balance: {
      empty: 'Todavía no hay cambios.',
      balanced: 'Equilibrado: {ins} dentro, {outs} fuera.',
      tooManyIn: '{ins} dentro, {outs} fuera: saca {diff} más.',
      tooManyOut: '{outs} fuera, {ins} dentro: mete {diff} más.',
    },
    notes: 'Notas',
    notesPlaceholder: 'p. ej. empezando o robando, cartas a vigilar',
    onCard: 'En la carta',
    subtitleOffCard: 'No se imprime: se queda aquí y en la guía en texto.',
    notesOffCard: 'No se imprimen: se quedan aquí y en la guía en texto.',
    notesOffSplit: 'No se imprimen en una carta partida: se quedan aquí y en la guía en texto.',
    notesInfo:
      'Se imprimen bajo el plan, en cursiva: lo que quieres recordar durante la partida. Con En la carta desactivado, se quedan aquí y en la guía en texto (Copiar la guía como texto, entre las acciones del mazo), y el plan ocupa su espacio, así su texto puede ser más grande.',
    notesInfoSplit:
      'En una carta partida no hay espacio para notas: se quedan aquí y en la guía en texto (Copiar la guía como texto, entre las acciones del mazo). Para imprimirlas, convierte la carta en una de dos caras.',
    image: 'Imagen de la carta (opcional)',
    addImage: 'Añadir imagen',
    changeImage: 'Cambiar imagen',
    removeImage: 'Quitar imagen',
    imageAdded: 'Imagen añadida a la carta.',
    imageChanged: 'Imagen de la carta cambiada.',
    imageRemoved: 'Imagen quitada de la carta.',
    moveUp: 'Mover antes',
    moveDown: 'Mover después',
    moved: 'Movido a la posición {position} de {total}.',
    duplicate: 'Duplicar',
    delete: 'Eliminar matchup',
    copyName: '{name} (copia)',
    copyFallback: 'Matchup',
    pair: {
      add: 'Añadir una segunda cara',
      title: 'Añadir una segunda cara',
      intro: 'Este matchup y el que elijas se imprimen en una sola carta, uno en cada cara.',
      layout: 'Tipo de carta',
      layouts: {
        dfc: 'Carta de dos caras',
        split: 'Carta partida',
      },
      layoutHints: {
        dfc: 'Una cara delante y la otra detrás.',
        split:
          'Las dos caras delante, una al lado de la otra y más pequeñas: solo título, subtítulo y las cartas que entran y salen.',
      },
      layoutInfo: {
        dfc: 'Cada cara es una carta entera, con notas e imagen. En Opciones de impresión eliges dónde va la cara trasera: al lado de la frontal, unida a ella para doblarla o en el otro lado de la hoja. Luego las dos caras van en una sola funda.',
        split:
          'Como las cartas partidas de Magic: cada mitad es una carta reducida y girada un cuarto de vuelta. Una sola carta que imprimir y recortar, nada que juntar espalda con espalda; las notas se quedan en la app y en la guía en texto.',
      },
      source: 'Segunda cara',
      copy: 'Una copia de este matchup',
      copyHint: 'Luego cambias solo lo que sea distinto, por ejemplo empezando y robando.',
      empty: 'Un matchup vacío',
      existing: 'Otro matchup del mazo',
      existingSelect: 'Matchup',
      confirm: 'Añadir',
      added: 'Segunda cara añadida y seleccionada.',
      front: 'Cara frontal de una carta de dos caras',
      back: 'Cara trasera de una carta de dos caras',
      left: 'Mitad izquierda de una carta partida',
      right: 'Mitad derecha de una carta partida',
      splitHint: 'Cada mitad imprime solo el título, el subtítulo y las cartas que entran y salen.',
      group: 'Carta de dos caras {number}',
      groupSplit: 'Carta partida {number}',
      swap: 'Intercambiar las caras',
      swapSplit: 'Intercambiar las mitades',
      swapped: 'Caras intercambiadas: este matchup ahora está {side}.',
      swappedSplit: 'Mitades intercambiadas: este matchup ahora está {side}.',
      sides: {
        front: 'en la cara frontal',
        back: 'en la cara trasera',
        left: 'a la izquierda',
        right: 'a la derecha',
      },
      toSplit: 'Convertir en carta partida',
      toDfc: 'Convertir en carta de dos caras',
      madeSplit: 'Ahora es una carta partida: las dos caras están delante.',
      madeDfc: 'Ahora es una carta de dos caras: una cara en cada lado.',
      separate: 'Separar en dos cartas',
      separated: 'Ahora son dos cartas sueltas.',
    },
  },

  card: {
    opponent: 'Rival',
    subtitle: 'Sideboard · {deck}',
    myDeck: 'mi mazo',
    ins: 'ENTRAN',
    outs: 'SALEN',
    none: 'ninguna',
    updated: 'act. {date}',
    emptyTitle: 'Sin matchups',
    emptyNotes: 'Añade un matchup en el editor para crear la primera carta.',
    index: 'Índice',
  },

  guide: {
    heading: '{deck} — guía de sideboard',
    versus: 'vs {opponent}',
    ins: 'ENTRAN',
    outs: 'SALEN',
    notes: 'Notas',
  },

  toast: {
    undo: 'Deshacer',
    matchupDeleted: 'Matchup eliminado.',
    deckDeleted: 'Mazo «{name}» eliminado.',
    guideCopied: 'Guía copiada al portapapeles.',
    copyFailed: 'No se pudo copiar la guía: el navegador no lo permitió.',
    imported: 'Mazo importado. | {n} mazos importados.',
    invalidBackup: 'Archivo no válido: elige una copia de seguridad exportada desde esta app.',
    imageFailed: 'No se puede leer esta imagen: prueba con otro archivo.',
    pdfFailed: 'No se pudo crear el PDF.',
    pngFailed: 'No se pudo crear el PNG.',
    offlineReady: 'Ya funciona también sin conexión.',
  },

  update: {
    available: 'Hay una nueva versión disponible.',
    announce:
      'Hay una nueva versión disponible. Los botones Actualizar y Más tarde están al final de la página.',
    reload: 'Actualizar',
    later: 'Más tarde',
  },

  about: {
    title: 'Información y privacidad',
    intro:
      'Un proyecto personal y gratuito de {owner}: tu plan de sideboard para cada matchup, en una carta que viaja con tu mazo.',
    contact: '¿Preguntas, ideas o errores? Escribe a {email}.',
    unofficial: {
      heading: 'Contenido de fans no oficial',
      notice:
        'Sideboarding Cards Generator is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.',
      trademarks:
        'Magic: The Gathering y los nombres de sus cartas son propiedad de Wizards of the Coast LLC, y se usan aquí como permite su {policy}.',
      policy: 'Fan Content Policy',
    },
    privacy: {
      heading: 'Privacidad',
      updated: 'Última actualización: {date}.',
      device: {
        heading: 'Tus mazos se quedan en tu dispositivo',
        body: 'Tus mazos, sus imágenes y tus preferencias de tema, idioma e impresión se guardan solo en este navegador, en este dispositivo (en IndexedDB y localStorage), igual que los archivos de la app, para que funcione sin conexión. Nada de esto se me envía a mí ni a nadie más: no hay cuentas, cookies, estadísticas, anuncios ni rastreadores. Las copias de seguridad y las cartas que descargas son archivos en tu dispositivo, tuyos para guardarlos o compartirlos.',
      },
      banner: {
        heading: 'Por qué no hay aviso de cookies',
        body: 'Lo que la app guarda en tu navegador solo sirve a funciones que usas: conservar tus mazos, recordar tus preferencias y funcionar sin conexión. Un almacenamiento estrictamente necesario como este no requiere consentimiento según las normas europeas e italianas, así que no hay nada que aceptar.',
      },
      delete: {
        heading: 'Borrar tus datos',
        body: 'Elimina mazos en la app, o borra los datos de este sitio en la configuración de tu navegador para quitarlo todo, incluida la copia sin conexión. Si quieres conservar tus mazos, exporta antes una copia de seguridad.',
      },
      hosting: {
        heading: 'Alojamiento',
        body: 'El sitio está alojado en GitHub Pages, un servicio de GitHub, Inc. Como cualquier servidor web, recibe tu dirección IP cuando abres el sitio, y GitHub la registra por motivos de seguridad. Yo no tengo acceso a esos registros. GitHub explica cómo los trata en su {policy}.',
        policy: 'declaración de privacidad',
      },
      email: {
        heading: 'Si me escribes',
        body: 'Uso tu dirección y tu mensaje solo para responderte, y los borro cuando ya no hacen falta.',
      },
      rights: {
        heading: 'Contacto y tus derechos',
        body: 'Este sitio lo gestiona {owner}, en {email}. Según el Reglamento General de Protección de Datos (RGPD), puedes preguntarme qué datos personales tuyos tengo (en la práctica, solo los correos que me hayas enviado) y pedir que se corrijan o se borren. Para los registros de GitHub, ponte en contacto con GitHub como explica su declaración de privacidad. También puedes presentar una reclamación ante el {authority}, la autoridad italiana de protección de datos, o ante la de tu país.',
        authority: 'Garante per la protezione dei dati personali',
      },
    },
    keyboard: {
      heading: 'Atajos de teclado',
      skip: {
        keys: 'Tab',
        action:
          'Si es lo primero que pulsas, arriba de la página: muestra un enlace que lleva directo al editor de matchups.',
      },
      undo: {
        keys: 'Ctrl+Z (⌘Z en Mac)',
        action: 'Deshace el último cambio, en cualquier mazo.',
      },
      step: {
        keys: '← y →',
        action:
          'Muestra la carta anterior o la siguiente, cuando no estás escribiendo en un campo.',
      },
      escape: {
        keys: 'Esc',
        action:
          'Cierra un cuadro de diálogo, un menú o un mensaje en la parte inferior de la pantalla.',
      },
    },
    credits: {
      heading: 'Créditos y licencia',
      fonts: 'Fuentes: Cinzel, Crimson Pro y Figtree, bajo la SIL Open Font License.',
      icons: 'Iconos: Material Symbols de Google, bajo la {license}.',
      apache: 'Apache License 2.0',
      libraries: 'Hecho con Vue, Pinia, vue-i18n, idb-keyval y Workbox.',
      licenses: 'Sus licencias completas están en {file}.',
      code: 'El código fuente es libre, bajo la licencia MIT, en {github}.',
      github: 'GitHub',
    },
  },

  sample: {
    prowess: {
      subtitle: 'Mata a las criaturas',
      notes:
        'Searing Blood sobre Swiftspear o Slickshot lo mata y hace 3 a la cara. Kor Firewalker anula su burn.',
    },
    energyPlay: {
      subtitle: 'Empezando',
      notes:
        'El mazo más rápido eres tú: burn a la cara. Roiling Vortex impide que ganen vidas con Guide of Souls y Phlage.',
    },
    energyDraw: {
      subtitle: 'Robando',
      notes:
        'Ellos son más rápidos: mata primero a Guide of Souls y Ocelot Pride, luego ve a la cara. Path para las amenazas grandes.',
    },
    eldrazi: {
      subtitle: 'Para el combo',
      notes:
        'Bolt a Basking Broodscale en cuanto salga y rompe Blade of the Bloodchief con Smash: el combo necesita los dos.',
    },
    affinity: {
      subtitle: 'Primero los artefactos',
      notes:
        'Smash primero a Cranial Plating: cada Smash también les hace 3 de daño. Guarda los Bolt para Pinnacle Emissary.',
    },
    livingEnd: {
      subtitle: 'Hate de cementerio',
      notes: 'Rest in Peace en turno 2 casi gana la partida. Cuenta el daño antes de cada cascada.',
    },
    amulet: {
      subtitle: 'Es una carrera',
      notes: 'Todo el burn a la cara. Guarda Skewer para rematar tras el combate.',
    },
  },
}

export default es
