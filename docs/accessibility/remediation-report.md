# Report degli interventi di accessibilità

Data: 1 dicembre 2026 · Riferimento: WCAG 2.2 AA (requisito), AAA dove ragionevole · Audit di
partenza: [`audit.md`](audit.md)

## 1. Sintesi

Tutti i 31 problemi dell'audit sono stati affrontati nel codice. Le correzioni partono dai
componenti condivisi (stili base, token dei colori, dialogo, toast, scorciatoie) e da lì si
estendono a tutta la pagina. Funzioni, testi e aspetto restano quelli di prima: i colori sono
cambiati solo dove serviva il contrasto, e di poco.

| | Prima | Dopo |
|---|---|---|
| Violazioni axe WCAG A/AA (12 stati) | 1 | **0** |
| Violazioni axe best practice | 31 nodi | **0** |
| Contrasto AAA (7:1), nodi sotto soglia | 229 | 61 (colori identitari, vedi §8) |
| Azioni dopo cui il focus finisce su `<body>` | 5 misurate, più le frecce premute nell'editor | **0** |
| Toast letti dagli screen reader | non in modo affidabile | regione live sempre presente |
| Stati invisibili in contrasto elevato | 5 | **0** |
| Test unitari / e2e | 107 / 29 | 124 / 49 |

La scansione "prima" è stata fatta sul commit `1b29061` estratto con `git archive` in una cartella
temporanea, con lo stesso script e gli stessi 12 stati di quella "dopo". In entrambe lo script
aspetta la fine delle transizioni, per evitare i falsi positivi descritti nell'audit.

Questo **non** è un attestato di conformità: le verifiche con screen reader e dispositivi reali
(§9) restano da fare.

## 2. Correzioni effettuate

### Gravità alta

| ID | Correzione | File | Verificata da |
|---|---|---|---|
| A11Y-01 | Quando il matchup mostrato cambia e il focus era nell'editor (Duplicate, Delete matchup, ← →), il focus va sulla scheda del matchup ora mostrato, o su "Add the first one" | `MatchupSection.vue`, `MatchupTabs.vue` (`focusSelected`) | e2e *keeps the focus when the editor is rebuilt…* |
| A11Y-02 | Undo, Move earlier/later, Download A4 PDF, frecce e Download PNG usano `aria-disabled`, con lo stesso aspetto di `disabled` e nessun effetto alla pressione; dopo "Remove image" il focus va su "Add image" | `base.css`, `AppBar.vue`, `MatchupEditor.vue`, `PrintSheet.vue`, `CardNavigator.vue` | e2e *keeps the focus on buttons that their own action makes unavailable*, *moves the focus to "Add image"…* |
| A11Y-03 | `AppDialog.open(returnFocusTo)`: se alla chiusura il focus resterebbe nel dialogo o su `<body>`, va al bersaglio indicato; per un mazzo nuovo è il selettore del mazzo | `AppDialog.vue`, `DeckDialog.vue`, `DeckBar.vue` | e2e *puts the focus on the deck selector after naming a new deck* |
| A11Y-04 | Il toast resta sempre nell'albero di accessibilità: nascosto con opacità, non con `display: none`; cambia solo il testo della regione `status` | `ToastHost.vue` | e2e *hear the toasts: their live region is in the page while idle* |
| A11Y-05 | Nuovo token `--line-field` per i bordi di campi, select, textarea e interruttori (3,02–3,61:1); `--line-hover` portato a 4,5:1 (anche la sottolineatura dei link) | `tokens.css`, `base.css`, `ToggleSwitch.vue` | `tokens.spec.ts` |
| A11Y-06 | Regole `forced-colors` con `Highlight`/`HighlightText` per scheda corrente, miniatura corrente, colori premuti, tema scelto, interruttore, carte nel piano, pulsanti non disponibili | `MatchupTabs.vue`, `PrintSheet.vue`, `ColorPicker.vue`, `ThemeSwitcher.vue`, `ToggleSwitch.vue`, `CardPicker.vue`, `base.css` | e2e *high contrast mode…*, screenshot §6 |

### Gravità media

