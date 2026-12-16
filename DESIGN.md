# Design

How the site and its cards look and behave, and why: the reference for whoever changes the interface
or the card. The rules every change must follow are in [`CONTRIBUTING.md`](CONTRIBUTING.md); how the
code draws all this is in [`ARCHITECTURE.md`](ARCHITECTURE.md).

## The idea

A practical workbench for a player, quick to use between two rounds of a tournament. The card lies
on a playmat, large, next to the notes for each matchup, and the print sheet waits under it as
thumbnails. The site is a tool, not a showcase: one main action per area, and nothing on screen that
the task at hand doesn't need.

## A Magic look, without Magic's assets

The site and its cards take after Magic cards, so that a player feels at home at a glance, while
copying nothing that belongs to Wizards of the Coast.

What comes from Magic:

- **Colours.** The palette is Magic's, updated: parchment and bronze in the light theme, warm
  charcoal and gold in the dark one. Gold, the gold of rares and multicolour frames, is the only
  accent. Cards coming in and going out have the green and red of mana, on the site as on the
  printed card.
- **Type.** Titles are in Cinzel, Roman capitals as cut in stone, on the site and on the card. The
  card's text is in Crimson Pro, a book serif in the spirit of a card's rules text.
- **The table.** The card lies on a playmat (`--mat`, lit softly from the middle) and casts a shadow
  on it. The logo (`public/logo.svg`) is a card, slightly turned, on a mat, with a green IN block
  and a red OUT block.
- **The card.** A Magic card's size, corners and border; frames in the opponent's colours, in the
  order of the mana symbols, with textures like those of Magic's frames; the subtitle on a plate as
  on showcase cards; split cards read turned a quarter, as Magic's are (see "The card" below).

Where it stops: the site is unofficial Fan Content (see "Legal notes" in [`README.md`](README.md)).
It uses no official mana symbols, logos, set symbols, the Beleren font, official art or Magic's card
back. Where Magic has a sign of its own, the card says the same thing with a different one: colours
are plain discs (with the colour's letter on the index card), and a double-faced card is marked by a
chevron on a dark disc instead of Magic's triangles. The aim is a card that reads as Magic, never
one that could pass for an official one.

## The interface

### Layout

The page has three levels, from top to bottom:

1. **the site bar**: name, Undo and, set apart, ⓘ About & privacy and ⚙ Settings (theme, language,
   install, backup of every deck);
2. **the deck bar**: which deck is in use, **Edit deck** (name, border, list) and the ⋯ menu (new
   deck, guide as text, delete). Saving is automatic and silent; only when it fails does a warning
   appear underneath;
3. **the matchup**: the mat on the left, with the card preview and the print sheet, and the matchup
   tabs and their editor on the right. **Add a second face** prints the matchup on one card with
   another (a copy of it, an empty one or one of the deck's), double-faced or split (see "The
   card"); their tabs are then joined.

From 900 px up, both bars stay at the top of the window, and the mat and the editor each scroll on
their own, so the card is always in view. Below 900 px everything stacks and the print sheet moves
after the editor, so on a phone you get straight to editing.

### Themes and colour

There's a light theme and a dark one. Settings offers three choices: **automatic** (the default,
following the system or browser), **light** and **dark**. A chosen theme is saved in the browser and
applied before the first paint, so the other one never flashes by.

Every interface colour is a CSS variable in `src/styles/tokens.css`, with a value for each theme:
`--bg: light-dark(#f8f5ef, #1b1915)`. Both themes use the same family of warm neutrals, and the
theme changes the whole page, mat included. The surfaces, from the deepest up: the mat (`--mat`),
the editor bench (`--bg`), fields (`--field`) and controls (`--control`). Text is `--ink`, or
`--mute` when secondary; `--accent` is the gold of main actions, focus and selection; `--in` and
`--out` are the green and red of the plan; `--warn` is for warnings. Toasts and banners use the
`--inverse-*` variables, the other theme's colours, so they stand out on both.

Anyone who asks the system for more contrast (`prefers-contrast: more`) gets stronger lines and
secondary text; in Windows high contrast mode, selected states use system colours. How much contrast
each colour must reach is set in `CONTRIBUTING.md` ("Contrast, colour and focus") and checked by
`src/styles/__tests__/tokens.spec.ts`.

### Type and icons

The interface is in Figtree, titles in Cinzel; the card adds Crimson Pro. The fonts ship with the
site (Fontsource) rather than coming from a font service, so the site makes no request to other
sites, and their Latin subsets are cached for working offline.

Icons are Material Symbols, Rounded style, drawn through the `Icon` component; how to add one is in
`src/assets/icons/README.md`.

### Building blocks

The interface is built from a few pieces, used the same way everywhere. The rules for using them are
in `CONTRIBUTING.md` ("Every change to the interface").

| Piece              | What it's for                                                                                                                                                                                                                                | Where                 |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| Buttons            | `.btn`; `.primary` (gold) for the main action of an area, `.danger` for deleting, `.quiet` (framed only under the pointer) in bars and dialog headers, `.icon-only` with an `aria-label`. A pressed button sinks a little as its shadow goes | `src/styles/base.css` |
| Rows of buttons    | `.row.buttons`: two columns of the same width on every screen, long labels wrapping inside their button; `.wide` for a button alone on its row                                                                                               | `base.css`            |
| Fields             | `.field`: the label (with its "i", if any), the control, then the hint                                                                                                                                                                       | `base.css`            |
| Selects            | `SelectBox`, a native `<select>`, styled where the browser allows (`appearance: base-select`)                                                                                                                                                | `src/components/ui/`  |
| Switches           | `ToggleSwitch`, only next to a field's label, to put the field on the card or leave it off                                                                                                                                                   | `ui/`                 |
| Explanations       | `InfoTip`: the "i" after a label opens a panel floating over the form, with a gold arrow pointing at its "i"; it moves nothing and closes with Esc or a click elsewhere                                                                      | `ui/`                 |
| Dialogs            | `AppDialog`, a native `<dialog>`: the page behind doesn't scroll, a dialog taller than the window scrolls its body                                                                                                                           | `ui/`                 |
| Menus              | `MenuButton` and `.menu-item`, as in the deck bar's ⋯ menu                                                                                                                                                                                   | `ui/`, `base.css`     |
| Toasts and banners | `ToastHost` and `UpdatePrompt`, in the `.inverse` colours                                                                                                                                                                                    | `ui/`, `base.css`     |

### Words

The site speaks like a player who helps another: short, plain, friendly sentences, in the words
players use for the game, the same name for the same action everywhere. The words for each language
are in the glossary in `src/i18n/README.md`; how to write and translate them is in `CONTRIBUTING.md`
("Translations" and "Understanding (cognitive accessibility)").

## The card

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/card-anatomy-dark.png">
  <img src=".github/images/card-anatomy-light.png" alt="A single card, 63 by 88 mm, with its parts named around it: corners, border, frame, footer, title bar, subtitle plate, text box and the date of the last change.">
</picture>

It has the measurements of a Magic card, taken from scans: 63×88 mm, 2.9 mm corners and a border
(black, white or silver, chosen per deck) 2.46 mm wide. As on Magic, the frame narrows towards the
bottom and the border rises along the sides up to the text box; below, the border is 6.3 mm tall and
holds the two-line footer, in a colour that reads on that border: on the left the card's number in
the deck (01/04, in place of the collector number) and the deck name, on the right the date of the
last change.

The frame takes the opponent's colours: one, two side by side (like hybrid cards, blended only in
the middle), gold from three colours up, grey for colourless. Colours follow the order of Magic's
mana symbols, for example R W for Boros. Every frame has a pattern drawn by the code
(`src/render/texture.ts`), the same on every card and at every resolution: rays of light for white,
bubbles for blue, smoke for black, cracks and embers for red, leaves for green, filigree for gold,
brushed metal for colourless.

