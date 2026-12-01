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
    undo: 'Undo',
    about: 'About & privacy',
    settings: 'Settings',
    close: 'Close',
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
    preview: 'Preview of the selected card',
    previous: 'Previous card',
    next: 'Next card',
    position: '{current} / {total}',
    downloadPng: 'Download PNG',
    overflow: 'Very long text: shorten the notes to print it larger.',
  },

  sheet: {
    title: 'Print sheet',
    cards: 'no cards | {n} card | {n} cards',
    sheets: 'no sheets | {n} sheet | {n} sheets',
    thumb: 'Card {index}: {name}',
    untitled: 'untitled',
    downloadPdf: 'Download A4 PDF',
    preparing: 'Preparing the PDF…',
    hint: '{n} cards per sheet at actual size. Print at 100% (not “fit to page”) and cut along the marks.',
  },

  deck: {
    select: 'Deck',
    edit: 'Edit deck',
    more: 'More deck actions',
    done: 'Done',
    sample:
      'Sample: a Modern Boros Burn deck with four matchups. Paste your list in Edit deck and change the matchups to get started: from then on everything is saved.',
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
      'Arena or MTGO format: “4 Card name”, with “Sideboard” (or a blank line) before the side. The cards become buttons in the matchups.',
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
    otherCard: 'Other card, e.g. 2 Duress',
    addCard: 'Add a card',
    addButton: 'Add',
    insEmpty:
      'Paste your list with the sideboard in “Deck list” to pick cards with a tap, or type them below.',
    outsEmpty: 'Once the deck list is pasted, your main deck cards show up here.',
    balance: {
      empty: 'No changes yet.',
      balanced: 'Balanced: {ins} in, {outs} out.',
      tooManyIn: '{ins} in, {outs} out: take out {diff} more.',
      tooManyOut: '{outs} out, {ins} in: bring in {diff} more.',
    },
    notes: 'Notes: on the play, on the draw, cards to watch for',
    onCard: 'On the card',
    notesOffCard: 'Not printed: they stay here and in the text guide.',
    image: 'Card image (optional)',
    addImage: 'Add image',
    changeImage: 'Change image',
    removeImage: 'Remove',
    moveUp: 'Move earlier',
    moveDown: 'Move later',
    duplicate: 'Duplicate',
    delete: 'Delete matchup',
    copyName: '{name} (copy)',
    copyFallback: 'Matchup',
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
    copyFailed: 'Couldn’t copy the guide.',
    imported: 'Deck imported. | {n} decks imported.',
    invalidBackup: 'Invalid file: choose a backup exported from this app.',
    imageFailed: 'Can’t read this image.',
    pdfFailed: 'Couldn’t create the PDF.',
    pngFailed: 'Couldn’t create the PNG.',
    offlineReady: 'Ready to work offline.',
  },

  update: {
    available: 'A new version is available.',
    reload: 'Update',
    later: 'Later',
  },

  /**
   * About & privacy. The privacy part states what the app stores and that it sends nothing:
   * update it, and PRIVACY_UPDATED in `src/site.ts`, when either changes.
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
        body: 'Your decks, their images and your choice of theme and language are saved only in this browser, on this device (in IndexedDB and localStorage), and so are the app’s files, so that it works offline. None of it is sent to me or to anyone else: there are no accounts, cookies, analytics, ads or trackers. Backups and the cards you download are files on your device, yours to keep or share.',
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

  /** Notes for the sample deck shown on first launch. */
  sample: {
    murktide:
      'Searing Blaze stays in for Ragavan and DRC. On the draw, keep hands with two creatures.',
    hammer: 'Smash the Colossus Hammer before it gets equipped.',
    livingEnd:
      'Rest in Peace by turn 2 is nearly worth the game. Count the damage before every cascade.',
    amulet: 'Race them: burn face only. Keep Skewer to finish after combat.',
  },
}

export default en