| ID | Correzione | File | Verificata da |
|---|---|---|---|
| A11Y-07 | Le scorciatoie non agiscono con un dialogo modale o un menu aperti | `useShortcuts.ts` | e2e *leaves the page behind an open dialog alone* |
| A11Y-08 | Ogni carta ha una descrizione accessibile collegata a − e + ("1 of 2 coming in", "2 coming in, not in the deck list"); numero e "/2" visibili nascosti agli screen reader; dopo ogni modifica un solo annuncio: carta, copie, bilancio. `BalanceHint` non è più una regione live separata, che si sarebbe sovrapposta | `CardPicker.vue`, `BalanceHint.vue`, `useBalanceText.ts` | e2e *hear how many copies of a card are in the plan…* |
| A11Y-09 | Nuova regione live condivisa (`ScreenReaderAnnouncer` + `announce()`): annulla, spostamento ("Moved to position 2 of 4."), carta mostrata ("Card 3 of 4: Living End."), immagine aggiunta o tolta, testo troppo lungo, nuova versione disponibile | `useAnnouncer.ts`, `ScreenReaderAnnouncer.vue`, `useUndo.ts`, `useCardStep.ts`, `MatchupEditor.vue`, `MatPanel.vue`, `UpdatePrompt.vue` | e2e *hear the result of moves, of the arrows and of undo* |
| A11Y-10 | Barra del mazzo `<section aria-label="Deck">`, foglio di stampa `<section>` intitolato, `<div>` al posto di `<header>`/`<footer>` nel dialogo, banner di aggiornamento come regione | `DeckBar.vue`, `PrintSheet.vue`, `AppDialog.vue`, `UpdatePrompt.vue` | e2e *find every part of the page among its landmarks*, axe |
| A11Y-11 | Skip link "Skip to the matchup editor", visibile al focus; porta il focus su `<main>` senza cambiare l'indirizzo | `App.vue`, `base.css` | e2e *skips the bars and previews with the first Tab* |
| A11Y-12 | Risolto da A11Y-02: i pulsanti del tappetino restano raggiungibili anche senza matchup | `CardNavigator.vue`, `PrintSheet.vue` | axe *no matchups* |
| A11Y-13 | Nome per lato: "Add a card coming in" / "going out"; esito annunciato anche quando la carta è già al limite | `CardPicker.vue`, `en.ts` | e2e (combobox per nome) |
| A11Y-14 | Rosso del mana `#d34a2f` → `#cf492e` (4,52:1 con il bianco); test sui pip | `colors.ts`, `colors.spec.ts` | `colors.spec.ts` |
| A11Y-15 | Toast da 5 s (8 s con Annulla), in pausa sotto il puntatore o con il focus, chiusi con Esc; `scroll-padding` di 96 px in basso perché il focus non finisca sotto il toast | `useToast.ts`, `ToastHost.vue`, `useShortcuts.ts`, `base.css`, `App.vue`, `MatPanel.vue` | e2e *closes the toast with Esc* |

### Gravità bassa

| ID | Correzione |
|---|---|
| A11Y-16 | "Remove image"; i pulsanti dell'immagine in un `role="group"` etichettato |
| A11Y-17 | Anteprima: "Preview of the card for Izzet Murktide" (o "…empty card: this deck has no matchups yet") |
| A11Y-18 | Posizione letta "Card 1 of 4" invece di "1 / 4" |
| A11Y-19 | `--mute` `#665c4e` → `#5b5246` (7,04:1), scuro `#b2a99a` → `#bbb3a6` (7,05:1 sui controlli) |
| A11Y-20 | Focus dei campi: anello pieno di 2 px (bordo + 1 px) più l'alone; lo stesso per select aperte e menu aperti |
| A11Y-21 | Sottolineatura dei link a 4,5:1 (da `--line-hover`) |
| A11Y-22 | Titolo a 17 px sotto i 400 px ("SIDEBOARDING" intero a 320 px); "On the card" su una riga e interruttore che non si restringe |
| A11Y-23 | `.hint`, interruttore, riepilogo del foglio e "/2" da 13 a 14 px |
| A11Y-24 | +/− a 44×44 px (`--tap`); area dell'interruttore alta 32 px, con margini negativi, senza cambiare l'impaginazione |
| A11Y-25 | `aria-keyshortcuts` su Annulla e frecce; sezione "Keyboard shortcuts" in About & privacy |
| A11Y-26 | `lang="it"` sul nome del Garante |
| A11Y-27 | Etichetta fissa "Deck list"; il conteggio è nella descrizione del campo |
| A11Y-28 | `<h2>` "Card previews" (visivamente nascosto), che dà anche il nome alla regione |
| A11Y-29 | Testi riscritti: suggerimenti delle liste vuote, formato della lista ("Magic Online (MTGO)"), errori di immagine e copia con cosa fare |
| A11Y-30 | `useId()` per l'etichetta dei colori |
| A11Y-31 | `@media (prefers-contrast: more)` in `tokens.css`: linee e testo secondario più marcati |

## 3. Pagine e componenti modificati

