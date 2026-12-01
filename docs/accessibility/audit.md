# Audit di accessibilità — Sideboarding Cards Generator

Data: 1 dicembre 2026 · Riferimento: WCAG 2.2 livello AA (requisito), AAA dove ragionevole (obiettivo) ·
Stato del codice: `main` a `1b29061`, più le modifiche non ancora committate sull'avviso di
salvataggio (barra del mazzo).

Questo documento descrive lo stato **prima** degli interventi. Le correzioni e i risultati finali
stanno in [`remediation-report.md`](remediation-report.md).

## 1. Ambito e metodo

### Cos'è il sito

Una single-page application (Vue 3 + Pinia + vue-i18n, build Vite, PWA) senza server né account.
C'è un'unica pagina, con tre livelli (barra del sito, barra del mazzo, matchup) e tre dialoghi
modali. Non ci sono route né aree autenticate: gli indirizzi `#about` e `#privacy` aprono solo il
dialogo About & privacy.

### Mappa delle aree analizzate

| Area | Componenti | Stati verificati |
|---|---|---|
| Struttura della pagina | `index.html`, `App.vue`, `main.ts` | due colonne (≥ 900 px), una colonna, 600 px, 390 px, 320 px, orizzontale 844×390 |
| Barra del sito | `AppBar.vue` | Annulla attivo e disattivo, titolo lungo e corto |
| Barra del mazzo | `DeckBar.vue`, `MenuButton.vue`, `SelectBox.vue` | mazzo di esempio, menu ⋯ aperto con mouse e tastiera, avviso di salvataggio fallito |
| Dialogo Edit deck | `DeckDialog.vue`, `DeckListInput.vue`, `AppDialog.vue` | aperto da Edit deck e da New deck, chiusura con Esc, Done, clic fuori |
| Dialogo Settings | `SettingsDialog.vue`, `ThemeSwitcher.vue`, `LocaleSwitcher.vue` | tema automatico/chiaro/scuro, import di un file non valido |
| Dialogo About & privacy | `AboutDialog.vue`, `RichText.vue` | aperto dal pulsante e da `#privacy` |
| Anteprima (tappetino) | `MatPanel.vue`, `CardCanvas.vue`, `CardNavigator.vue` | 1 di 4, mazzo senza matchup, testo troppo lungo |
| Foglio di stampa | `PrintSheet.vue` | miniature, PDF in preparazione |
| Editor dei matchup | `MatchupSection.vue`, `MatchupTabs.vue`, `MatchupEditor.vue`, `CardPicker.vue`, `ColorPicker.vue`, `BalanceHint.vue`, `ToggleSwitch.vue` | piano bilanciato e no, carte al limite, carta digitata a mano, sottotitolo e note tolti dalla carta, immagine aggiunta e tolta, nessun matchup |
| Messaggi | `ToastHost.vue`, `UpdatePrompt.vue`, avviso di salvataggio | toast semplice e con Annulla |
| Stili e temi | `tokens.css`, `base.css` | chiaro, scuro, `forced-colors: active` (emulato), `prefers-reduced-motion` |
| Contenuti | `src/i18n/locales/en.ts` | tutti i testi dell'interfaccia |

