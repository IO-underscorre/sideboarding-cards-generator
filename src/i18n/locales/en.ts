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
    settings: 'Settings',
    close: 'Close',
    status: {
      sample: 'Sample, not saved yet',
      saved: 'Saved on this device',
      error: 'Not saved: browser storage is unavailable',
    },
  },

  settings: {
    title: 'Settings',
    language: 'Language',
    app: 'App',
    installHint: 'Open it from your home screen or desktop, also offline.',
    install: 'Install app',
    data: 'Your decks',
    dataHint:
      'Every deck and its images in one file: keep a copy, or move them to another device or browser.',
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