L'app ha una sola pagina; sono stati toccati tutti i suoi livelli.

- **Stili condivisi:** `src/styles/tokens.css`, `src/styles/base.css`
- **Struttura:** `src/App.vue`
- **Barra del sito e dialoghi:** `AppBar.vue`, `AboutDialog.vue`, `AppDialog.vue`, `DeckDialog.vue`,
  `DeckListInput.vue`
- **Barra del mazzo:** `DeckBar.vue`
- **Tappetino e stampa:** `MatPanel.vue`, `CardNavigator.vue`, `PrintSheet.vue`
- **Editor:** `MatchupSection.vue`, `MatchupTabs.vue`, `MatchupEditor.vue`, `CardPicker.vue`,
  `ColorPicker.vue`, `BalanceHint.vue`
- **UI condivisa:** `ToastHost.vue`, `ToggleSwitch.vue`, `ThemeSwitcher.vue`, `UpdatePrompt.vue`
- **Logica:** `useShortcuts.ts`, `useToast.ts`, `src/domain/colors.ts` (`contrastRatio`, rosso
  del mana)
- **Testi:** `src/i18n/locales/en.ts`
- **Nuovi:** `ScreenReaderAnnouncer.vue`, `useAnnouncer.ts`, `useUndo.ts`, `useCardStep.ts`,
  `useBalanceText.ts`, `src/styles/__tests__/tokens.spec.ts`, `e2e/accessibility.spec.ts`
- **Documentazione:** `README.md` (sezione Accessibilità), `AGENTS.md` (regole per mantenerla),
  questa cartella
- **Dipendenze:** `@axe-core/playwright` (solo sviluppo: non entra nel bundle, quindi non cambiano
  né l'informativa privacy né `licenses.txt`)

Le modifiche non committate già presenti prima dell'audit (avviso di salvataggio nella barra del
mazzo, icona `warning`, test relativo) sono state mantenute e coperte dai nuovi test.

## 4. Risultati dei test automatici

Eseguiti alla fine, nell'ordine richiesto da `AGENTS.md`:

| Controllo | Esito |
|---|---|
| `npm run typecheck` | nessun errore |
| `npm run lint` | nessun errore |
| `npm run format:check` | tutti i file conformi |
| `npm test` | 124 test passati (17 file) |
| `npm run build` | completato |
| `npm run test:e2e` | 49 test passati (29 esistenti + 20 nuovi) |

### Cosa controllano i nuovi test

`e2e/accessibility.spec.ts` (20 test):

- **axe, regole WCAG 2.0–2.2 A/AA + best practice, nessuna disattivata** (`withTags`, nessun
  `disableRules` né `exclude`): pagina in tema chiaro e scuro, a 1280, 390 e 320 px; Settings,
  About & privacy, Edit deck, menu ⋯; interruttori spenti con toast; mazzo nuovo senza lista;
  nessun matchup; avviso di salvataggio fallito.
- **Tastiera:** skip link; focus mantenuto dopo Duplicate, Delete matchup, frecce, Move fino in
  fondo, ultimo Undo, PDF, Remove image, chiusura dell'editor di un mazzo nuovo; scorciatoie
  ignorate dietro un dialogo; Esc chiude il toast.
- **Screen reader:** descrizione delle copie sui pulsanti +/−, annunci dopo modifiche, spostamenti,
  frecce e annulla; regione live del toast presente da subito; nome dell'anteprima e posizione;
  landmark (un solo banner anche con un dialogo aperto).
- **Contrasto elevato:** sfondi diversi per scheda corrente, colore premuto, interruttore acceso,
  tema scelto con `forced-colors: active`.
- **Schermi piccoli:** niente scorrimento laterale e titolo intero a 320 px; nessun testo tagliato
  con la spaziatura WCAG 1.4.12 a 1280 e 390 px; tutti i target almeno 24×24 px.

`src/styles/__tests__/tokens.spec.ts` (15 test): legge `tokens.css` e controlla in entrambi i temi
14 coppie di colori (testo AAA, testo AA, bordi dei campi 3:1, anelli di focus 3:1), più il fatto
che `prefers-contrast: more` aumenti il contrasto di ogni token che cambia.
`src/domain/__tests__/colors.spec.ts`: `contrastRatio` su coppie note e lettere dei pip a 4,5:1.

Durante il lavoro i nuovi test hanno trovato una regressione introdotta dalle correzioni stesse:
a 320 px l'interruttore compresso faceva scorrere la pagina di lato. È stata corretta
(`flex: none`) prima della chiusura.

## 5. Contrasti modificati