**Non verificabile in questo ambiente:** il banner "nuova versione disponibile" in un caso reale
(servono due build pubblicate una dopo l'altra: verificato solo nel codice); il comportamento con
screen reader, sintesi vocale e dispositivi reali (vedi §6).

### Strumenti

- **axe-core 4.14** tramite `@axe-core/playwright` (aggiunto come dipendenza di sviluppo), con i
  tag `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `wcag2aaa` e `best-practice`, su
  12 stati dell'app.
- **Playwright** (Edge) per le verifiche scriptate: dove finisce il focus dopo ogni azione,
  ordine di tabulazione, reflow a 320 px, spaziatura del testo WCAG 1.4.12, dimensione dei target,
  emulazione di `forced-colors`, snapshot dell'albero di accessibilità.
- **Calcolo dei contrasti** di tutti i token colore di `tokens.css`, in entrambi i temi, sulle
  superfici dove compaiono (script dedicato, formula WCAG 2.x).
- **Lettura del codice** di tutti i componenti, gli stili e i testi.

## 2. Risultati della scansione automatica iniziale

| Stato | Violazioni A/AA reali | Altre segnalazioni |
|---|---|---|
| Desktop, tema chiaro | — | `region` (barra del mazzo fuori dai landmark), contrasto AAA |
| Desktop, tema scuro | — ¹ | come sopra |
| Settings, About, Edit deck aperti | — ¹ | `landmark-banner-is-top-level` (header dentro il dialogo) |
| Menu ⋯ aperto | — ¹ | `landmark-no-duplicate-banner`, `landmark-unique` |
| Telefono 390 e 320 px | — | `region` (anche il foglio di stampa) |
| Nessun matchup | `scrollable-region-focusable` (2.1.1) | |

¹ La scansione ha riportato decine di errori `color-contrast` nel tema scuro e nei dialoghi. Sono
**falsi positivi**: colori misurati a metà di una transizione CSS (cambio tema, apertura del
dialogo). Verificati a parte calcolando i contrasti dei token: tutti i testi superano AA. Il test
definitivo aspetta la fine delle animazioni prima di misurare.

L'assenza di violazioni automatiche non dimostra l'accessibilità: quasi tutti i problemi qui sotto
sono stati trovati con le verifiche manuali e scriptate.

## 3. Problemi individuati

Gravità: **Critica** impedisce l'uso di una funzione importante · **Alta** barriera significativa
· **Media** compromette l'esperienza · **Bassa** miglioramento di qualità.

Non sono emersi problemi di gravità critica: tutte le funzioni si possono usare da tastiera e
hanno un nome accessibile. I problemi più seri riguardano la perdita del focus, i messaggi che
non arrivano agli screen reader e gli stati invisibili in modalità a contrasto elevato.

### A11Y-01 — Il focus si perde quando l'editor del matchup si ricostruisce

- **Componente:** `MatchupSection.vue` (editor con `:key="store.matchup.id"`)
- **Problema:** dopo **Duplicate**, **Delete matchup** o le frecce ← → premute mentre il focus è
  nell'editor, il focus finisce su `<body>`. Verificato: `after Duplicate: BODY`, `after Delete
  matchup: BODY`.
- **WCAG:** 2.4.3 Focus Order (A)
- **Gravità:** Alta
- **Impatto:** chi usa tastiera o screen reader perde la posizione e deve ripartire dall'inizio
  della pagina; lo screen reader non dice nulla.
- **Causa tecnica:** l'editor è indicizzato per id del matchup, quindi cambiando matchup Vue
  distrugge il pulsante che aveva il focus.
- **Soluzione:** quando il matchup mostrato cambia e il focus andrebbe perso, portarlo sulla
  scheda del matchup ora selezionato (o sul pulsante "Add the first one" se non ne restano).

### A11Y-02 — Il focus si perde quando un pulsante sparisce o si disattiva da solo

- **Componenti:** `MatchupEditor.vue` (Remove), `PrintSheet.vue` (Download A4 PDF),
  `MatchupEditor.vue` (Move earlier/later), `AppBar.vue` (Undo), `CardNavigator.vue`
- **Problema:** **Remove** (immagine) viene tolto dal DOM appena premuto; **Download A4 PDF** si
  disattiva mentre il PDF si prepara; **Move earlier/later** e **Undo** si disattivano quando
  arrivano in fondo. Verificato: `after removing the image: BODY`, `while preparing the PDF:
  BODY`.
- **WCAG:** 2.4.3 Focus Order (A), 2.4.7 Focus Visible (AA)
- **Gravità:** Alta
- **Impatto:** come A11Y-01: il punto in cui si stava lavorando sparisce.
- **Causa tecnica:** `disabled` toglie il pulsante dal focus; `v-if` lo toglie dal DOM.
- **Soluzione:** per i pulsanti che si disattivano per effetto della loro stessa azione usare
  `aria-disabled` (resta nel focus, viene letto come "non disponibile" e l'azione non fa nulla),
  come già fanno i pulsanti +/−; dopo Remove spostare il focus su "Add image".

### A11Y-03 — Chiudendo l'editor di un mazzo nuovo il focus si perde

- **Componenti:** `DeckBar.vue`, `AppDialog.vue`, `MenuButton.vue`
- **Problema:** ⋯ → **New deck** apre l'editor; alla chiusura il `<dialog>` riporta il focus
  all'elemento che lo aveva prima, cioè la voce del menu, che però è nascosta. Il focus va su
  `<body>` (verificato).
- **WCAG:** 2.4.3 Focus Order (A)
- **Gravità:** Alta
- **Causa tecnica:** il ritorno del focus nativo punta a un elemento non più visibile.
- **Soluzione:** permettere a chi apre il dialogo di indicare dove tornare; per un mazzo nuovo,
  il selettore del mazzo, che conferma il nome appena dato.

### A11Y-04 — I messaggi dei toast non vengono annunciati in modo affidabile

- **Componente:** `ToastHost.vue`
- **Problema:** la regione `role="status"` sta dentro un contenitore con `hidden`
  (`display: none`). Mentre il toast è nascosto la regione non esiste nell'albero di accessibilità
  (verificato: `checkVisibility() === false`, snapshot vuoto); quando compare, la regione e il
  testo arrivano insieme e molti screen reader non leggono nulla.
- **WCAG:** 4.1.3 Status Messages (AA)
- **Gravità:** Alta
- **Impatto:** "Deck deleted", "Deck imported", "Invalid file", "Guide copied", "Couldn't create
  the PDF" e gli altri messaggi possono non arrivare mai a chi non vede lo schermo.
- **Causa tecnica:** una live region deve essere presente, anche vuota, prima che il suo
  contenuto cambi.
- **Soluzione:** tenere il toast sempre nell'albero (nascosto visivamente, senza `display: none`)
  e cambiarne solo il testo.

### A11Y-05 — Bordi dei campi poco contrastati

- **Componenti:** `base.css` (input, select, textarea), `ToggleSwitch.vue`
- **Problema:** il bordo `--line-strong` ha un contrasto di 1,82:1 sullo sfondo e 1,95:1 sul campo
  (tema scuro 1,78–2,13:1). Per un campo di testo il bordo è ciò che lo rende riconoscibile.
- **WCAG:** 1.4.11 Non-text Contrast (AA) — richiesto 3:1
- **Gravità:** Alta
- **Impatto:** chi vede poco fatica a capire dove sono i campi (nome dell'avversario, note, lista
  del mazzo, aggiungi carta) e lo stato "spento" dell'interruttore.
- **Soluzione:** un token dedicato ai bordi dei campi (`--line-field`) a 3:1, senza appesantire
  pulsanti e chip, che hanno già un testo che li identifica; hover ancora più marcato.

### A11Y-06 — Stati invisibili in modalità a contrasto elevato (forced colors)

- **Componenti:** `ThemeSwitcher.vue`, `MatchupTabs.vue`, `PrintSheet.vue`, `ColorPicker.vue`,
  `ToggleSwitch.vue`, `CardPicker.vue`
- **Problema:** con `forced-colors: active` (contrasto elevato di Windows) il tema scelto, la scheda
  del matchup corrente, la miniatura corrente, i colori premuti e la posizione dell'interruttore
  "On the card" non si distinguono più. Verificato con l'emulazione: tutti i pulsanti dei colori
  identici, il pallino dell'interruttore sparisce.
- **WCAG:** 1.4.1 Use of Color, 1.4.11 Non-text Contrast (nel contesto delle impostazioni
  dell'utente); best practice Inclusive Design
- **Gravità:** Alta per chi usa il contrasto elevato: non si sa se le note verranno stampate né
  quale matchup si sta modificando.
- **Causa tecnica:** gli stati sono resi con sfondi, `box-shadow` e colori del bordo, che il browser
  sostituisce con i colori di sistema.
- **Soluzione:** regole `@media (forced-colors: active)` che usano i colori di sistema
  `Highlight`/`HighlightText` per gli stati selezionati, premuti e attivi.

### A11Y-07 — Le scorciatoie agiscono dietro i dialoghi aperti

- **Componente:** `useShortcuts.ts`
- **Problema:** con un dialogo aperto, ← → cambiano la carta sotto il dialogo e Ctrl+Z annulla
  modifiche che non si vedono. Verificato: freccia → in About & privacy → la carta passa da Izzet
  Murktide a Hammer Time.
- **WCAG:** 3.2 Predictable (comportamento inatteso; nessun criterio specifico violato)
- **Gravità:** Media
- **Soluzione:** ignorare le scorciatoie mentre è aperto un dialogo modale, e le frecce dentro un
  menu.

### A11Y-08 — Il numero di copie non è collegato ai pulsanti +/−

- **Componente:** `CardPicker.vue`
- **Problema:** passando con Tab si sente solo "One more Kor Firewalker, pulsante": il numero di
  copie scelte (`<b>`) non è associato ai pulsanti; "/2" (copie nella lista) viene letto "slash
  2"; le carte digitate a mano non dicono di essere fuori dalla lista. Dopo la pressione si sente
  solo il bilancio complessivo.
- **WCAG:** 1.3.1 Info and Relationships (A), 4.1.3 Status Messages (AA)
- **Gravità:** Media
- **Impatto:** è l'interazione principale dell'app: con lo screen reader non si sa quante copie di
  una carta sono nel piano senza esplorare il testo.
- **Soluzione:** una descrizione accessibile per ogni carta ("1 of 2 coming in", "2 coming in, not
  in the deck list") collegata ai pulsanti; dopo ogni modifica un solo annuncio con carta, copie e
  bilancio.

### A11Y-09 — Cambiamenti di stato non annunciati

- **Componenti:** `AppBar.vue` (Undo), `MatchupEditor.vue` (Move), `CardNavigator.vue` e frecce
  (carta precedente/successiva), `MatPanel.vue` (avviso testo troppo lungo), `UpdatePrompt.vue`
- **Problema:** Undo, spostamento di un matchup, cambio di carta con le frecce e comparsa
  dell'avviso "Very long text" non producono alcun messaggio per gli screen reader. Il banner di
  aggiornamento usa `role="status"` ma viene inserito già pieno, quindi di solito non viene letto.
- **WCAG:** 4.1.3 Status Messages (AA)
- **Gravità:** Media
- **Soluzione:** una sola regione live nascosta (`role="status"`), sempre presente, e una funzione
  `announce()` per questi eventi.

### A11Y-10 — Contenuti fuori dai landmark e landmark sbagliati nei dialoghi

- **Componenti:** `DeckBar.vue`, `PrintSheet.vue`, `AppDialog.vue`
- **Problema:** la barra del mazzo (e su telefono il foglio di stampa) non sta in nessun landmark;
  `<header>` e `<footer>` dentro il dialogo diventano un secondo "banner" e un "contentinfo".
- **WCAG:** 1.3.1 Info and Relationships (A); axe `region`, `landmark-*`
- **Gravità:** Media
- **Soluzione:** barra del mazzo e foglio di stampa come `<section>` con nome; `<div>` al posto di
  header/footer nel dialogo.

### A11Y-11 — Manca uno skip link

- **Componente:** `App.vue`
- **Problema:** prima dell'editor ci sono da 12 a 16 tab stop (barra del sito, del mazzo,
  anteprima, una miniatura per carta, PDF). Verificato con l'ordine di tabulazione.
- **WCAG:** 2.4.1 Bypass Blocks (A) — soddisfatto in senso stretto dai landmark, ma solo per chi usa
  tecnologie assistive
- **Gravità:** Media
- **Soluzione:** link "Skip to the matchup editor", visibile al focus, come primo elemento.

### A11Y-12 — Il tappetino scorre ma non si raggiunge da tastiera senza matchup

- **Componente:** `MatPanel.vue`
- **Problema:** con un mazzo senza matchup tutti i controlli del tappetino sono `disabled`; la
  colonna scorre ma non contiene nulla di focalizzabile.
- **WCAG:** 2.1.1 Keyboard (A); axe `scrollable-region-focusable`
- **Gravità:** Media
- **Soluzione:** risolto con `aria-disabled` (A11Y-02): i pulsanti restano raggiungibili.

### A11Y-13 — Campi "Add a card" con lo stesso nome e senza etichetta visibile

- **Componente:** `CardPicker.vue`
- **Problema:** due combobox "Add a card" e due pulsanti "Add" con lo stesso nome; l'unica
  etichetta visibile è il placeholder, che sparisce mentre si scrive.
- **WCAG:** 2.4.6 Headings and Labels (AA), 3.3.2 Labels or Instructions (A)
- **Gravità:** Media
- **Soluzione:** nome accessibile che dice il lato ("Add a card coming in" / "going out"); un
  annuncio del risultato dopo l'invio, anche quando la carta è già al limite.

### A11Y-14 — "R" bianca sul rosso premuto: 4,38:1

- **Componente:** `ColorPicker.vue` (`PIP_COLORS` in `src/domain/colors.ts`)
- **Problema:** la lettera R (16 px, grassetto) sul pulsante rosso premuto ha 4,38:1. G è a 4,57:1.
- **WCAG:** 1.4.3 Contrast (Minimum) (AA)
- **Gravità:** Media
- **Soluzione:** scurire impercettibilmente il rosso (`#d34a2f` → `#cf492e`, 4,52:1) e aggiungere
  il controllo dei pip ai test sui colori.

### A11Y-15 — Toast a tempo, non sospendibili, possono coprire il focus

- **Componenti:** `useToast.ts`, `ToastHost.vue`, `UpdatePrompt.vue`
- **Problema:** il toast sparisce dopo 2,8 s (6 s se offre Annulla), non si ferma sotto il
  puntatore o al focus, non si chiude con Esc; fisso in basso, può coprire l'elemento con il
  focus. Il pulsante Annulla nel toast è in fondo al DOM: da tastiera non si raggiunge in tempo
  (Annulla nella barra e Ctrl+Z restano disponibili).
- **WCAG:** 2.2.1 Timing Adjustable (A), 2.4.11 Focus Not Obscured (AA)
- **Gravità:** Media
- **Soluzione:** durate più lunghe (5 s e 8 s), pausa con puntatore o focus sul toast, chiusura
  con Esc, `scroll-padding` per non far finire il focus sotto il toast.

### A11Y-16 — "Remove" ambiguo, etichetta dell'immagine non collegata

- **Componente:** `MatchupEditor.vue`
- **Problema:** "Remove" non dice cosa toglie; "Card image (optional)" è un `<span>` non collegato
  ai pulsanti.
- **WCAG:** 2.4.6 Headings and Labels (AA), 1.3.1 (A)
- **Gravità:** Bassa
- **Soluzione:** "Remove image" e un `role="group"` etichettato.

### A11Y-17 — Alternativa testuale dell'anteprima generica

- **Componente:** `MatPanel.vue` / `CardCanvas.vue`
- **Problema:** "Preview of the selected card" non dice quale carta. Il contenuto è comunque
  disponibile nell'editor, e come testo con "Copy guide as text".
- **WCAG:** 1.1.1 Non-text Content (A)
- **Gravità:** Bassa
- **Soluzione:** "Preview of the card for Izzet Murktide".

### A11Y-18 — Posizione "1 / 4" letta come "1 slash 4"

- **Componente:** `CardNavigator.vue` · **Gravità:** Bassa · **WCAG:** 1.3.1
- **Soluzione:** testo per screen reader "Card 1 of 4".

### A11Y-19 — Testo secondario sotto 7:1 (AAA)

- **Componente:** `tokens.css` (`--mute`: etichette dei campi, suggerimenti, conteggi)
- **Problema:** 6,02:1 sullo sfondo chiaro, 6,30:1 sui controlli scuri. AA è soddisfatto.
- **WCAG:** 1.4.6 Contrast (Enhanced) (AAA)
- **Gravità:** Bassa
- **Soluzione:** `#665c4e` → `#5b5246` (chiaro), `#b2a99a` → `#bbb3a6` (scuro): 7:1 su sfondo, campi
  e controlli, senza perdere la gerarchia rispetto al testo principale.

### A11Y-20 — Indicatore di focus dei campi sottile

- **Componente:** `base.css` · **WCAG:** 2.4.13 Focus Appearance (AAA) · **Gravità:** Bassa
- **Problema:** bordo dorato di 1 px più un alone semitrasparente (contrasto dell'alone circa
  1,3:1).
- **Soluzione:** anello pieno di 2 px (bordo + 1 px di ombra) più l'alone.

### A11Y-21 — Sottolineatura dei link a 2,8:1

- **Componente:** `base.css` · **Gravità:** Bassa · **WCAG:** 1.4.1 (soddisfatto, i link sono
  sottolineati)
- **Problema:** la sottolineatura, unico segnale visivo dei link nel testo, è molto chiara.
- **Soluzione:** viene dal token `--line-hover`, portato a 4,5:1 (vedi A11Y-05).

### A11Y-22 — Reflow a 320 px: titolo troncato, interruttore su tre righe

- **Componenti:** `AppBar.vue`, `ToggleSwitch.vue` · **WCAG:** 1.4.10 Reflow (AA, qualità) ·
  **Gravità:** Bassa
- **Problema:** "Sideboard…" troncato con i puntini; "On / the / card" su tre righe.
- **Soluzione:** titolo un po' più piccolo sotto i 400 px; testo dell'interruttore su una riga.

### A11Y-23 — Testi da 13 px

- **Componenti:** `.hint`, interruttore, riepilogo del foglio, copie nella lista ·
  **Gravità:** Bassa (leggibilità)
- **Soluzione:** 14 px.

### A11Y-24 — Target piccoli

- **Componenti:** `CardPicker.vue` (+/− da 40×40 px), `ToggleSwitch.vue` (alto 20 px)
- **WCAG:** 2.5.8 Target Size (Minimum) (AA, soddisfatto: l'interruttore per l'eccezione della
  spaziatura), 2.5.5 Target Size (Enhanced) (AAA)
- **Gravità:** Bassa
- **Soluzione:** +/− a 44×44 (il token `--tap`); area cliccabile dell'interruttore a 32 px di
  altezza senza cambiare l'impaginazione.

### A11Y-25 — Scorciatoie da tastiera non documentate

- **Componenti:** `AppBar.vue`, `CardNavigator.vue`, About & privacy · **Gravità:** Bassa
- **Problema:** Ctrl+Z e ← → esistono ma non sono indicati da nessuna parte.
- **Soluzione:** `aria-keyshortcuts` sui pulsanti e una sezione "Keyboard shortcuts" in About.

### A11Y-26 — Nome italiano senza `lang`

- **Componente:** `AboutDialog.vue` ("Garante per la protezione dei dati personali") ·
  **WCAG:** 3.1.2 Language of Parts (AA; i nomi propri sono esenti) · **Gravità:** Bassa
- **Soluzione:** `lang="it"` sul link, per la pronuncia corretta della sintesi vocale.

### A11Y-27 — Riepilogo della lista dentro l'etichetta

- **Componente:** `DeckListInput.vue` · **Gravità:** Bassa · **WCAG:** 2.4.6
- **Problema:** il nome del campo cambia mentre si scrive ("Deck list 60 main · 15 side").
- **Soluzione:** etichetta fissa "Deck list"; il riepilogo diventa parte della descrizione.

### A11Y-28 — Il tappetino non ha un'intestazione

- **Componente:** `MatPanel.vue` · **WCAG:** 2.4.10 Section Headings (AAA) · **Gravità:** Bassa
- **Problema:** navigando per intestazioni si salta dal titolo al foglio di stampa.
- **Soluzione:** `<h2>` "Card previews" (visivamente nascosto) che dà anche il nome alla regione.

### A11Y-29 — Testi poco chiari o legati al dispositivo

- **Componente:** `en.ts` · **WCAG:** 1.3.3 Sensory Characteristics (A), 3.1.4 Abbreviations
  (AAA), 3.3.2 · **Gravità:** Bassa
- **Problema:** "pick cards with a tap", "type them below" (dà per scontati il tocco e la posizione);
  "MTGO" non spiegato; "Can't read this image" e "Couldn't copy the guide" non dicono cosa fare.
- **Soluzione:** testi riscritti mantenendo tono e significato; "Magic Online (MTGO)".

### A11Y-30 — Id scritti a mano

- **Componenti:** `MatchupEditor.vue` (`matchup-colors`) · **Gravità:** Bassa (robustezza)
- **Soluzione:** `useId()`, come nel resto del codice.

### A11Y-31 — Nessun supporto a `prefers-contrast: more`

- **Componente:** `tokens.css` · **Gravità:** Bassa (Inclusive Design)
- **Soluzione:** linee e testo secondario più marcati per chi chiede più contrasto al sistema.

## 4. Valutati e lasciati come sono

| Aspetto | Valutazione |
|---|---|
| Il selettore del mazzo cambia il contenuto al `change` (3.2.2) | È un cambio di contenuto, non di contesto: il focus resta sul selettore ed è lo scopo dichiarato del controllo. |
| Menu ⋯ senza `role="menu"` | Schema "disclosure" con pulsanti, più frecce, Home/End ed Esc: robusto e prevedibile; un `role="menu"` imporrebbe una semantica più fragile. |
| Pulsanti colore "W U B R G" con nome "White", "Blue"… (2.5.3) | Le lettere sono simboli del mana; il nome per esteso è più utile anche per il controllo vocale. |
| Clic sul nome della carta per aggiungere una copia | Scorciatoia per il mouse; da tastiera e con screen reader c'è il pulsante "One more …". |
| Eliminazioni senza conferma (3.3.4) | Sono reversibili: toast con Annulla, Annulla nella barra, Ctrl+Z (80 passi). |
| Carte esportate come PNG/PDF | Sono immagini da stampare; l'equivalente testuale è "Copy guide as text" e l'editor stesso. |
| `autocomplete="off"` (1.3.5) | Nessun campo raccoglie dati personali: il criterio non si applica. |
| Colori delle carte disegnate | Fissi per la stampa, già coperti da `src/domain/__tests__/colors.spec.ts` (AA). |
| Movimento | Nessun autoplay, carosello o lampeggiamento; transizioni brevi, azzerate con `prefers-reduced-motion`. |
| Testi con spaziatura WCAG 1.4.12 | Nessun testo tagliato a 1280 e 390 px (verificato con lo stile di override). |
| Orientamento | Nessun blocco; verificato 844×390 anche con dialogo aperto. |

## 5. Stato dei criteri WCAG 2.2 prima degli interventi

**A e AA.** Non conformi: 1.3.1 (A11Y-08, A11Y-10), 1.4.3 (A11Y-14), 1.4.11 (A11Y-05), 2.1.1
(A11Y-12), 2.2.1 (A11Y-15, parziale), 2.4.3 (A11Y-01/02/03), 2.4.11 (A11Y-15, parziale), 4.1.3
(A11Y-04, A11Y-08, A11Y-09). Conformi: 1.1.1 (migliorabile), 1.3.2, 1.3.3 (migliorabile), 1.3.4,
1.4.1, 1.4.2, 1.4.4, 1.4.5, 1.4.10, 1.4.12, 1.4.13, 2.1.2, 2.1.4, 2.2.2, 2.3.1, 2.4.1 (tramite
landmark), 2.4.2, 2.4.4, 2.4.5 (non applicabile: pagina unica), 2.4.6 (migliorabile), 2.4.7,
2.5.1, 2.5.2, 2.5.3, 2.5.4, 2.5.7, 2.5.8, 3.1.1, 3.1.2, 3.2.1–3.2.4, 3.2.6, 3.3.1, 3.3.2
(migliorabile), 3.3.3, 3.3.4, 3.3.7, 3.3.8, 4.1.2. Non applicabili: 1.2.x (nessun audio o video),
1.3.5 (nessun dato personale), 2.5.4 (nessun input da movimento).

**AAA valutati.** 1.4.6 (non conforme: A11Y-19), 1.4.8 (righe fino a 960 px nell'editor:
parziale), 2.1.3 (conforme), 2.2.3 (toast a tempo: vedi A11Y-15), 2.3.3 (conforme), 2.4.10
(A11Y-28), 2.4.12 (conforme: niente elementi fissi sopra il contenuto, salvo il toast), 2.4.13
(A11Y-20), 2.5.5 (A11Y-24), 3.1.3–3.1.5 (gergo di Magic adatto al pubblico; A11Y-29), 3.3.5
(suggerimenti presenti), 3.3.9 (non applicabile).

## 6. Verifiche che richiedono una persona e strumenti reali

Queste verifiche non si possono fare in modo affidabile in questo ambiente e vanno eseguite da
una persona:

- **Screen reader:** NVDA + Firefox/Chrome e JAWS + Chrome su Windows, VoiceOver su macOS
  (Safari) e iOS, TalkBack su Android. Da verificare soprattutto: lettura dei toast e degli
  annunci, menu ⋯, `<select>` con `appearance: base-select`, dialoghi, interruttori, pulsanti +/−.
- **Contrasto elevato di Windows reale** (qui solo emulato con `forced-colors: active`).
- **Controllo vocale** (Dragon, Voice Access di Windows/Android, Voice Control di iOS).
- **Zoom del solo testo** di Firefox al 200% e ingrandimento di sistema (Lente di Windows, Zoom di
  macOS).
- **Dispositivi touch reali**, con e senza tastiera esterna.
- **Safari**: supporto di `popover`, `<dialog>`, `field-sizing` e `:open`.
