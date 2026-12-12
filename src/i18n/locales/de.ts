import type { MessageSchema } from '../schema'

/**
 * German messages, translated from `en.ts`, which documents each key, for German-speaking Magic
 * players: see "Translations" in CONTRIBUTING.md and the glossary in `src/i18n/README.md`.
 */
const de: MessageSchema = {
  app: {
    title: 'Sideboarding Cards Generator',
    shortTitle: 'Sideboarding',
    skip: 'Zum Matchup-Editor springen',
    undo: 'Rückgängig',
    undone: 'Letzte Änderung rückgängig gemacht.',
    about: 'Info & Datenschutz',
    settings: 'Einstellungen',
    close: 'Schließen',
    info: 'Was die Optionen von „{field}“ bewirken',
    moreInfo: 'Mehr zu „{field}“',
    chosen: 'gewählt',
  },

  settings: {
    title: 'Einstellungen',
    language: 'Sprache',
    app: 'App',
    installHint: 'Öffne sie vom Startbildschirm oder Desktop aus, auch offline.',
    install: 'App installieren',
    data: 'Deine Decks',
    dataHint:
      'Automatisch gespeichert, nur in diesem Browser. Ein Backup packt alle Decks und ihre Bilder in eine Datei: Bewahre eine Kopie auf oder nimm sie damit auf ein anderes Gerät oder in einen anderen Browser mit.',
    export: 'Backup exportieren',
    import: 'Backup importieren',
  },

  theme: {
    label: 'Design',
    auto: 'Automatisch',
    light: 'Hell',
    dark: 'Dunkel',
    hint: 'Automatisch folgt der hellen oder dunklen Einstellung deines Systems oder Browsers.',
  },

  mat: {
    label: 'Kartenvorschau',
    preview: 'Vorschau der Karte: {name}',
    previewSplit: 'Vorschau der geteilten Karte: {first} und {second}',
    previewEmpty: 'Vorschau einer leeren Karte: Dieses Deck hat noch keine Matchups',
    previous: 'Vorherige Karte',
    next: 'Nächste Karte',
    position: '{current} / {total}',
    positionLong: 'Karte {current} von {total}',
    shown: 'Karte {current} von {total}: {name}.',
    positionFace: 'Karte {current} von {total}, {side}',
    shownFace: 'Karte {current} von {total}, {side}: {name}.',
    sides: {
      front: 'Vorderseite',
      back: 'Rückseite',
      left: 'linke Hälfte',
      right: 'rechte Hälfte',
    },
    downloadPng: 'PNG herunterladen',
    overflow: 'Sehr langer Text: Kürze die Notizen, damit er größer gedruckt wird.',
    overflowSplit:
      'Sehr langer Text für eine halbe Karte: Mach die Karte doppelseitig, damit er größer gedruckt wird.',
  },

  sheet: {
    title: 'Druckbogen',
    cards: 'keine Karten | {n} Karte | {n} Karten',
    sheets: 'keine Bögen | {n} Bogen | {n} Bögen',
    thumb: 'Karte {index}: {name}',
    thumbFace: 'Karte {index}, {side}: {name}',
    thumbSplit: 'Geteilte Karte {index}: {first} und {second}',
    untitled: 'ohne Namen',
    paper: 'Papierformat',
    papers: {
      a4: 'A4 (210 × 297 mm)',
      a3: 'A3 (297 × 420 mm)',
      a5: 'A5 (148 × 210 mm)',
      letter: 'US Letter (216 × 279 mm)',
      legal: 'US Legal (216 × 356 mm)',
      tabloid: 'Tabloid (279 × 432 mm)',
      card: 'Eine Karte pro Seite (63 × 88 mm)',
    },
    perSheet: 'Karten pro Bogen',
    guides: 'Schnitthilfen',
    guideKinds: {
      marks: 'Schnittmarken',
      lines: 'Linien bis zum Rand',
      outlines: 'Kartenumrisse',
      none: 'Keine',
    },
    index: 'Übersichtskarte',
    indexKinds: {
      off: 'Keine',
      on: 'Am Anfang des PDFs',
    },
    indexHints: {
      off: 'Das PDF beginnt mit dem ersten Matchup.',
      on: 'Eine Karte vor allen anderen, die alle Matchups mit ihrer Nummer auflistet.',
    },
    downloadPdf: 'PDF herunterladen',
    preparing: 'PDF wird erstellt …',
    hint: 'Karten in Originalgröße: mit 100\u00a0% drucken (nicht „An Seite anpassen“) und an den Schnitthilfen ausschneiden.',
    hintNoGuides: 'Karten in Originalgröße: mit 100\u00a0% drucken (nicht „An Seite anpassen“).',
    hintCard:
      'Jede Karte auf einer eigenen Seite, in Originalgröße und ohne Ränder: für eine Druckerei oder einen Kartendrucker.',
    hintDuplexLong: 'Beidseitig drucken, an der langen Kante gewendet.',
    hintDuplexShort: 'Beidseitig drucken, an der kurzen Kante gewendet.',
    options: 'Druckoptionen',
    what: 'Was gedruckt wird',
    how: 'Wie gedruckt wird',
    done: 'Fertig',
    perSheetShort: '{n} pro Bogen',
    paperHint:
      'Das Papier in deinem Drucker. Eine Karte pro Seite ist für eine Druckerei oder einen Kartendrucker.',
    perSheetHint: 'Weniger, als auf das Papier passen, liegen beisammen in der Mitte des Bogens.',
    perSheetCard: 'Bei „Eine Karte pro Seite“ steht auf jeder Seite genau eine Karte.',
    guidesCard:
      'Bei „Eine Karte pro Seite“ ist die Seite die Karte: Sie hat keine Ränder für Schnitthilfen.',
    paperFits: 'Bis zu {n} Karte pro Bogen. | Bis zu {n} Karten pro Bogen.',
    guideHints: {
      marks: 'Kurze Linien außerhalb der Karten, in Flucht mit ihren Kanten, wie in Druckereien.',
      lines: 'Linien von jeder Kartenkante bis zum Papierrand, für eine Schneidemaschine.',
      outlines: 'Eine dünne Linie um jede Karte, zum Ausschneiden mit der Schere.',
      none: 'Nichts: für einen Schneideplotter oder wenn du selbst abmisst.',
    },
    backs: 'Doppelseitige Karten',
    backKinds: {
      beside: 'Rückseite neben der Vorderseite',
      fold: 'Vorder- und Rückseite zusammen, zum Falten',
      duplex: 'Rückseite auf der anderen Seite des Bogens',
    },
    backHints: {
      beside: 'Schneide sie aus und steck sie Rücken an Rücken in eine Hülle.',
      fold: 'Schneide jedes Paar am Stück aus und falte es an der gestrichelten Linie nach hinten: Vorder- und Rückseite bleiben zusammen. Sie bekommen eigene Seiten.',
      duplex:
        'Beidseitig drucken: Jede Rückseite landet hinter ihrer Vorderseite, einzelne Karten haben eine leere Rückseite.',
    },
    offset: 'Rückseiten verschieben',
    offsetHint:
      'Wenn die Rückseiten nicht genau hinter den Vorderseiten landen, druck einen Bogen, miss, wie weit sie daneben liegen, und verschieb sie um so viel. Negative Zahlen verschieben sie nach links oder oben.',
    offsetX: 'Nach rechts (mm)',
    offsetY: 'Nach unten (mm)',
    preview: 'Vorschau von Seite {page} von {pages}',
    previewBack: 'Vorschau von Seite {page} von {pages}, die Rückseite des Bogens',
    previousPage: 'Vorherige Seite',
    nextPage: 'Nächste Seite',
    page: '{page} / {pages}',
    pageLong: 'Seite {page} von {pages}',
  },

  deck: {
    select: 'Deck',
    edit: 'Deck bearbeiten',
    more: 'Weitere Deck-Aktionen',
    done: 'Fertig',
    region: 'Deck',
    sample:
      'Beispiel: ein Boros-Burn-Deck für Modern mit sieben Matchups, darunter eine doppelseitige und eine geteilte Karte. Sobald du ein eigenes Deck erstellst oder importierst, ersetzt es das Beispiel.',
    sampleSteps: {
      deck: 'Neues Deck: Gib ihm einen Namen und füge seine Liste ein.',
      plan: 'Lege für jeden Gegner ein Matchup an: die Karten, die rein- und rausgehen. Für verschiedene Pläne auf dem Play und auf dem Draw füge eine zweite Kartenseite hinzu.',
      print: 'Lade das PDF herunter, drucke es in Originalgröße und schneide die Karten aus.',
    },
    saveError:
      'Nicht gespeichert: Dieser Browser lässt die Seite keine Daten speichern (zum Beispiel in einem privaten Fenster). Exportiere in den Einstellungen ein Backup, damit deine Decks nicht verloren gehen.',
    name: 'Deckname',
    border: 'Rand',
    borders: {
      black: 'Schwarz',
      white: 'Weiß',
      silver: 'Silber',
    },
    list: 'Deckliste',
    listSummary: '{main} Main · {side} Side',
    listEmpty: 'leer',
    listPlaceholder: 'Deck\n4 Lightning Bolt\n...\n\nSideboard\n2 Rest in Peace',
    listHint:
      'Eine Karte pro Zeile, so wie Arena und Magic Online (MTGO) sie exportieren: „4 Lightning Bolt“. Vor das Sideboard kommt „Sideboard“ oder eine leere Zeile. Die Karten erscheinen dann in jedem Matchup.',
    listInfo: {
      formats:
        'Füge die Liste so ein, wie Arena oder Magic Online (MTGO) sie exportieren; auch Seiten wie Moxfield und MTGGoldfish exportieren sie so. Set-Codes und Sammlernummern wie „(MH2) 123“ werden ignoriert.',
      sideboard:
        'Das Sideboard beginnt nach einer Zeile „Sideboard“ oder einer leeren Zeile; eine Zeile, die mit „SB:“ beginnt, kommt ins Sideboard, egal wo sie steht.',
      changes:
        'Ändere die Liste, wann du willst: Jedes Matchup zeigt die neuen Karten, und die Pläne behalten ihre, auch Karten, die nicht mehr in der Liste stehen.',
    },
    untitled: 'Ohne Namen',
    defaultName: 'Neues Deck',
    actions: {
      create: 'Neues Deck',
      copyGuide: 'Guide als Text kopieren',
      delete: 'Deck löschen',
    },
  },

  matchup: {
    heading: 'Matchups',
    add: 'Matchup',
    addLabel: 'Matchup hinzufügen',
    untitled: 'Ohne Namen',
    empty: 'Keine Matchups in diesem Deck.',
    addFirst: 'Das erste hinzufügen',
    opponent: 'Gegner',
    opponentPlaceholder: 'z.\u00a0B. Izzet Murktide',
    subtitle: 'Untertitel',
    subtitlePlaceholder: 'z.\u00a0B. auf dem Play',
    subtitleInfo:
      'Eine Zeile unter dem Titel, z.\u00a0B. auf dem Play oder auf dem Draw, oder welche Version des Decks du vor dir hast. Bleibt sie leer, steht auf der Karte „{example}“. Ist „Auf der Karte“ aus, hat die Karte keinen Untertitel und der Plan bekommt seinen Platz.',
    colors: 'Farben des Gegners',
    colorNames: {
      W: 'Weiß',
      U: 'Blau',
      B: 'Schwarz',
      R: 'Rot',
      G: 'Grün',
    },
    ins: 'Rein',
    outs: 'Raus',
    cardCount: '{n} Karten | {n} Karte | {n} Karten',
    oneLess: '{card}: eins weniger',
    oneMore: '{card}: eins mehr',
    count: {
      ins: '{n} von {owned} rein',
      outs: '{n} von {owned} raus',
      insTyped: '{n} rein, nicht in der Deckliste',
      outsTyped: '{n} raus, nicht in der Deckliste',
    },
    changed: '{card}: {count}. {balance}',
    cardExample: 'z.\u00a0B. 2 Duress',
    addCard: {
      ins: 'Karte hinzufügen, die reinkommt',
      outs: 'Karte hinzufügen, die rausgeht',
    },
    addButton: 'Hinzufügen',
    insEmpty:
      'Deine Sideboard-Karten erscheinen hier, sobald du deine Liste unter „Deck bearbeiten“ einfügst. Bis dahin gib sie unter „Karte hinzufügen, die reinkommt“ ein.',
    outsEmpty:
      'Deine Maindeck-Karten erscheinen hier, sobald du deine Liste unter „Deck bearbeiten“ einfügst.',
    balance: {
      empty: 'Noch keine Änderungen.',
      balanced: 'Ausgeglichen: {ins} rein, {outs} raus.',
      tooManyIn: '{ins} rein, {outs} raus: Nimm noch {diff} raus.',
      tooManyOut: '{outs} raus, {ins} rein: Nimm noch {diff} rein.',
    },
    notes: 'Notizen',
    notesPlaceholder: 'z.\u00a0B. auf dem Play, auf dem Draw, worauf du achten musst',
    onCard: 'Auf der Karte',
    subtitleOffCard: 'Nicht gedruckt: Er bleibt hier und im Text-Guide.',
    notesOffCard: 'Nicht gedruckt: Sie bleiben hier und im Text-Guide.',
    notesOffSplit: 'Auf einer geteilten Karte nicht gedruckt: Sie bleiben hier und im Text-Guide.',
    notesInfo:
      'Kursiv unter dem Plan gedruckt: das, woran du im Spiel denken willst. Ist „Auf der Karte“ aus, bleiben sie hier und im Text-Guide (Guide als Text kopieren, bei den Deck-Aktionen), und der Plan bekommt ihren Platz, sodass seine Schrift größer sein kann.',
    notesInfoSplit:
      'Auf einer geteilten Karte ist kein Platz für Notizen: Sie bleiben hier und im Text-Guide (Guide als Text kopieren, bei den Deck-Aktionen). Um sie zu drucken, mach die Karte doppelseitig.',
    image: 'Kartenbild (optional)',
    addImage: 'Bild hinzufügen',
    changeImage: 'Bild ändern',
    removeImage: 'Bild entfernen',
    imageAdded: 'Bild zur Karte hinzugefügt.',
    imageChanged: 'Bild der Karte geändert.',
    imageRemoved: 'Bild von der Karte entfernt.',
    moveUp: 'Nach vorne',
    moveDown: 'Nach hinten',
    moved: 'Auf Position {position} von {total} verschoben.',
    duplicate: 'Duplizieren',
    delete: 'Matchup löschen',
    copyName: '{name} (Kopie)',
    copyFallback: 'Matchup',
    pair: {
      add: 'Zweite Kartenseite hinzufügen',
      title: 'Zweite Kartenseite hinzufügen',
      intro:
        'Dieses Matchup und das, das du auswählst, kommen auf eine Karte, jedes auf eine Kartenseite.',
      layout: 'Art der Karte',
      layouts: {
        dfc: 'Doppelseitige Karte',
        split: 'Geteilte Karte',
      },
      layoutHints: {
        dfc: 'Eine Kartenseite vorne, die andere hinten.',
        split:
          'Beide Kartenseiten vorne, nebeneinander und kleiner: nur Titel, Untertitel und die Karten, die rein- und rausgehen.',
      },
      layoutInfo: {
        dfc: 'Jede Kartenseite ist eine ganze Karte, mit Notizen und Bild. In den Druckoptionen wählst du, wo die Rückseite hinkommt: neben die Vorderseite, mit ihr verbunden zum Falten oder auf die andere Seite des Bogens. Vorder- und Rückseite kommen dann in eine Hülle.',
        split:
          'Wie die geteilten Karten in Magic: Jede Hälfte ist eine verkleinerte Karte, um eine Vierteldrehung gedreht. Nur eine Karte zum Drucken und Ausschneiden, nichts zum Zusammenlegen; die Notizen bleiben in der App und im Text-Guide.',
      },
      source: 'Zweite Kartenseite',
      copy: 'Eine Kopie dieses Matchups',
      copyHint: 'Dann änderst du nur, was anders ist, z.\u00a0B. auf dem Play und auf dem Draw.',
      empty: 'Ein leeres Matchup',
      existing: 'Ein anderes Matchup des Decks',
      existingSelect: 'Matchup',
      confirm: 'Hinzufügen',
      added: 'Zweite Kartenseite hinzugefügt und ausgewählt.',
      front: 'Vorderseite einer doppelseitigen Karte',
      back: 'Rückseite einer doppelseitigen Karte',
      left: 'Linke Hälfte einer geteilten Karte',
      right: 'Rechte Hälfte einer geteilten Karte',
      single: 'Einzelne Karte',
      splitHint: 'Jede Hälfte zeigt nur Titel, Untertitel und die Karten, die rein- und rausgehen.',
      group: 'Doppelseitige Karte {number}',
      groupSplit: 'Geteilte Karte {number}',
      swap: 'Vorder- und Rückseite tauschen',
      swapSplit: 'Hälften tauschen',
      swapped: 'Vorder- und Rückseite getauscht: Dieses Matchup ist jetzt {side}.',
      swappedSplit: 'Hälften getauscht: Dieses Matchup ist jetzt {side}.',
      sides: {
        front: 'auf der Vorderseite',
        back: 'auf der Rückseite',
        left: 'links',
        right: 'rechts',
      },
      toSplit: 'Zur geteilten Karte machen',
      toDfc: 'Doppelseitig machen',
      madeSplit: 'Jetzt eine geteilte Karte: Beide Kartenseiten sind vorne.',
      madeDfc: 'Jetzt eine doppelseitige Karte: auf jeder Seite eine Kartenseite.',
      separate: 'In zwei Karten trennen',
      separated: 'Jetzt sind es zwei einzelne Karten.',
    },
  },

  card: {
    opponent: 'Gegner',
    subtitle: 'Sideboard · {deck}',
    myDeck: 'mein Deck',
    ins: 'REIN',
    outs: 'RAUS',
    none: 'keine',
    updated: 'akt. {date}',
    emptyTitle: 'Kein Matchup',
    emptyNotes: 'Füge im Editor ein Matchup hinzu, um die erste Karte zu erstellen.',
    index: 'Übersicht',
  },

  guide: {
    heading: '{deck} — Sideboard-Guide',
    versus: 'vs {opponent}',
    ins: 'REIN',
    outs: 'RAUS',
    notes: 'Notizen',
  },

  toast: {
    undo: 'Rückgängig',
    matchupDeleted: 'Matchup gelöscht.',
    deckDeleted: 'Deck „{name}“ gelöscht.',
    guideCopied: 'Guide in die Zwischenablage kopiert.',
    copyFailed: 'Guide konnte nicht kopiert werden: Der Browser hat es nicht erlaubt.',
    imported: 'Deck importiert. | {n} Decks importiert.',
    invalidBackup: 'Ungültige Datei: Wähle ein Backup, das mit dieser App exportiert wurde.',
    imageFailed: 'Dieses Bild kann nicht gelesen werden: Versuch es mit einer anderen Datei.',
    pdfFailed: 'PDF konnte nicht erstellt werden.',
    pngFailed: 'PNG konnte nicht erstellt werden.',
    offlineReady: 'Funktioniert jetzt auch offline.',
  },

  update: {
    available: 'Eine neue Version ist verfügbar.',
    announce:
      'Eine neue Version ist verfügbar. Die Schaltflächen „Aktualisieren“ und „Später“ sind am Ende der Seite.',
    reload: 'Aktualisieren',
    later: 'Später',
  },

  about: {
    title: 'Info & Datenschutz',
    intro:
      'Ein kostenloses, privates Projekt von {owner}: dein Sideboard-Plan für jedes Matchup, auf einer Karte, die mit deinem Deck reist.',
    contact: 'Fragen, Ideen oder Bugs? Schreib an {email}.',
    unofficial: {
      heading: 'Inoffizieller Fan-Content',
      notice:
        'Sideboarding Cards Generator is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.',
      trademarks:
        'Magic: The Gathering und die Namen seiner Karten sind Eigentum von Wizards of the Coast LLC und werden hier verwendet, wie es deren {policy} erlaubt.',
      policy: 'Fan Content Policy',
    },
    privacy: {
      heading: 'Datenschutz',
      updated: 'Zuletzt aktualisiert am {date}.',
      device: {
        heading: 'Deine Decks bleiben auf deinem Gerät',
        body: 'Deine Decks, ihre Bilder und deine Wahl von Design, Sprache und Druckoptionen werden nur in diesem Browser auf diesem Gerät gespeichert (in IndexedDB und localStorage), ebenso die Dateien der App, damit sie offline funktioniert. Nichts davon wird an mich oder an andere gesendet: Es gibt keine Konten, Cookies, Statistiken, Werbung oder Tracker. Backups und die Karten, die du herunterlädst, sind Dateien auf deinem Gerät, die du behalten oder teilen kannst.',
      },
      banner: {
        heading: 'Warum es kein Cookie-Banner gibt',
        body: 'Was die App in deinem Browser speichert, dient nur Funktionen, die du nutzt: deine Decks aufbewahren, deine Einstellungen merken, offline funktionieren. Für eine unbedingt erforderliche Speicherung wie diese ist nach EU-Recht und italienischem Recht keine Einwilligung nötig, deshalb gibt es nichts zu akzeptieren.',
      },
      delete: {
        heading: 'Deine Daten löschen',
        body: 'Lösche Decks in der App oder lösche die Daten dieser Seite in den Einstellungen deines Browsers, um alles zu entfernen, auch die Offline-Kopie. Exportiere vorher ein Backup, wenn du deine Decks behalten willst.',
      },
      hosting: {
        heading: 'Hosting',
        body: 'Die Seite wird auf GitHub Pages gehostet, einem Dienst von GitHub, Inc. Wie jeder Webserver erhält er deine IP-Adresse, wenn du die Seite öffnest, und GitHub protokolliert sie aus Sicherheitsgründen. Ich habe keinen Zugriff auf diese Protokolle. Wie GitHub mit ihnen umgeht, steht in seiner {policy}.',
        policy: 'Datenschutzerklärung',
      },
      email: {
        heading: 'Wenn du mir schreibst',
        body: 'Ich verwende deine Adresse und deine Nachricht nur, um dir zu antworten, und lösche sie, sobald sie nicht mehr gebraucht werden.',
      },
      rights: {
        heading: 'Kontakt und deine Rechte',
        body: 'Diese Seite wird von {owner} betrieben, erreichbar unter {email}. Nach der Datenschutz-Grundverordnung (DSGVO) kannst du mich fragen, welche personenbezogenen Daten ich über dich habe (in der Praxis nur E-Mails, die du mir geschickt hast), und sie berichtigen oder löschen lassen. Wegen der Protokolle von GitHub wende dich an GitHub, wie in dessen Datenschutzerklärung beschrieben. Du kannst dich auch beim {authority}, der italienischen Datenschutzbehörde, oder bei der Datenschutzbehörde deines Landes beschweren.',
        authority: 'Garante per la protezione dei dati personali',
      },
    },
    keyboard: {
      heading: 'Tastenkürzel',
      skip: {
        keys: 'Tab',
        action:
          'Als Erstes oben auf der Seite gedrückt: zeigt einen Link, der direkt zum Matchup-Editor springt.',
      },
      undo: {
        keys: 'Strg+Z (⌘Z auf dem Mac)',
        action: 'Macht die letzte Änderung rückgängig, in jedem Deck.',
      },
      step: {
        keys: '← und →',
        action:
          'Zeigt die vorherige oder die nächste Karte, wenn du gerade nicht in ein Feld schreibst.',
      },
      escape: {
        keys: 'Esc',
        action: 'Schließt einen Dialog, ein Menü oder eine Meldung unten am Bildschirm.',
      },
    },
    credits: {
      heading: 'Credits und Lizenz',
      fonts: 'Schriften: Cinzel, Crimson Pro und Figtree, unter der SIL Open Font License.',
      icons: 'Icons: Material Symbols von Google, unter der {license}.',
      apache: 'Apache License 2.0',
      libraries: 'Gebaut mit Vue, Pinia, vue-i18n, idb-keyval und Workbox.',
      licenses: 'Ihre Lizenzen stehen vollständig in {file}.',
      code: 'Der Quellcode ist frei unter der MIT-Lizenz, auf {github}.',
      github: 'GitHub',
    },
  },

  sample: {
    prowess: {
      subtitle: 'Kreaturen töten',
      notes:
        'Searing Blood auf Swiftspear oder Slickshot tötet sie und macht 3 ins Face. Kor Firewalker macht ihren Burn nutzlos.',
    },
    energyPlay: {
      subtitle: 'Auf dem Play',
      notes:
        'Du bist das schnellere Deck: Burn ins Face. Roiling Vortex verhindert, dass Guide of Souls und Phlage ihnen Leben bringen.',
    },
    energyDraw: {
      subtitle: 'Auf dem Draw',
      notes:
        'Sie sind schneller: Töte zuerst Guide of Souls und Ocelot Pride, dann geh ins Face. Path auf die großen Bedrohungen.',
    },
    eldrazi: {
      subtitle: 'Combo stoppen',
      notes:
        'Bolt Basking Broodscale sofort und zerstör Blade of the Bloodchief mit Smash: Die Combo braucht beide.',
    },
    affinity: {
      subtitle: 'Erst die Artefakte',
      notes:
        'Smash zuerst auf Cranial Plating: Jeder Smash macht ihnen auch 3 Schaden. Heb dir die Bolts für Pinnacle Emissary auf.',
    },
    livingEnd: {
      subtitle: 'Graveyard-Hate',
      notes:
        'Rest in Peace bis Zug 2 ist schon fast das Spiel. Zähl den Schaden vor jeder Kaskade.',
    },
    amulet: {
      subtitle: 'Auf Race spielen',
      notes: 'Burn nur ins Face. Heb dir Skewer auf, um nach dem Kampf den Sack zuzumachen.',
    },
  },
}

export default de