| Token | Prima | Dopo | Contrasto (chiaro / scuro) |
|---|---|---|---|
| `--mute` | `#665c4e` / `#b2a99a` | `#5b5246` / `#bbb3a6` | 6,02 → 7,04 su `--bg` / 6,30 → 7,05 su `--control` |
| bordo dei campi | `--line-strong` 1,82 / 1,78 | `--line-field` `#958d7e` / `#757168` | 3,02 / 3,01 (minimo sulle superfici) |
| `--line-hover` | `#9d9382` / `#7a7266` | `#777063` / `#958e85` | 2,79 → 4,51 / 3,70 → 5,42 |
| pip R | `#d34a2f` | `#cf492e` | 4,38 → 4,52 |

## 6. Verifiche manuali effettivamente svolte

Tutte in un browser reale (Edge, Chromium), con script Playwright e screenshot esaminati a vista:

- **Percorso da tastiera completo:** ordine di tabulazione (skip link → Annulla → About →
  Settings → mazzo → Edit deck → ⋯ → frecce → PNG → miniature → PDF → schede → editor), menu con
  frecce/Home/End/Esc, dialoghi con Esc e ritorno del focus, tutte le azioni dell'editor.
- **Focus dopo ogni azione**, prima e dopo. Prima finiva su `<body>` dopo Duplicate, Delete
  matchup, Download A4 PDF, Remove image e la chiusura dell'editor di un mazzo nuovo; dopo resta
  sempre su un elemento sensato (scheda corrente, pulsante premuto, "Add image", selettore del
  mazzo).
- **Albero di accessibilità** (snapshot ARIA della pagina) prima e dopo.
- **Contrasto elevato emulato** (`forced-colors: active`): screenshot della pagina e di Settings,
  prima (stati invisibili) e dopo (stati in `Highlight`).
- **Reflow** a 320 px, telefono in orizzontale 844×390 con dialogo aperto, zoom equivalente al
  400%.
- **Spaziatura del testo** WCAG 1.4.12 a 1280 e 390 px.
- **Dimensioni dei target** di tutti i controlli visibili a 390 px.
- **Temi chiaro e scuro**, con anello di focus dei campi e skip link visibili.
- **Contrasti** di tutti i token calcolati con la formula WCAG.

## 7. Criteri WCAG 2.2 dopo gli interventi

Verificati con test automatici e controlli manuali in Chromium, senza screen reader reali (§9).

**Livello A e AA — soddisfatti:** 1.1.1, 1.3.1, 1.3.2, 1.3.3, 1.3.4, 1.4.1, 1.4.2, 1.4.3, 1.4.4,
1.4.5, 1.4.10, 1.4.11, 1.4.12, 1.4.13, 2.1.1, 2.1.2, 2.1.4, 2.2.1, 2.2.2, 2.3.1, 2.4.1, 2.4.2,
2.4.3, 2.4.4, 2.4.6, 2.4.7, 2.4.11, 2.5.1, 2.5.2, 2.5.3, 2.5.7, 2.5.8, 3.1.1, 3.1.2, 3.2.1, 3.2.2,
3.2.3, 3.2.4, 3.2.6, 3.3.1, 3.3.2, 3.3.3, 3.3.4, 3.3.7, 3.3.8, 4.1.2, 4.1.3.
**Non applicabili:** 1.2.1–1.2.5 (nessun audio o video), 1.3.5 (nessun dato personale), 2.4.5
(pagina unica), 2.5.4 (nessun input da movimento). 4.1.1 è obsoleto in WCAG 2.2.

Note: per 2.2.1 i toast non sono un limite di tempo su un compito: si fermano sotto il puntatore e
con il focus, si chiudono con Esc, e quello che offrono (Annulla) resta disponibile senza limiti
nella barra e con Ctrl+Z. Per 2.5.3 i pulsanti dei colori mostrano le lettere del mana (simboli) e
si chiamano "White", "Blue"…: scelta valutata nell'audit (§4).

**Livello AAA:**

