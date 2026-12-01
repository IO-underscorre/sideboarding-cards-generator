# Accessibilità

L'accessibilità è un requisito del progetto, come il type check: WCAG 2.2 livello AA per ogni
modifica, AAA dove ragionevole. Le regole vincolanti per chi cambia il codice, persone o agenti,
sono in [`AGENTS.md`](../../AGENTS.md), sezione *Accessibility*.

## Cosa c'è in questa cartella

- [`audit.md`](audit.md): l'audit di partenza (1 dicembre 2026), con i 31 problemi trovati.
- [`remediation-report.md`](remediation-report.md): le correzioni, i risultati prima e dopo, le
  verifiche che restano da fare con screen reader reali.
- questo file: i controlli automatici, il registro delle eccezioni e le verifiche manuali
  periodiche. È l'unico da tenere aggiornato.

## Controlli automatici

Bloccano ogni regressione: falliscono in locale e nella CI (`.github/workflows/ci.yml`), che
pubblica il sito solo se passano.

| Controllo | Dove | Cosa ferma |
|---|---|---|
| ESLint, `eslint-plugin-vuejs-accessibility` | `npm run lint`, `eslint.config.ts` | nei template: etichette mancanti, clic su elementi non interattivi, `tabindex` positivi, ARIA non valido, focus su elementi nascosti |
| ESLint, regole sui test | `eslint.config.ts` | axe importato fuori da `e2e/axe.ts`; scansioni ristrette (`disableRules`, `exclude`, `withRules`, `options`) |
| axe a fine di ogni test e2e | `e2e/fixtures.ts`, `e2e/axe.ts` | qualsiasi violazione WCAG A/AA o best practice nello stato in cui ogni test lascia l'app |
| Test di accessibilità | `e2e/accessibility.spec.ts` | axe su tutti gli stati, focus, annunci, contrasto elevato, reflow a 320 px, spaziatura del testo, dimensione dei target; ogni lingua con axe, a 320 px (dialoghi compresi, nessun testo che esce dai pulsanti) e con la spaziatura del testo |
| Contrasti dei temi | `src/styles/__tests__/tokens.spec.ts` | colori sotto 7:1, 4,5:1 o 3:1, secondo l'uso |
| Guardie statiche | `src/__tests__/accessibility.spec.ts` | lingua della pagina, zoom bloccato, outline del focus tolte, movimento con `prefers-reduced-motion` |

## Registro delle eccezioni

Ogni scostamento accettato da una regola o da un criterio. Aggiungerne uno richiede il consenso
del proprietario del repository e un commento nel codice che spieghi il perché.

| Dove | Regola o criterio | Perché è accettato |
|---|---|---|
| `CardPicker.vue`, clic sul nome della carta | `click-events-have-key-events`, `no-static-element-interactions` | scorciatoia per il mouse; il pulsante + fa lo stesso da tastiera e con screen reader, e un secondo tab stop per carta sarebbe solo rumore |
| `AppDialog.vue`, clic sullo sfondo | stesse regole | chiude il dialogo col mouse; da tastiera ci sono Esc e Close |
| `MenuButton.vue`, clic sul menu | `no-static-element-interactions` | delega: chiude il menu dopo un clic su una voce, che è un pulsante |
| `ToastHost.vue`, puntatore e focus | `no-static-element-interactions` | ferma il toast mentre lo si legge; non lo rende un controllo |
| `App.vue`, `.editor:focus` | outline tolta (`src/__tests__/accessibility.spec.ts`) | è la destinazione dello skip link, e del focus quando il toast si chiude e il punto da cui era arrivato non c'è più; il Tab successivo va al primo controllo, che ha il suo focus |
| Bronzo, verde IN, rosso OUT, arancio | WCAG 1.4.6 (AAA) | colori identitari tra 5,3 e 6,6:1: AA pieno, 7:1 li snaturerebbe |
| Pulsanti dei colori "W U B R G" | WCAG 2.5.3 | le lettere sono simboli del mana; il nome per esteso ("White") serve di più anche al controllo vocale |
| Toast che si chiudono da soli | WCAG 2.2.3 (AAA) | si fermano con puntatore o focus, Esc li chiude, Annulla resta nella barra e con Ctrl+Z |
| Interruttori alti 32 px, opzioni dei select 40 px | WCAG 2.5.5 (AAA) | AA pieno (24 px); 44 px cambierebbero l'impaginazione dei campi |

## Verifiche manuali

Da fare prima di pubblicare una modifica visibile dell'interfaccia, in pochi minuti:

1. **Tastiera:** tutto il percorso con Tab, Shift+Tab, Invio, Spazio, frecce ed Esc, senza mouse;
   il focus si vede sempre e non finisce mai sulla pagina.
2. **Zoom:** 200% e 400% (equivale a 320 px), in verticale e in orizzontale.
3. **Temi:** chiaro, scuro e contrasto elevato di Windows (o l'emulazione `forced-colors` degli
   strumenti per sviluppatori).
4. **Screen reader**, almeno uno: NVDA su Windows o VoiceOver su macOS/iOS. Nome di ogni nuovo
   controllo, annunci dopo le azioni, dialoghi.

Una volta l'anno, e dopo cambiamenti grandi, ripetere per intero le verifiche umane del §9 di
[`remediation-report.md`](remediation-report.md), con le versioni aggiornate di browser e screen
reader.
