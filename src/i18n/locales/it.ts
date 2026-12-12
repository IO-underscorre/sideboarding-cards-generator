import type { MessageSchema } from '../schema'

/**
 * Italian messages, translated from `en.ts`, which documents each key, for Italian Magic players:
 * see "Translations" in CONTRIBUTING.md and the glossary in `src/i18n/README.md`.
 */
const it: MessageSchema = {
  app: {
    title: 'Sideboarding Cards Generator',
    shortTitle: 'Sideboarding',
    skip: 'Vai all’editor dei matchup',
    undo: 'Annulla',
    undone: 'Ultima modifica annullata.',
    about: 'Info e privacy',
    settings: 'Impostazioni',
    close: 'Chiudi',
    info: 'Cosa fanno le scelte di “{field}”',
    moreInfo: 'Più informazioni su “{field}”',
    chosen: 'in uso',
  },

  settings: {
    title: 'Impostazioni',
    language: 'Lingua',
    app: 'App',
    installHint: 'Aprila dalla schermata Home o dal desktop, anche offline.',
    install: 'Installa l’app',
    data: 'I tuoi mazzi',
    dataHint:
      'Salvati in automatico, solo in questo browser. Un backup mette tutti i mazzi e le loro immagini in un unico file: tienine una copia, o usalo per spostarli su un altro dispositivo o browser.',
    export: 'Esporta backup',
    import: 'Importa backup',
  },

  theme: {
    label: 'Tema',
    auto: 'Automatico',
    light: 'Chiaro',
    dark: 'Scuro',
    hint: 'Automatico segue l’impostazione chiara o scura del sistema o del browser.',
  },

  mat: {
    label: 'Anteprime delle carte',
    preview: 'Anteprima della carta: {name}',
    previewSplit: 'Anteprima della carta split: {first} e {second}',
    previewEmpty: 'Anteprima di una carta vuota: questo mazzo non ha ancora matchup',
    previous: 'Carta precedente',
    next: 'Carta successiva',
    position: '{current} / {total}',
    positionLong: 'Carta {current} di {total}',
    shown: 'Carta {current} di {total}: {name}.',
    positionFace: 'Carta {current} di {total}, {side}',
    shownFace: 'Carta {current} di {total}, {side}: {name}.',
    sides: {
      front: 'fronte',
      back: 'retro',
      left: 'metà sinistra',
      right: 'metà destra',
    },
    downloadPng: 'Scarica PNG',
    overflow: 'Testo molto lungo: accorcia le note per stamparlo più grande.',
    overflowSplit:
      'Testo molto lungo per mezza carta: rendi la carta bifronte per stamparlo più grande.',
  },

  sheet: {
    title: 'Foglio di stampa',
    cards: 'nessuna carta | {n} carta | {n} carte',
    sheets: 'nessun foglio | {n} foglio | {n} fogli',
    thumb: 'Carta {index}: {name}',
    thumbFace: 'Carta {index}, {side}: {name}',
    thumbSplit: 'Carta split {index}: {first} e {second}',
    untitled: 'senza nome',
    paper: 'Formato del foglio',
    papers: {
      a4: 'A4 (210 × 297 mm)',
      a3: 'A3 (297 × 420 mm)',
      a5: 'A5 (148 × 210 mm)',
      letter: 'Letter USA (216 × 279 mm)',
      legal: 'Legal USA (216 × 356 mm)',
      tabloid: 'Tabloid (279 × 432 mm)',
      card: 'Una carta per pagina (63 × 88 mm)',
    },
    perSheet: 'Carte per foglio',
    guides: 'Guide di taglio',
    guideKinds: {
      marks: 'Segni di taglio',
      lines: 'Linee fino al bordo',
      outlines: 'Contorno delle carte',
      none: 'Nessuna',
    },
    index: 'Carta indice',
    indexKinds: {
      off: 'Nessuna',
      on: 'All’inizio del PDF',
    },
    indexHints: {
      off: 'Il PDF comincia dal primo matchup.',
      on: 'Una carta prima di tutte le altre, con l’elenco dei matchup e del loro numero.',
    },
    downloadPdf: 'Scarica PDF',
    preparing: 'Preparazione del PDF…',
    hint: 'Carte a grandezza reale: stampa al 100% (non “adatta alla pagina”) e ritaglia lungo le guide.',
    hintNoGuides: 'Carte a grandezza reale: stampa al 100% (non “adatta alla pagina”).',
    hintCard:
      'Ogni carta su una pagina a sé, a grandezza reale e senza margini: per una tipografia o una stampante per carte.',
    hintDuplexLong: 'Stampa fronte-retro, capovolgendo sul lato lungo.',
    hintDuplexShort: 'Stampa fronte-retro, capovolgendo sul lato corto.',
    options: 'Opzioni di stampa',
    what: 'Cosa stampare',
    how: 'Come stampare',
    done: 'Fatto',
    perSheetShort: '{n} per foglio',
    paperHint:
      'Il foglio della tua stampante. Una carta per pagina è per una tipografia o una stampante per carte.',
    perSheetHint: 'Se sono meno di quante ne stanno, restano unite al centro del foglio.',
    perSheetCard: 'Con Una carta per pagina, ogni pagina ne tiene una sola.',
    guidesCard: 'Con Una carta per pagina, la pagina è la carta: non ha margini per le guide.',
    paperFits: 'Fino a {n} carta per foglio. | Fino a {n} carte per foglio.',
    guideHints: {
      marks: 'Brevi linee fuori dalle carte, in linea con i bordi, come nelle tipografie.',
      lines: 'Linee da ogni bordo delle carte fino al bordo del foglio, per una taglierina.',
      outlines: 'Una linea sottile intorno a ogni carta, per tagliare con le forbici.',
      none: 'Niente: per una macchina da taglio, o se misuri da te.',
    },
    backs: 'Carte bifronte',
    backKinds: {
      beside: 'Retro accanto al fronte',
      fold: 'Fronte e retro uniti, da piegare',
      duplex: 'Retro sull’altro lato del foglio',
    },
    backHints: {
      beside: 'Ritagliale e mettile schiena contro schiena nella stessa bustina.',
      fold: 'Ritaglia ogni coppia intera e piegala all’indietro sulla linea tratteggiata: fronte e retro restano uniti. Hanno pagine tutte loro.',
      duplex:
        'Stampa fronte-retro: ogni retro finisce dietro il suo fronte, e le carte singole hanno il retro bianco.',
    },
    offset: 'Sposta i retri',
    offsetHint:
      'Se i retri non finiscono proprio dietro i fronti, stampa un foglio, misura di quanto sono fuori e spostali di tanto. I numeri negativi li spostano a sinistra o in alto.',
    offsetX: 'A destra (mm)',
    offsetY: 'In basso (mm)',
    preview: 'Anteprima della pagina {page} di {pages}',
    previewBack: 'Anteprima della pagina {page} di {pages}, il retro del foglio',
    previousPage: 'Pagina precedente',
    nextPage: 'Pagina successiva',
    page: '{page} / {pages}',
    pageLong: 'Pagina {page} di {pages}',
  },

  deck: {
    select: 'Mazzo',
    edit: 'Modifica mazzo',
    more: 'Altre azioni sul mazzo',
    done: 'Fatto',
    region: 'Mazzo',
    sample:
      'Esempio: un mazzo Boros Burn per Modern con sette matchup, tra cui una carta bifronte e una carta split. Quando crei o importi un mazzo tuo, prende il posto dell’esempio.',
    sampleSteps: {
      deck: 'Nuovo mazzo: dagli un nome e incolla la sua lista.',
      plan: 'Aggiungi un matchup per ogni avversario: le carte che entrano ed escono. Per piani diversi on the play e on the draw, aggiungi una seconda faccia.',
      print: 'Scarica il PDF, stampalo a grandezza reale e ritaglia le carte.',
    },
    saveError:
      'Non salvato: questo browser non permette al sito di memorizzare dati (in una finestra privata, per esempio). Esporta un backup dalle Impostazioni per non perdere i tuoi mazzi.',
    name: 'Nome del mazzo',
    border: 'Bordo',
    borders: {
      black: 'Nero',
      white: 'Bianco',
      silver: 'Argento',
    },
    list: 'Lista del mazzo',
    listSummary: '{main} main · {side} side',
    listEmpty: 'vuota',
    listPlaceholder: 'Mazzo\n4 Lightning Bolt\n...\n\nSideboard\n2 Rest in Peace',
    listHint:
      'Una carta per riga, come la esportano Arena e Magic Online (MTGO): “4 Lightning Bolt”. Prima del sideboard metti “Sideboard” o una riga vuota. Le carte compariranno poi in ogni matchup.',
    listInfo: {
      formats:
        'Incolla la lista come la esportano Arena o Magic Online (MTGO); anche siti come Moxfield e MTGGoldfish la esportano così. Codici di espansione e numeri di collezione, come “(MH2) 123”, vengono ignorati.',
      sideboard:
        'Il sideboard comincia dopo una riga “Sideboard” o una riga vuota; una riga che comincia con “SB:” ci va ovunque si trovi.',
      changes:
        'Cambia la lista quando vuoi: ogni matchup mostra le carte nuove e i piani tengono le loro, anche quelle che non sono più nella lista.',
    },
    untitled: 'Senza nome',
    defaultName: 'Nuovo mazzo',
    actions: {
      create: 'Nuovo mazzo',
      copyGuide: 'Copia la guida come testo',
      delete: 'Elimina mazzo',
    },
  },

  matchup: {
    heading: 'Matchup',
    add: 'Matchup',
    addLabel: 'Aggiungi un matchup',
    untitled: 'Senza nome',
    empty: 'Nessun matchup in questo mazzo.',
    addFirst: 'Aggiungi il primo',
    opponent: 'Avversario',
    opponentPlaceholder: 'es. Izzet Murktide',
    subtitle: 'Sottotitolo',
    subtitlePlaceholder: 'es. on the play',
    subtitleInfo:
      'Una riga sotto il titolo, per esempio on the play o on the draw, o quale versione del mazzo affronti. Se la lasci vuota, la carta stampa “{example}”. Con Sulla carta disattivato, la carta non ce l’ha e il piano prende il suo spazio.',
    colors: 'Colori dell’avversario',
    colorNames: {
      W: 'Bianco',
      U: 'Blu',
      B: 'Nero',
      R: 'Rosso',
      G: 'Verde',
    },
    ins: 'Entrano',
    outs: 'Escono',
    cardCount: '{n} carte | {n} carta | {n} carte',
    oneLess: 'Una copia di {card} in meno',
    oneMore: 'Una copia di {card} in più',
    count: {
      ins: '{n} su {owned} dentro',
      outs: '{n} su {owned} fuori',
      insTyped: '{n} dentro, non presente nella lista del mazzo',
      outsTyped: '{n} fuori, non presente nella lista del mazzo',
    },
    changed: '{card}: {count}. {balance}',
    cardExample: 'es. 2 Duress',
    addCard: {
      ins: 'Aggiungi una carta che entra',
      outs: 'Aggiungi una carta che esce',
    },
    addButton: 'Aggiungi',
    insEmpty:
      'Le carte del tuo sideboard compaiono qui quando incolli la lista in Modifica mazzo. Fino ad allora, scrivile in “Aggiungi una carta che entra”.',
    outsEmpty:
      'Le carte del tuo mazzo principale compaiono qui quando incolli la lista in Modifica mazzo.',
    balance: {
      empty: 'Ancora nessuna modifica.',
      balanced: 'In equilibrio: {ins} dentro, {outs} fuori.',
      tooManyIn: '{ins} dentro, {outs} fuori: togline ancora {diff}.',
      tooManyOut: '{outs} fuori, {ins} dentro: mettine dentro ancora {diff}.',
    },
    notes: 'Note',
    notesPlaceholder: 'es. on the play, on the draw, carte da tenere d’occhio',
    onCard: 'Sulla carta',
    subtitleOffCard: 'Non stampato: resta qui e nella guida in testo.',
    notesOffCard: 'Non stampate: restano qui e nella guida in testo.',
    notesOffSplit: 'Non stampate su una carta split: restano qui e nella guida in testo.',
    notesInfo:
      'Stampate sotto il piano, in corsivo: quello che vuoi ricordare durante la partita. Con Sulla carta disattivato restano qui e nella guida in testo (Copia la guida come testo, tra le azioni del mazzo), e il piano prende il loro spazio, così il suo testo può essere più grande.',
    notesInfoSplit:
      'Su una carta split non c’è posto per le note: restano qui e nella guida in testo (Copia la guida come testo, tra le azioni del mazzo). Per stamparle, rendi la carta bifronte.',
    image: 'Immagine della carta (facoltativa)',
    addImage: 'Aggiungi immagine',
    changeImage: 'Cambia immagine',
    removeImage: 'Rimuovi immagine',
    imageAdded: 'Immagine aggiunta alla carta.',
    imageChanged: 'Immagine della carta cambiata.',
    imageRemoved: 'Immagine rimossa dalla carta.',
    moveUp: 'Sposta prima',
    moveDown: 'Sposta dopo',
    moved: 'Spostato alla posizione {position} di {total}.',
    duplicate: 'Duplica',
    delete: 'Elimina matchup',
    copyName: '{name} (copia)',
    copyFallback: 'Matchup',
    pair: {
      add: 'Aggiungi una seconda faccia',
      title: 'Aggiungi una seconda faccia',
      intro:
        'Questo matchup e quello che scegli vengono stampati su una sola carta, uno per faccia.',
      layout: 'Tipo di carta',
      layouts: {
        dfc: 'Carta bifronte',
        split: 'Carta split',
      },
      layoutHints: {
        dfc: 'Una faccia sul fronte, l’altra sul retro.',
        split:
          'Le due facce sul fronte, affiancate e più piccole: solo titolo, sottotitolo e le carte che entrano ed escono.',
      },
      layoutInfo: {
        dfc: 'Ogni faccia è una carta intera, note e immagine comprese. In Opzioni di stampa scegli dove va il retro: accanto al fronte, unito al fronte da piegare, o sull’altro lato del foglio. Fronte e retro vanno poi in una sola bustina.',
        split:
          'Come le carte split di Magic: ogni metà è una carta rimpicciolita e ruotata di un quarto di giro. Una sola carta da stampare e ritagliare, niente da mettere schiena contro schiena; le note restano nell’app e nella guida in testo.',
      },
      source: 'Seconda faccia',
      copy: 'Una copia di questo matchup',
      copyHint: 'Poi cambi solo quello che è diverso, per esempio on the play e on the draw.',
      empty: 'Un matchup vuoto',
      existing: 'Un altro matchup del mazzo',
      existingSelect: 'Matchup',
      confirm: 'Aggiungi',
      added: 'Seconda faccia aggiunta e selezionata.',
      front: 'Fronte di una carta bifronte',
      back: 'Retro di una carta bifronte',
      left: 'Metà sinistra di una carta split',
      right: 'Metà destra di una carta split',
      single: 'Carta singola',
      splitHint: 'Ogni metà stampa solo titolo, sottotitolo e le carte che entrano ed escono.',
      group: 'Carta bifronte {number}',
      groupSplit: 'Carta split {number}',
      swap: 'Scambia fronte e retro',
      swapSplit: 'Scambia le metà',
      swapped: 'Fronte e retro scambiati: ora questo matchup è {side}.',
      swappedSplit: 'Metà scambiate: ora questo matchup è {side}.',
      sides: {
        front: 'sul fronte',
        back: 'sul retro',
        left: 'a sinistra',
        right: 'a destra',
      },
      toSplit: 'Rendila una carta split',
      toDfc: 'Rendila bifronte',
      madeSplit: 'Ora è una carta split: le due facce sono sul fronte.',
      madeDfc: 'Ora è una carta bifronte: una faccia per lato.',
      separate: 'Separa in due carte',
      separated: 'Ora sono due carte singole.',
    },
  },

  card: {
    opponent: 'Avversario',
    subtitle: 'Sideboard · {deck}',
    myDeck: 'il mio mazzo',
    ins: 'IN',
    outs: 'OUT',
    none: 'nessuna',
    updated: 'agg. {date}',
    emptyTitle: 'Nessun matchup',
    emptyNotes: 'Aggiungi un matchup nell’editor per creare la prima carta.',
    index: 'Indice',
  },

  guide: {
    heading: '{deck} — guida al sideboard',
    versus: 'vs {opponent}',
    ins: 'IN',
    outs: 'OUT',
    notes: 'Note',
  },

  toast: {
    undo: 'Annulla',
    matchupDeleted: 'Matchup eliminato.',
    deckDeleted: 'Mazzo “{name}” eliminato.',
    guideCopied: 'Guida copiata negli appunti.',
    copyFailed: 'Impossibile copiare la guida: il browser non l’ha permesso.',
    imported: 'Mazzo importato. | {n} mazzi importati.',
    invalidBackup: 'File non valido: scegli un backup esportato da questa app.',
    imageFailed: 'Impossibile leggere questa immagine: prova con un altro file.',
    pdfFailed: 'Impossibile creare il PDF.',
    pngFailed: 'Impossibile creare il PNG.',
    offlineReady: 'Ora funziona anche offline.',
  },

  update: {
    available: 'È disponibile una nuova versione.',
    announce:
      'È disponibile una nuova versione. I pulsanti Aggiorna e Più tardi sono in fondo alla pagina.',
    reload: 'Aggiorna',
    later: 'Più tardi',
  },

  about: {
    title: 'Info e privacy',
    intro:
      'Un progetto personale e gratuito di {owner}: il tuo piano di sideboard per ogni matchup, su una carta che viaggia insieme al tuo mazzo.',
    contact: 'Domande, idee o bug? Scrivi a {email}.',
    unofficial: {
      heading: 'Fan Content non ufficiale',
      notice:
        'Sideboarding Cards Generator is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.',
      trademarks:
        'Magic: The Gathering e i nomi delle sue carte sono proprietà di Wizards of the Coast LLC, usati qui come consente la sua {policy}.',
      policy: 'Fan Content Policy',
    },
    privacy: {
      heading: 'Privacy',
      updated: 'Ultimo aggiornamento: {date}.',
      device: {
        heading: 'I tuoi mazzi restano sul tuo dispositivo',
        body: 'I tuoi mazzi, le loro immagini e le tue scelte di tema, lingua e stampa sono salvati solo in questo browser, su questo dispositivo (in IndexedDB e localStorage), e così i file dell’app, perché funzioni offline. Niente di tutto questo viene inviato a me o a chiunque altro: non ci sono account, cookie, statistiche, pubblicità o tracker. I backup e le carte che scarichi sono file sul tuo dispositivo, tuoi da tenere o da condividere.',
      },
      banner: {
        heading: 'Perché non c’è un banner dei cookie',
        body: 'Quello che l’app tiene nel tuo browser serve solo alle funzioni che usi: conservare i tuoi mazzi, ricordare le tue scelte, funzionare offline. Una memorizzazione strettamente necessaria come questa non richiede consenso secondo le norme europee e italiane, quindi non c’è niente da accettare.',
      },
      delete: {
        heading: 'Cancellare i tuoi dati',
        body: 'Elimina i mazzi dall’app, oppure cancella i dati di questo sito nelle impostazioni del browser per togliere tutto, copia offline compresa. Se vuoi tenere i tuoi mazzi, prima esporta un backup.',
      },
      hosting: {
        heading: 'Hosting',
        body: 'Il sito è ospitato su GitHub Pages, un servizio di GitHub, Inc. Come ogni server web, riceve il tuo indirizzo IP quando apri il sito, e GitHub lo registra per motivi di sicurezza. Io non ho accesso a questi registri. GitHub spiega come li tratta nella sua {policy}.',
        policy: 'informativa sulla privacy',
      },
      email: {
        heading: 'Se mi scrivi',
        body: 'Uso il tuo indirizzo e il tuo messaggio solo per risponderti, e li cancello quando non servono più.',
      },
      rights: {
        heading: 'Contatti e diritti',
        body: 'Questo sito è gestito da {owner}, all’indirizzo {email}. In base al Regolamento generale sulla protezione dei dati (GDPR) puoi chiedermi quali tuoi dati personali conservo (in pratica, solo le email che mi hai mandato) e farli correggere o cancellare. Per i registri di GitHub, rivolgiti a GitHub come spiega la sua informativa sulla privacy. Puoi anche presentare reclamo al {authority} o all’autorità per la protezione dei dati del tuo Paese.',
        authority: 'Garante per la protezione dei dati personali',
      },
    },
    keyboard: {
      heading: 'Scorciatoie da tastiera',
      skip: {
        keys: 'Tab',
        action:
          'Premuto per primo, in cima alla pagina: mostra un link che porta dritto all’editor dei matchup.',
      },
      undo: {
        keys: 'Ctrl+Z (⌘Z su Mac)',
        action: 'Annulla l’ultima modifica, in qualsiasi mazzo.',
      },
      step: {
        keys: '← e →',
        action:
          'Mostra la carta precedente o la successiva, quando non stai scrivendo in un campo.',
      },
      escape: {
        keys: 'Esc',
        action: 'Chiude una finestra, un menu o un messaggio in fondo allo schermo.',
      },
    },
    credits: {
      heading: 'Crediti e licenza',
      fonts: 'Font: Cinzel, Crimson Pro e Figtree, con licenza SIL Open Font License.',
      icons: 'Icone: Material Symbols di Google, con licenza {license}.',
      apache: 'Apache License 2.0',
      libraries: 'Realizzato con Vue, Pinia, vue-i18n, idb-keyval e Workbox.',
      licenses: 'Il testo completo delle loro licenze è in {file}.',
      code: 'Il codice sorgente è libero, con licenza MIT, su {github}.',
      github: 'GitHub',
    },
  },

  sample: {
    prowess: {
      subtitle: 'Uccidi le creature',
      notes:
        'Searing Blood su Swiftspear o Slickshot lo uccide e fa 3 in faccia. Kor Firewalker annulla il loro burn.',
    },
    energyPlay: {
      subtitle: 'On the play',
      notes:
        'Il mazzo più veloce sei tu: burn in faccia. Roiling Vortex impedisce a Guide of Souls e Phlage di far loro guadagnare punti vita.',
    },
    energyDraw: {
      subtitle: 'On the draw',
      notes:
        'I più veloci sono loro: uccidi prima Guide of Souls e Ocelot Pride, poi vai in faccia. Path sulle minacce grosse.',
    },
    eldrazi: {
      subtitle: 'Ferma la combo',
      notes:
        'Bolta Basking Broodscale appena entra e usa Smash su Blade of the Bloodchief: alla combo servono entrambi.',
    },
    affinity: {
      subtitle: 'Prima gli artefatti',
      notes:
        'Smash prima su Cranial Plating: ogni Smash infligge anche 3 danni a loro. Tieni i Bolt per Pinnacle Emissary.',
    },
    livingEnd: {
      subtitle: 'Graveyard hate',
      notes:
        'Rest in Peace entro il turno 2 vale quasi la partita. Conta i danni prima di ogni cascata.',
    },
    amulet: {
      subtitle: 'È una corsa',
      notes: 'Burn solo in faccia. Tieni Skewer per chiudere dopo il combattimento.',
    },
  },
}

export default it