| Criterio | Stato |
|---|---|
| 1.4.6 Contrast (Enhanced) | Parziale: testo principale e secondario a 7:1 sulle superfici principali; bronzo, verde, rosso e arancio identitari restano tra 5,3 e 6,6:1 |
| 1.4.8 Visual Presentation | Parziale: righe fino a 960 px nell'editor; nessun testo giustificato; interlinea 1,5 |
| 2.1.3 Keyboard (No Exception) | Soddisfatto |
| 2.2.3 No Timing | Non soddisfatto: i toast si chiudono da soli (ma si fermano con puntatore o focus e tutto resta disponibile altrove) |
| 2.3.3 Animation from Interactions | Soddisfatto (`prefers-reduced-motion`) |
| 2.4.8 Location | Non applicabile (pagina unica; mazzo e matchup corrente sempre indicati) |
| 2.4.10 Section Headings | Soddisfatto |
| 2.4.12 Focus Not Obscured (Enhanced) | Parziale: solo il toast, per pochi secondi, può coprire il fondo della finestra; Esc lo chiude |
| 2.4.13 Focus Appearance | Soddisfatto: anelli pieni di 2 px, oltre 3:1 su tutte le superfici |
| 2.5.5 Target Size (Enhanced) | Parziale: 44×44 px quasi ovunque; interruttori 32 px, opzioni dei select 40 px |
| 3.1.3–3.1.5 | Gergo di Magic adatto al pubblico; abbreviazioni sciolte (MTGO) |
| 3.3.5 Help | Soddisfatto: suggerimenti sotto i campi, scorciatoie in About |

## 8. Problemi ancora aperti

- **Contrasto AAA dei colori identitari** (bronzo dei pulsanti principali 5,8:1, testo bronzo 5,5:1,
  verde IN 5,3:1, rosso OUT 6,2:1, "/2" sui chip colorati 5,4–6,3:1). Portarli a 7:1 scurirebbe
  in modo visibile la palette; l'AA è ampiamente soddisfatto. Decisione da prendere sul piano del
  design.
- **Pulsante Annulla nel toast:** da tastiera non si raggiunge prima che il toast sparisca. Restano
  equivalenti sempre disponibili: Annulla nella barra e Ctrl+Z, ora indicati in About.
- **Placeholder di "Add a card" troncato a 320 px** ("Other card, e.g. 2 Dure…"): è solo un
  esempio, il nome accessibile è completo.
- **Banner di nuova versione:** verificato nel codice, non in un aggiornamento reale (servono due
  versioni pubblicate).
- **Carte esportate (PNG/PDF):** sono immagini senza testo; l'alternativa è "Copy guide as text".

## 9. Verifiche che richiedono una persona

Da fare prima di dichiarare il sito accessibile a chi usa tecnologie assistive:

1. **NVDA + Firefox e Chrome, JAWS + Chrome (Windows):** lettura degli annunci (copie e bilancio
   dopo +/−, "Moved to position…", "Card 3 of 4…", "Last change undone."), lettura dei toast,
   menu ⋯ in modalità focus, interruttori "On the card", `<select>` con `appearance:
   base-select`, descrizioni delle carte, sezione delle scorciatoie.
2. **VoiceOver su macOS (Safari) e iOS:** gli stessi punti, più `popover`, `<dialog>` e
   `field-sizing`, che Safari supporta in modo diverso; il rotore per intestazioni e landmark.
3. **TalkBack su Android:** stepper +/−, dialoghi a tutto schermo, gesti di scorrimento.
4. **Contrasto elevato reale di Windows**, temi chiaro e scuro: qui solo emulato.
5. **Controllo vocale** (Voice Access, Dragon, Voice Control): "click One more Kor Firewalker",
   "click Red", "click Add".
6. **Zoom del solo testo** di Firefox al 200% e lenti di ingrandimento di sistema.
7. **Test con utenti**, anche con disabilità cognitive, sul flusso "incolla la lista → scegli le
   carte → stampa".

## 10. Come mantenere l'accessibilità

Dopo questo intervento l'accessibilità è diventata un requisito strutturale del progetto:

- le regole vincolanti per ogni modifica sono in `AGENTS.md`, sezione *Accessibility*, e il
  modello delle pull request (`.github/pull_request_template.md`) ne ripete la checklist;
- le regressioni le fermano lint (`eslint-plugin-vuejs-accessibility`), una scansione axe alla
  fine di ogni test end-to-end, i test di accessibilità e le guardie statiche, tutti nella CI:
  l'elenco è in [`README.md`](README.md) di questa cartella;
- le eccezioni accettate stanno in un registro, nello stesso file, e richiedono il consenso del
  proprietario; nessuna regola si disattiva per far passare un test;
- ogni nuovo dialogo, pannello o stato va aggiunto alle scansioni di `e2e/accessibility.spec.ts`.
- Ripetere le verifiche del §9 a ogni cambiamento grande dell'interfaccia, e almeno una volta
  l'anno con le versioni nuove di browser e screen reader.
- Una nuova lingua (`src/i18n/locales/`) deve tradurre anche i testi letti solo dagli screen
  reader (`announce`, descrizioni, skip link), che il test delle lingue già obbliga ad avere.
