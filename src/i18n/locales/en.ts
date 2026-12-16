/**
 * English messages. This file is the source of truth: every other locale must have exactly
 * the same keys (checked by `src/i18n/__tests__/locales.spec.ts`).
 *
 * Syntax notes (vue-i18n):
 *  - `{name}` is a placeholder.
 *  - `a | b | c` are plural forms for zero | one | many; `a | b` for one | many.
 *  - Write `{'@'}`, `{'{'}`, `{'}'}`, `{'|'}` to print those characters literally.
 */
const en = {
  app: {
    title: 'Sideboarding Cards Generator',
    /** The title on phones, where the whole one doesn't fit in the bar. */
    shortTitle: 'Sideboarding',
    /** The first link the Tab key reaches, shown only then. */
    skip: 'Skip to the matchup editor',
    undo: 'Undo',
    /** Read out by screen readers after an undo. */
    undone: 'Last change undone.',
    about: 'About & privacy',
    settings: 'Settings',
    close: 'Close',
    /** The name of an "i" that shows what every choice of a select does; `field` is its label. */
    info: 'What the choices of “{field}” do',
    /** The name of an "i" that explains a field; `field` is its label. */
    moreInfo: 'More about “{field}”',
    /** After the chosen one, among the choices an "i" explains. */
    chosen: 'chosen',
  },

  settings: {
    title: 'Settings',
    language: 'Language',
    app: 'App',
    installHint: 'Open it from your home screen or desktop, also offline.',
    install: 'Install app',
    data: 'Your decks',
    dataHint:
      'Saved automatically, only in this browser. A backup puts every deck and its images in one file: keep a copy, or move them to another device or browser.',
    export: 'Export backup',
    import: 'Import backup',
  },

  theme: {
    label: 'Theme',
    auto: 'Automatic',
    light: 'Light',
    dark: 'Dark',
    hint: 'Automatic follows the light or dark setting of your system or browser.',
  },

  mat: {
    label: 'Card previews',
    /** The text alternative of the big card. */
    preview: 'Preview of the card for {name}',
    /** The same for a split card, which shows both its faces. */
    previewSplit: 'Preview of the split card for {first} and {second}',
    previewEmpty: 'Preview of an empty card: this deck has no matchups yet',
    previous: 'Previous card',
    next: 'Next card',
    position: '{current} / {total}',
    /**
     * The position as screen readers read it, instead of "1 slash 4"; also, written out, the title
     * of the card's box at the top of the matchup editor.
     */
    positionLong: 'Card {current} of {total}',
    /** Read out by screen readers after moving to the previous or next card. */
    shown: 'Card {current} of {total}: {name}.',
    /**
     * `positionLong` and `shown` on a face of a double-faced card: both faces share the card's
     * number, so screen readers also hear which side is on show.
     */
    positionFace: 'Card {current} of {total}, {side}',
    shownFace: 'Card {current} of {total}, {side}: {name}.',
    /**
     * The sides filled into those messages, and into the print sheet's `thumbFace`: of a
     * double-faced card, and of a split card as it is read, turned a quarter.
     */
    sides: {
      front: 'front',
      back: 'back',
      left: 'left half',
      right: 'right half',
    },
    downloadPng: 'Download PNG',
    overflow: 'Very long text: shorten the notes to print it larger.',
    /** `overflow` on a half of a split card, which prints no notes and has half the room. */
    overflowSplit: 'Very long text for half a card: make the card double-faced to print it larger.',
  },

  sheet: {
    title: 'Print sheet',
    cards: 'no cards | {n} card | {n} cards',
    sheets: 'no sheets | {n} sheet | {n} sheets',
    thumb: 'Card {index}: {name}',
    /** `thumb` for a face of a double-faced card; `side` is one of `mat.sides`. */
    thumbFace: 'Card {index}, {side}: {name}',
    /** The one thumbnail of a split card, which holds both halves. */
    thumbSplit: 'Split card {index}: {first} and {second}',
    untitled: 'untitled',
    /** The label of the select, next to the download button, that picks the PDF's paper. */
    paper: 'Paper size',
    /**
     * The papers in that select (`PAPERS` in `src/render/paper.ts`), with their size: in mm,
     * except for the US sizes in English.
     */
    papers: {
      a4: 'A4 (210 × 297 mm)',
      a3: 'A3 (297 × 420 mm)',
      a5: 'A5 (148 × 210 mm)',
      letter: 'US Letter (8.5 × 11 in)',
      legal: 'US Legal (8.5 × 14 in)',
      tabloid: 'Tabloid (11 × 17 in)',
      /** A page exactly as big as the card, for print shops and card printers. */
      card: 'One card per page (63 × 88 mm)',
    },
    /** The label of the select of how many cards go on a sheet, from 1 to all the paper holds. */
    perSheet: 'Cards per sheet',
    /** The label of the select of what the PDF draws to cut along. */
    guides: 'Cutting guides',
    /** The choices of that select (`GUIDES` in `src/render/paper.ts`). */
    guideKinds: {
      /** Short lines outside the grid, in line with the card edges, as printers use. */
      marks: 'Crop marks',
      /** The same lines, running on to the edge of the paper. */
      lines: 'Lines to the edge',
      /** A thin line around every card, for cutting with scissors. */
      outlines: 'Card outlines',
      none: 'None',
    },
    /**
     * The select of whether the PDF starts with the index card, which lists the matchups with
     * their numbers; also the name of its thumbnail in the print sheet.
     */
    index: 'Index card',
    /** Its choices. "None" agrees with "index card", feminine in most languages. */
    indexKinds: {
      off: 'None',
      on: 'At the start of the PDF',
    },
    /** What each choice does: under the select, the chosen one; behind its "i", both. */
    indexHints: {
      off: 'The PDF starts with the first matchup.',
      on: 'A card before all the others that lists every matchup with its number.',
    },
    downloadPdf: 'Download PDF',
    preparing: 'Preparing the PDF…',
    /** Under the button, when the PDF has cutting guides. */
    hint: 'Cards at actual size: print at 100% (not “fit to page”) and cut along the guides.',
    /** Under the button, when the PDF has no cutting guides. */
    hintNoGuides: 'Cards at actual size: print at 100% (not “fit to page”).',
    /** Under the button, for the paper as big as the card. */
    hintCard:
      'Each card on a page of its own, at actual size and with no margins: for a print shop or a card printer.',
    /**
     * Under the button too, when the backs of double-faced cards go on the other side of the
     * sheet: how to turn it, which depends on whether the pages are portrait or landscape.
     */
    hintDuplexLong: 'Print double-sided, flipping on the long edge.',
    hintDuplexShort: 'Print double-sided, flipping on the short edge.',
    /** The button, next to Download PDF, that opens the dialog of the choices below; its title. */
    options: 'Print options',
    /** The dialog's two groups of choices, as headings. */
    what: 'What to print',
    how: 'How to print',
    /** The button that closes the dialog; every choice applies as it is made. */
    done: 'Done',
    /** In the summary of the choices next to the button, e.g. "A4 · 9 per sheet · Crop marks". */
    perSheetShort: '{n} per sheet',
    /** Under the paper select. */
    paperHint:
      'The paper in your printer. One card per page is for a print shop or a card printer.',
    /** Under the select of cards per sheet. */
    perSheetHint: 'Fewer than the paper holds sit together in the middle of the sheet.',
    /** Under the select of cards per sheet while One card per page disables it. */
    perSheetCard: 'With One card per page, each page holds a single card.',
    /** Under the guides select while One card per page disables it. */
    guidesCard: 'With One card per page, the page is the card: it has no margins for guides.',
    /** Behind the "i" of the paper select: how many cards each paper holds. */
    paperFits: 'Up to {n} card per sheet. | Up to {n} cards per sheet.',
    /** What each cutting guide is: under the select, the chosen one; behind its button, all. */
    guideHints: {
      marks: 'Short lines outside the cards, in line with their edges, as print shops use.',
      lines: 'Lines from every card edge to the edge of the paper, for a paper trimmer.',
      outlines: 'A thin line around every card, for cutting with scissors.',
      none: 'Nothing drawn: for a cutting machine, or if you measure yourself.',
    },
    /** The select of where the backs of double-faced cards go; only for a deck that has some. */
    backs: 'Double-faced cards',
    /** Its choices (`BACKS` in `src/render/sheet.ts`). */
    backKinds: {
      beside: 'Back next to the front',
      fold: 'Front and back joined, to fold',
      duplex: 'Back on the other side of the sheet',
    },
    /** What each choice does: under the select, the chosen one; behind its button, all. */
    backHints: {
      beside: 'Cut them out and put them back to back in one sleeve.',
      fold: 'Cut out each pair whole and fold it backwards on the dashed line: front and back stay together. They have pages of their own.',
      duplex:
        'Print double-sided: every back lands behind its front, and single cards have a blank back.',
    },
    /** The group of the two fields below, shown for backs on the other side of the sheet. */
    offset: 'Move the backs',
    offsetHint:
      'If the backs don’t land right behind their fronts, print one sheet, measure how far off they are, and move them by that much. Negative numbers move them left or up.',
    /** The two fields, in mm, as seen on the back of the sheet. */
    offsetX: 'To the right (mm)',
    offsetY: 'Down (mm)',
    /** The preview of a page of the PDF in the dialog, and its arrows. */
    preview: 'Preview of page {page} of {pages}',
    /** The same, for the back of a sheet printed double-sided. */
    previewBack: 'Preview of page {page} of {pages}, the back of the sheet',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    page: '{page} / {pages}',
    /** The page as screen readers read it, instead of "1 slash 4". */
    pageLong: 'Page {page} of {pages}',
  },

  deck: {
    select: 'Deck',
    edit: 'Edit deck',
    more: 'More deck actions',
    done: 'Done',
    /** The name of the deck bar, as a region of the page. */
    region: 'Deck',
    /**
     * Shown under the deck bar while the sample deck is untouched, next to a New deck button
     * (`deck.actions.create`). A deck created or imported then replaces the sample; once the
     * sample has been edited, it is the player's and stays.
     */
    sample:
      'Sample: a Modern Boros Burn deck with seven matchups, among them a double-faced card and a split card. When you create or import a deck of your own, it takes the sample’s place.',
    /** Under `sample`: how the site works, in three steps, for whoever comes for the first time. */
    sampleSteps: {
      deck: 'New deck: name it and paste its list.',
      plan: 'Add a matchup for each opponent: the cards coming in and going out. For different plans on the play and on the draw, add a second face.',
      print: 'Download the PDF, print it at actual size and cut out the cards.',
    },
    /** Shown under the deck bar only while saving fails. */
    saveError:
      'Not saved: this browser won’t let the site store data (in a private window, for example). Export a backup from Settings to keep your decks.',
    name: 'Deck name',
    border: 'Border',
    borders: {
      black: 'Black',
      white: 'White',
      silver: 'Silver',
    },
    list: 'Deck list',
    listSummary: '{main} main · {side} side',
    listEmpty: 'empty',
    listPlaceholder: 'Deck\n4 Lightning Bolt\n...\n\nSideboard\n2 Rest in Peace',
    listHint:
      'One card per line, as Arena and Magic Online (MTGO) export it: “4 Lightning Bolt”. Put “Sideboard”, or an empty line, before the sideboard. The cards then show up in every matchup.',
    /** Behind the "i" of the deck list: what can be pasted, where the sideboard starts, changes. */
    listInfo: {
      formats:
        'Paste the list as Arena or Magic Online (MTGO) export it; deck sites such as Moxfield and MTGGoldfish export it that way too. Set codes and collector numbers, like “(MH2) 123”, are left out.',
      sideboard:
        'The sideboard starts after a “Sideboard” line or an empty line; a line that starts with “SB:” goes in it wherever it is.',
      changes:
        'Change the list whenever you like: every matchup shows the new cards, and the plans keep theirs, even cards no longer in the list.',
    },
    untitled: 'Untitled',
    defaultName: 'New deck',
    actions: {
      create: 'New deck',
      copyGuide: 'Copy guide as text',
      delete: 'Delete deck',
    },
  },

  matchup: {
    heading: 'Matchups',
    add: 'Matchup',
    addLabel: 'Add a matchup',
    untitled: 'Untitled',
    empty: 'No matchups in this deck.',
    addFirst: 'Add the first one',
    opponent: 'Opponent',
    opponentPlaceholder: 'e.g. Izzet Murktide',
    subtitle: 'Subtitle',
    /** In the empty subtitle field: an example of what goes there. */
    subtitlePlaceholder: 'e.g. on the play',
    /**
     * Behind the "i" of the subtitle; `example` is what an empty subtitle prints (`card.subtitle`).
     */
    subtitleInfo:
      'A line under the title, such as on the play or on the draw, or which version of the deck you face. Left empty, the card prints “{example}”. With On the card off, the card goes without it and the plan gets its room.',
    colors: 'Opponent’s colors',
    colorNames: {
      W: 'White',
      U: 'Blue',
      B: 'Black',
      R: 'Red',
      G: 'Green',
    },
    ins: 'Coming in',
    outs: 'Going out',
    cardCount: '{n} cards | {n} card | {n} cards',
    oneLess: 'One fewer {card}',
    oneMore: 'One more {card}',
    /**
     * The copies of a card in the plan, for screen readers: it describes the card's − and +
     * buttons. "Typed" is for a card typed in by hand, which the deck list doesn't have.
     */
    count: {
      ins: '{n} of {owned} coming in',
      outs: '{n} of {owned} going out',
      insTyped: '{n} coming in, not in the deck list',
      outsTyped: '{n} going out, not in the deck list',
    },
    /** Read out by screen readers after a change to a card, e.g. "Kor Firewalker: 1 of 2 coming in. 6 in, 5 out: take out 1 more." */
    changed: '{card}: {count}. {balance}',
    /** In the empty field that adds a card to the plan. */
    cardExample: 'e.g. 2 Duress',
    /** The label of the field that adds a card to each list, under its cards. */
    addCard: {
      ins: 'Add a card coming in',
      outs: 'Add a card going out',
    },
    addButton: 'Add',
    insEmpty:
      'Your sideboard cards show up here once you paste your deck list in Edit deck. Until then, type them in “Add a card coming in”.',
    outsEmpty: 'Your main deck cards show up here once you paste your deck list in Edit deck.',
    balance: {
      empty: 'No changes yet.',
      balanced: 'Balanced: {ins} in, {outs} out.',
      tooManyIn: '{ins} in, {outs} out: take out {diff} more.',
      tooManyOut: '{outs} out, {ins} in: bring in {diff} more.',
    },
    notes: 'Notes',
    /** In the empty notes field: what notes are for. */
    notesPlaceholder: 'e.g. on the play, on the draw, cards to watch for',
    onCard: 'On the card',
    /** Under the subtitle while On the card is off. */
    subtitleOffCard: 'Not printed: it stays here and in the text guide.',
    notesOffCard: 'Not printed: they stay here and in the text guide.',
    /** Under the notes of a half of a split card, which has no room for them. */
    notesOffSplit: 'Not printed on a split card: they stay here and in the text guide.',
    /** Behind the "i" of the notes. */
    notesInfo:
      'Printed under the plan, in italics: what to remember during the game. With On the card off, they stay here and in the text guide (Copy guide as text, among the deck’s actions), and the plan gets their room, so its text can be larger.',
    /** The same, on a half of a split card, which has no room for notes. */
    notesInfoSplit:
      'A split card has no room for notes: they stay here and in the text guide (Copy guide as text, among the deck’s actions). To print them, make the card double-faced.',
    image: 'Card image (optional)',
    addImage: 'Add image',
    changeImage: 'Change image',
    removeImage: 'Remove image',
    /** Read out by screen readers once the image is on the card, replaced, or off it. */
    imageAdded: 'Image added to the card.',
    imageChanged: 'Image on the card changed.',
    imageRemoved: 'Image removed from the card.',
    moveUp: 'Move earlier',
    moveDown: 'Move later',
    /** Read out by screen readers after Move earlier or Move later. */
    moved: 'Moved to position {position} of {total}.',
    duplicate: 'Duplicate',
    delete: 'Delete matchup',
    copyName: '{name} (copy)',
    copyFallback: 'Matchup',
    /**
     * Two matchups printed on one double-faced card, a matchup on each side: on the play and on
     * the draw, or two similar decks. The faces are matchups like any other, side by side in the
     * tabs; the second is the one right after the first.
     */
    pair: {
      /**
       * The button, with the card's others at the top of the editor, that opens the dialog below;
       * only on a single card. A face, as Magic's rules say: a split card has two faces too, side
       * by side.
       */
      add: 'Add a second face',
      /** The dialog's title. */
      title: 'Add a second face',
      /** At the top of the dialog: what it makes. */
      intro: 'This matchup and the one you choose are printed on one card, one on each face.',
      /** The group of choices of how the two faces share the card. */
      layout: 'Kind of card',
      /** Its choices, the kinds of card (`PAIR_LAYOUTS` in `src/domain/types.ts`). */
      layouts: {
        dfc: 'Double-faced card',
        split: 'Split card',
      },
      /** Under each choice. */
      layoutHints: {
        dfc: 'One face on the front, the other on the back.',
        split:
          'Both faces on the front, side by side and smaller: only the title, the subtitle and the cards in and out.',
      },
      /** Behind the "i" of the kinds of card: what each means for printing it. */
      layoutInfo: {
        dfc: 'Each face is a whole card, notes and image included. In Print options you choose where the back goes: next to the front, joined to it to fold, or on the other side of the sheet. Front and back then go in one sleeve.',
        split:
          'Like Magic’s split cards: each half is a card shrunk and turned a quarter. One card to print and cut, nothing to put back to back; the notes stay in the app and in the text guide.',
      },
      /** The group of choices of what goes on the second face. */
      source: 'Second face',
      copy: 'A copy of this matchup',
      /** Under that choice. */
      copyHint: 'Then change only what differs, e.g. on the play and on the draw.',
      empty: 'An empty matchup',
      existing: 'Another matchup of the deck',
      /** The label of the select of that other matchup; only single cards are listed. */
      existingSelect: 'Matchup',
      /** The dialog's confirm button; Esc and its Close button cancel. */
      confirm: 'Add',
      /** Read out by screen readers once the back face is added, and selected. */
      added: 'Second face added and selected.',
      /** At the top of the editor, under the card's number: which face of the card this is. */
      front: 'Front of a double-faced card',
      back: 'Back of a double-faced card',
      left: 'Left half of a split card',
      right: 'Right half of a split card',
      /** The same on a card with only one face. */
      single: 'Single card',
      /** Under the card's buttons, on a half of a split card: what a half prints. */
      splitHint: 'Each half prints only the title, the subtitle and the cards in and out.',
      /** The name of the two tabs of a double-faced card, as a group; `number` is its card's. */
      group: 'Double-faced card {number}',
      /** The same for a split card. */
      groupSplit: 'Split card {number}',
      swap: 'Swap front and back',
      swapSplit: 'Swap the halves',
      /** Read out by screen readers after the swap; the focus stays on the button. */
      swapped: 'Front and back swapped: this matchup is now {side}.',
      swappedSplit: 'Halves swapped: this matchup is now {side}.',
      /** Filled into `swapped` and `swappedSplit`. */
      sides: {
        front: 'on the front',
        back: 'on the back',
        left: 'on the left',
        right: 'on the right',
      },
      /** The button that turns a double-faced card into a split card, and the reverse. */
      toSplit: 'Make it a split card',
      toDfc: 'Make it double-faced',
      /** Read out by screen readers after that button, which keeps the focus and says the reverse. */
      madeSplit: 'Now a split card: both faces are on the front.',
      madeDfc: 'Now a double-faced card: one face on each side.',
      separate: 'Make two single cards',
      /** Read out by screen readers after that button, which goes away with the pair. */
      separated: 'Now two single cards.',
    },
  },

  /** Text drawn on the card itself. */
  card: {
    opponent: 'Opponent',
    subtitle: 'Sideboard · {deck}',
    myDeck: 'my deck',
    ins: 'IN',
    outs: 'OUT',
    none: 'none',
    updated: 'upd. {date}',
    emptyTitle: 'No matchup',
    emptyNotes: 'Add a matchup in the editor to create the first card.',
    /** Title of the index card, which lists the deck's matchups with their cards' numbers. */
    index: 'Index',
  },

  /** The plain-text guide copied to the clipboard. */
  guide: {
    heading: '{deck} — sideboard guide',
    versus: 'vs {opponent}',
    ins: 'IN',
    outs: 'OUT',
    notes: 'Notes',
  },

  toast: {
    undo: 'Undo',
    matchupDeleted: 'Matchup deleted.',
    deckDeleted: 'Deck “{name}” deleted.',
    guideCopied: 'Guide copied to the clipboard.',
    copyFailed: 'Couldn’t copy the guide: the browser didn’t allow it.',
    imported: 'Deck imported. | {n} decks imported.',
    invalidBackup: 'Invalid file: choose a backup exported from this app.',
    imageFailed: 'Can’t read this image: try another file.',
    pdfFailed: 'Couldn’t create the PDF.',
    pngFailed: 'Couldn’t create the PNG.',
    offlineReady: 'Ready to work offline.',
  },

  update: {
    available: 'A new version is available.',
    /** Read out by screen readers when the banner appears, at the end of the page. */
    announce:
      'A new version is available. The Update and Later buttons are at the end of the page.',
    reload: 'Update',
    later: 'Later',
  },

  /**
   * About & privacy. The privacy part states what the app stores, that it sends nothing and where
   * it's hosted: "Privacy and Fan Content" in CONTRIBUTING.md says which changes must update it.
   */
  about: {
    title: 'About & privacy',
    intro:
      'A free, personal project by {owner}: your sideboard plan for every matchup, on a card that travels with your deck.',
    contact: 'Questions, ideas or bugs? Write to {email}.',
    unofficial: {
      heading: 'Unofficial Fan Content',
      /**
       * The notice Wizards of the Coast's Fan Content Policy requires, word for word. Leave it
       * in English in other languages, unless Wizards publishes it in that language.
       */
      notice:
        'Sideboarding Cards Generator is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.',
      trademarks:
        'Magic: The Gathering and the names of its cards are property of Wizards of the Coast LLC, used here as its {policy} allows.',
      policy: 'Fan Content Policy',
    },
    privacy: {
      heading: 'Privacy',
      updated: 'Last updated on {date}.',
      device: {
        heading: 'Your decks stay on your device',
        body: 'Your decks, their images and your choices of theme, language and print options are saved only in this browser, on this device (in IndexedDB and localStorage), and so are the app’s files, so that it works offline. None of it is sent to me or to anyone else: there are no accounts, cookies, analytics, ads or trackers. Backups and the cards you download are files on your device, yours to keep or share.',
      },
      banner: {
        heading: 'Why there’s no cookie banner',
        body: 'What the app keeps in your browser only serves features you use: keeping your decks, remembering your choices, working offline. Strictly necessary storage like this needs no consent under EU and Italian rules, so there is nothing to accept.',
      },
      delete: {
        heading: 'Deleting your data',
        body: 'Delete decks in the app, or clear this site’s data in your browser’s settings to remove everything, offline copy included. Export a backup first if you want to keep your decks.',
      },
      hosting: {
        heading: 'Hosting',
        body: 'The site is hosted on GitHub Pages, a service of GitHub, Inc. Like any web server, it receives your IP address when you open the site, and GitHub logs it for security purposes. I have no access to these logs. GitHub’s {policy} explains how it handles them.',
        policy: 'privacy statement',
      },
      email: {
        heading: 'If you write to me',
        body: 'I use your address and your message only to reply, and I delete them once they are no longer needed.',
      },
      rights: {
        heading: 'Contact and your rights',
        body: 'This site is run by {owner}, at {email}. Under the GDPR you can ask what personal data of yours I hold (in practice, only emails you have sent me) and have it corrected or deleted. For GitHub’s logs, contact GitHub as its privacy statement explains. You can also lodge a complaint with the {authority}, the Italian data protection authority, or with the one in your country.',
        authority: 'Garante per la protezione dei dati personali',
      },
    },
    /** The keyboard shortcuts, each as the keys and what they do. */
    keyboard: {
      heading: 'Keyboard shortcuts',
      skip: {
        keys: 'Tab',
        action:
          'Pressed first, at the top of the page: shows a link that skips straight to the matchup editor.',
      },
      undo: {
        keys: 'Ctrl+Z (⌘Z on a Mac)',
        action: 'Undoes the last change, in any deck.',
      },
      step: {
        keys: '← and →',
        action: 'Shows the previous or the next card, when you are not typing in a field.',
      },
      escape: {
        keys: 'Esc',
        action: 'Closes a dialog, a menu or a message at the bottom of the screen.',
      },
    },
    credits: {
      heading: 'Credits and license',
      fonts: 'Fonts: Cinzel, Crimson Pro and Figtree, under the SIL Open Font License.',
      icons: 'Icons: Material Symbols by Google, under the {license}.',
      apache: 'Apache License 2.0',
      libraries: 'Built with Vue, Pinia, vue-i18n, idb-keyval and Workbox.',
      licenses: 'Their licenses, in full, are in {file}.',
      code: 'The source code is free under the MIT License, on {github}.',
      github: 'GitHub',
    },
  },

  /**
   * The subtitle and notes of each matchup of the sample deck shown on first launch
   * (`SAMPLE_KEYS` in `src/domain/factory.ts`). Card names stay in English, as in the deck list.
   */
  sample: {
    prowess: {
      subtitle: 'Kill the creatures',
      notes:
        'Searing Blood on Swiftspear or Slickshot kills it and deals 3 to the face. Kor Firewalker blanks their burn.',
    },
    energyPlay: {
      subtitle: 'On the play',
      notes:
        'You are the faster deck: burn face. Roiling Vortex stops Guide of Souls and Phlage from gaining them life.',
    },
    energyDraw: {
      subtitle: 'On the draw',
      notes:
        'They are faster: kill Guide of Souls and Ocelot Pride first, then go face. Path the big threats.',
    },
    eldrazi: {
      subtitle: 'Stop the combo',
      notes:
        'Bolt Basking Broodscale on sight and Smash Blade of the Bloodchief: the combo needs both.',
    },
    affinity: {
      subtitle: 'Artifacts first',
      notes:
        'Smash Cranial Plating first: each Smash also deals 3 damage to them. Save the Bolts for Pinnacle Emissary.',
    },
    livingEnd: {
      subtitle: 'Graveyard hate',
      notes:
        'Rest in Peace by turn 2 is nearly worth the game. Count the damage before every cascade.',
    },
    amulet: {
      subtitle: 'Race them',
      notes: 'Burn face only. Keep Skewer to finish after combat.',
    },
  },
}

export default en