The subtitle sits on a plate hanging under the title, in italics and centred, as on showcase cards;
if there's an image, the plate rests on top of it. Each face of a double-faced card has a dark disc
at the left of its title bar, where Magic marks its own, with a chevron pointing up on the front and
down on the back. Subtitle and notes can be taken off the card, matchup by matchup, with the **On
the card** switch next to the field, and the plan takes their room: both stay in the app, still
editable, and in the text guide all the same.

Bars and boxes have a solid border in the frame colours and a light background, so text stays
readable in every colour. The card's colours don't change with the theme, because they get printed:
they are in `src/domain/colors.ts`, and `src/domain/__tests__/colors.spec.ts` checks the contrast
(WCAG AA) of text on every background and of the footer on every border.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/images/card-kinds-dark.png">
  <img src=".github/images/card-kinds-light.png" alt="The sample's cards of each kind, side by side: a single card, the front and the back of a double-faced card, each marked by a chevron at the left of its title bar, and a split card with its two halves turned a quarter.">
</picture>

**Split cards** are read turned a quarter clockwise, as on Magic's split cards: two halves side by
side, each upright with its own frame colours, title bar, subtitle plate and text box. The first
face is on the left as the card is read, so at the bottom as it is printed. The card has one footer,
on its bottom border as on every card, so on the left as it is read: one number, the deck name and
the latest change to either half. A half prints only the title, the subtitle and the cards in and
out, in one column, with text as large as on any card; its notes stay in the app and in the text
guide. The preview, the PNG and the PDF show the card upright, as tall as any card, so the mat keeps
its size from card to card.

**The index card**, printed at the start of the PDF when chosen in Print options, is colourless and
titled "Index": it lists every matchup with the number its card has in the footer, its name and its
colours as pips, in two columns when the list is long. It has no number of its own, and its date is
the latest change to any matchup.

## Printing

**Print options**, in the print sheet, opens a dialog with the choices and a preview of the PDF's
pages.

- **What to print:** the index card, and where the backs of double-faced cards go (only for a deck
  that has some): next to their fronts, to cut out and put back to back in one sleeve; joined to
  them, to cut out whole and fold on a dashed line, on pages of their own after the single cards; or
  on the other side of the sheet, for double-sided printing, with the columns mirrored and an offset
  in mm to make up for printers that don't line the two sides up.
- **How to print:** the paper (or a page as big as the card, for print shops and card printers), how
  many cards per sheet and the cutting guides. With a page as big as the card those two stay in
  place, disabled, and say why.

The index card, the paper, the guides and the backs have an "i" after their label that lists what
every choice does, the one in use marked; each field's short hint stays under its control. Every
choice applies at once and is remembered in this browser; the print sheet sums them up in one line
under the thumbnails. The thumbnails are the printed cards: a split card has one, with both halves;
the front and back of a double-faced card are framed together.

The preview and the PDF draw the same plan of the pages, so what the dialog shows is what gets
printed (see "Printing and export" in `ARCHITECTURE.md`).
