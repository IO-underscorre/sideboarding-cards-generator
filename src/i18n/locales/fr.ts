import type { MessageSchema } from '../schema'

/**
 * French messages, translated from `en.ts`, which documents each key, for French-speaking Magic
 * players: see "Translations" in CONTRIBUTING.md and the glossary in `src/i18n/README.md`. A
 * no-break space (`\u00a0`) goes before : ; ! ? and inside « », as French typography wants.
 */
const fr: MessageSchema = {
  app: {
    title: 'Sideboarding Cards Generator',
    shortTitle: 'Sideboarding',
    skip: 'Aller à l’éditeur de matchups',
    undo: 'Annuler',
    undone: 'Dernière modification annulée.',
    about: 'À propos et confidentialité',
    settings: 'Paramètres',
    close: 'Fermer',
    info: 'Ce que font les choix de «\u00a0{field}\u00a0»',
    moreInfo: 'En savoir plus sur «\u00a0{field}\u00a0»',
    chosen: 'votre choix',
  },

  settings: {
    title: 'Paramètres',
    language: 'Langue',
    app: 'Application',
    installHint: 'Ouvrez-la depuis l’écran d’accueil ou le bureau, même hors ligne.',
    install: 'Installer l’application',
    data: 'Vos decks',
    dataHint:
      'Enregistrés automatiquement, uniquement dans ce navigateur. Une sauvegarde réunit tous les decks et leurs images dans un seul fichier\u00a0: gardez-en une copie, ou servez-vous-en pour les passer sur un autre appareil ou navigateur.',
    export: 'Exporter une sauvegarde',
    import: 'Importer une sauvegarde',
  },

  theme: {
    label: 'Thème',
    auto: 'Automatique',
    light: 'Clair',
    dark: 'Sombre',
    hint: 'Automatique suit le réglage clair ou sombre de votre système ou de votre navigateur.',
  },

  mat: {
    label: 'Aperçus des cartes',
    preview: 'Aperçu de la carte\u00a0: {name}',
    previewSplit: 'Aperçu de la carte partagée\u00a0: {first} et {second}',
    previewEmpty: 'Aperçu d’une carte vide\u00a0: ce deck n’a pas encore de matchup',
    previous: 'Carte précédente',
    next: 'Carte suivante',
    position: '{current} / {total}',
    positionLong: 'Carte {current} sur {total}',
    shown: 'Carte {current} sur {total}\u00a0: {name}.',
    positionFace: 'Carte {current} sur {total}, {side}',
    shownFace: 'Carte {current} sur {total}, {side}\u00a0: {name}.',
    sides: {
      front: 'recto',
      back: 'verso',
      left: 'moitié gauche',
      right: 'moitié droite',
    },
    downloadPng: 'Télécharger le PNG',
    flip: 'Retourner la carte',
    overflow: 'Texte très long\u00a0: raccourcissez les notes pour l’imprimer plus grand.',
    overflowSplit:
      'Texte très long pour une demi-carte\u00a0: faites-en une carte recto verso pour l’imprimer plus grand.',
  },

  sheet: {
    title: 'Planche d’impression',
    cards: 'aucune carte | {n} carte | {n} cartes',
    sheets: 'aucune feuille | {n} feuille | {n} feuilles',
    thumb: 'Carte {index}\u00a0: {name}',
    thumbFace: 'Carte {index}, {side}\u00a0: {name}',
    thumbSplit: 'Carte partagée {index}\u00a0: {first} et {second}',
    untitled: 'sans nom',
    paper: 'Format du papier',
    papers: {
      a4: 'A4 (210 × 297 mm)',
      a3: 'A3 (297 × 420 mm)',
      a5: 'A5 (148 × 210 mm)',
      letter: 'Lettre US (216 × 279 mm)',
      legal: 'Légal US (216 × 356 mm)',
      tabloid: 'Tabloïd (279 × 432 mm)',
      card: 'Une carte par page (63 × 88 mm)',
    },
    perSheet: 'Cartes par feuille',
    guides: 'Repères de coupe',
    guideKinds: {
      marks: 'Traits de coupe',
      lines: 'Lignes jusqu’au bord',
      outlines: 'Contour des cartes',
      none: 'Aucun',
    },
    index: 'Carte sommaire',
    indexKinds: {
      off: 'Aucune',
      on: 'En tête du PDF',
    },
    indexHints: {
      off: 'Le PDF commence par le premier matchup.',
      on: 'Une carte avant toutes les autres, qui liste tous les matchups avec leur numéro.',
    },
    downloadPdf: 'Télécharger le PDF',
    preparing: 'Préparation du PDF…',
    hint: 'Cartes en taille réelle\u00a0: imprimez à 100\u00a0% (et non «\u00a0ajuster à la page\u00a0») et découpez le long des repères.',
    hintNoGuides:
      'Cartes en taille réelle\u00a0: imprimez à 100\u00a0% (et non «\u00a0ajuster à la page\u00a0»).',
    hintCard:
      'Chaque carte sur sa propre page, en taille réelle et sans marges\u00a0: pour un imprimeur ou une imprimante à cartes.',
    hintDuplexLong: 'Imprimez en recto verso, retournement sur le bord long.',
    hintDuplexShort: 'Imprimez en recto verso, retournement sur le bord court.',
    options: 'Options d’impression',
    what: 'Quoi imprimer',
    how: 'Comment imprimer',
    done: 'Terminé',
    perSheetShort: '{n} par feuille',
    paperHint:
      'Le papier de votre imprimante. Une carte par page, c’est pour un imprimeur ou une imprimante à cartes.',
    perSheetHint: 'Moins de cartes que la feuille n’en contient restent groupées au centre.',
    perSheetCard: 'Avec Une carte par page, chaque page n’en porte qu’une.',
    guidesCard:
      'Avec Une carte par page, la page est la carte\u00a0: elle n’a pas de marges pour des repères.',
    paperFits: 'Jusqu’à {n} carte par feuille. | Jusqu’à {n} cartes par feuille.',
    guideHints: {
      marks:
        'De petits traits hors des cartes, dans l’alignement de leurs bords, comme chez les imprimeurs.',
      lines: 'Des lignes de chaque bord de carte jusqu’au bord du papier, pour un massicot.',
      outlines: 'Un trait fin autour de chaque carte, pour découper aux ciseaux.',
      none: 'Rien\u00a0: pour une machine de découpe, ou si vous mesurez vous-même.',
    },
    backs: 'Cartes recto verso',
    backKinds: {
      beside: 'Verso à côté du recto',
      fold: 'Recto et verso joints, à plier',
      duplex: 'Verso de l’autre côté de la feuille',
    },
    backHints: {
      beside: 'Découpez-les et mettez-les dos à dos dans la même pochette.',
      fold: 'Découpez chaque paire d’un seul tenant et pliez-la vers l’arrière sur les pointillés\u00a0: recto et verso restent ensemble. Elles ont leurs propres pages.',
      duplex:
        'Imprimez en recto verso\u00a0: chaque verso tombe derrière son recto, et les cartes simples ont un verso blanc.',
    },
    offset: 'Décaler les versos',
    offsetHint:
      'Si les versos ne tombent pas pile derrière leurs rectos, imprimez une feuille, mesurez l’écart et décalez-les d’autant. Les nombres négatifs les décalent vers la gauche ou vers le haut.',
    offsetX: 'Vers la droite (mm)',
    offsetY: 'Vers le bas (mm)',
    preview: 'Aperçu de la page {page} sur {pages}',
    previewBack: 'Aperçu de la page {page} sur {pages}, le verso de la feuille',
    previousPage: 'Page précédente',
    nextPage: 'Page suivante',
    page: '{page} / {pages}',
    pageLong: 'Page {page} sur {pages}',
  },

  deck: {
    select: 'Deck',
    edit: 'Modifier le deck',
    more: 'Autres actions sur le deck',
    done: 'Terminé',
    region: 'Deck',
    sample:
      'Exemple\u00a0: un deck Boros Burn en Modern avec sept matchups, dont une carte recto verso et une carte partagée. Dès que vous créez ou importez votre propre deck, il prend la place de l’exemple.',
    sampleSteps: {
      deck: 'Nouveau deck\u00a0: donnez-lui un nom et collez sa liste.',
      plan: 'Ajoutez un matchup par adversaire\u00a0: les cartes qui entrent et qui sortent. Pour des plans différents on the play et on the draw, ajoutez une deuxième face.',
      print: 'Téléchargez le PDF, imprimez-le en taille réelle et découpez les cartes.',
    },
    saveError:
      'Non enregistré\u00a0: ce navigateur n’autorise pas le site à stocker des données (dans une fenêtre de navigation privée, par exemple). Exportez une sauvegarde depuis les Paramètres pour ne pas perdre vos decks.',
    name: 'Nom du deck',
    border: 'Bordure',
    borders: {
      black: 'Noire',
      white: 'Blanche',
      silver: 'Argentée',
    },
    list: 'Liste du deck',
    listSummary: '{main} main · {side} side',
    listEmpty: 'vide',
    listPlaceholder: 'Deck\n4 Lightning Bolt\n...\n\nSideboard\n2 Rest in Peace',
    listHint:
      'Une carte par ligne, comme les exportent Arena et Magic Online (MTGO)\u00a0: «\u00a04 Lightning Bolt\u00a0». Mettez «\u00a0Sideboard\u00a0», ou une ligne vide, avant le sideboard. Les cartes apparaissent ensuite dans chaque matchup.',
    listInfo: {
      formats:
        'Collez la liste telle qu’Arena ou Magic Online (MTGO) l’exportent\u00a0; les sites comme Moxfield et MTGGoldfish l’exportent aussi ainsi. Les codes d’extension et numéros de collection, comme «\u00a0(MH2) 123\u00a0», sont ignorés.',
      sideboard:
        'Le sideboard commence après une ligne «\u00a0Sideboard\u00a0» ou une ligne vide\u00a0; une ligne qui commence par «\u00a0SB:\u00a0» y va où qu’elle soit.',
      changes:
        'Modifiez la liste quand vous voulez\u00a0: chaque matchup affiche les nouvelles cartes, et les plans gardent les leurs, même celles qui ne sont plus dans la liste.',
    },
    untitled: 'Sans nom',
    defaultName: 'Nouveau deck',
    actions: {
      create: 'Nouveau deck',
      copyGuide: 'Copier le guide en texte',
      delete: 'Supprimer le deck',
    },
  },

  matchup: {
    heading: 'Matchups',
    add: 'Matchup',
    addLabel: 'Ajouter un matchup',
    untitled: 'Sans nom',
    empty: 'Aucun matchup dans ce deck.',
    addFirst: 'Ajouter le premier',
    opponent: 'Adversaire',
    opponentPlaceholder: 'par ex. Izzet Murktide',
    subtitle: 'Sous-titre',
    subtitlePlaceholder: 'par ex. on the play',
    subtitleInfo:
      'Une ligne sous le titre, par exemple on the play ou on the draw, ou la version du deck que vous affrontez. Laissée vide, la carte affiche «\u00a0{example}\u00a0». Avec Sur la carte désactivé, la carte n’en a pas et le plan prend sa place.',
    colors: 'Couleurs de l’adversaire',
    colorNames: {
      W: 'Blanc',
      U: 'Bleu',
      B: 'Noir',
      R: 'Rouge',
      G: 'Vert',
    },
    ins: 'Entrent',
    outs: 'Sortent',
    /** French counts zero in the singular: "0 carte". */
    cardCount: '{n} carte | {n} carte | {n} cartes',
    oneLess: 'Un exemplaire de {card} en moins',
    oneMore: 'Un exemplaire de {card} en plus',
    count: {
      ins: '{n} sur {owned} en entrée',
      outs: '{n} sur {owned} en sortie',
      insTyped: '{n} en entrée, absente de la liste du deck',
      outsTyped: '{n} en sortie, absente de la liste du deck',
    },
    changed: '{card}\u00a0: {count}. {balance}',
    cardExample: 'par ex. 2 Duress',
    addCard: {
      ins: 'Ajouter une carte qui entre',
      outs: 'Ajouter une carte qui sort',
    },
    addButton: 'Ajouter',
    insEmpty:
      'Les cartes de votre sideboard apparaissent ici dès que vous collez votre liste dans Modifier le deck. En attendant, saisissez-les dans «\u00a0Ajouter une carte qui entre\u00a0».',
    outsEmpty:
      'Les cartes de votre main deck apparaissent ici dès que vous collez votre liste dans Modifier le deck.',
    balance: {
      empty: 'Aucun changement pour l’instant.',
      balanced: 'Équilibré\u00a0: {ins} en entrée, {outs} en sortie.',
      tooManyIn: '{ins} en entrée, {outs} en sortie\u00a0: sortez-en encore {diff}.',
      tooManyOut: '{outs} en sortie, {ins} en entrée\u00a0: faites-en entrer encore {diff}.',
    },
    notes: 'Notes',
    notesPlaceholder: 'par ex. on the play, on the draw, cartes à surveiller',
    onCard: 'Sur la carte',
    subtitleOffCard: 'Non imprimé\u00a0: il reste ici et dans le guide en texte.',
    notesOffCard: 'Non imprimées\u00a0: elles restent ici et dans le guide en texte.',
    notesOffSplit:
      'Non imprimées sur une carte partagée\u00a0: elles restent ici et dans le guide en texte.',
    notesInfo:
      'Imprimées sous le plan, en italique\u00a0: ce qu’il faut retenir pendant la partie. Avec Sur la carte désactivé, elles restent ici et dans le guide en texte (Copier le guide en texte, parmi les actions du deck), et le plan prend leur place, son texte peut donc être plus grand.',
    notesInfoSplit:
      'Une carte partagée n’a pas de place pour les notes\u00a0: elles restent ici et dans le guide en texte (Copier le guide en texte, parmi les actions du deck). Pour les imprimer, faites-en une carte recto verso.',
    image: 'Image de la carte (facultative)',
    addImage: 'Ajouter une image',
    changeImage: 'Changer l’image',
    removeImage: 'Retirer l’image',
    imageAdded: 'Image ajoutée à la carte.',
    imageChanged: 'Image de la carte changée.',
    imageRemoved: 'Image retirée de la carte.',
    moveUp: 'Déplacer avant',
    moveDown: 'Déplacer après',
    moved: 'Déplacé en position {position} sur {total}.',
    duplicate: 'Dupliquer',
    delete: 'Supprimer le matchup',
    copyName: '{name} (copie)',
    copyFallback: 'Matchup',
    pair: {
      add: 'Ajouter une deuxième face',
      title: 'Ajouter une deuxième face',
      intro:
        'Ce matchup et celui que vous choisissez sont imprimés sur une seule carte, un sur chaque face.',
      layout: 'Type de carte',
      layouts: {
        dfc: 'Carte recto verso',
        split: 'Carte partagée',
      },
      layoutHints: {
        dfc: 'Une face au recto, l’autre au verso.',
        split:
          'Les deux faces au recto, côte à côte et plus petites\u00a0: seulement le titre, le sous-titre et les cartes qui entrent et sortent.',
      },
      layoutInfo: {
        dfc: 'Chaque face est une carte entière, notes et image comprises. Dans les options d’impression, vous choisissez où va le verso\u00a0: à côté du recto, attaché à lui pour le plier, ou de l’autre côté de la feuille. Recto et verso vont ensuite dans une seule pochette.',
        split:
          'Comme les cartes partagées de Magic\u00a0: chaque moitié est une carte réduite et tournée d’un quart de tour. Une seule carte à imprimer et découper, rien à mettre dos à dos\u00a0; les notes restent dans l’app et dans le guide en texte.',
      },
      source: 'Deuxième face',
      copy: 'Une copie de ce matchup',
      copyHint:
        'Vous ne changez ensuite que ce qui diffère, par exemple on the play et on the draw.',
      empty: 'Un matchup vide',
      existing: 'Un autre matchup du deck',
      existingSelect: 'Matchup',
      confirm: 'Ajouter',
      added: 'Deuxième face ajoutée et sélectionnée.',
      front: 'Recto d’une carte recto verso',
      back: 'Verso d’une carte recto verso',
      left: 'Moitié gauche d’une carte partagée',
      right: 'Moitié droite d’une carte partagée',
      splitHint:
        'Chaque moitié n’imprime que le titre, le sous-titre et les cartes qui entrent et sortent.',
      group: 'Carte recto verso {number}',
      groupSplit: 'Carte partagée {number}',
      swap: 'Échanger recto et verso',
      swapSplit: 'Échanger les moitiés',
      swapped: 'Recto et verso échangés\u00a0: ce matchup est maintenant {side}.',
      swappedSplit: 'Moitiés échangées\u00a0: ce matchup est maintenant {side}.',
      sides: {
        front: 'au recto',
        back: 'au verso',
        left: 'à gauche',
        right: 'à droite',
      },
      toSplit: 'En faire une carte partagée',
      toDfc: 'En faire une carte recto verso',
      madeSplit: 'C’est maintenant une carte partagée\u00a0: les deux faces sont au recto.',
      madeDfc: 'C’est maintenant une carte recto verso\u00a0: une face de chaque côté.',
      separate: 'Séparer en deux cartes',
      separated: 'Ce sont maintenant deux cartes simples.',
    },
  },

  card: {
    opponent: 'Adversaire',
    subtitle: 'Sideboard · {deck}',
    myDeck: 'mon deck',
    ins: 'IN',
    outs: 'OUT',
    none: 'aucune',
    updated: 'màj {date}',
    emptyTitle: 'Aucun matchup',
    emptyNotes: 'Ajoutez un matchup dans l’éditeur pour créer la première carte.',
    index: 'Sommaire',
  },

  guide: {
    heading: '{deck} — guide de sideboard',
    versus: 'vs {opponent}',
    ins: 'IN',
    outs: 'OUT',
    notes: 'Notes',
  },

  toast: {
    undo: 'Annuler',
    matchupDeleted: 'Matchup supprimé.',
    deckDeleted: 'Deck «\u00a0{name}\u00a0» supprimé.',
    guideCopied: 'Guide copié dans le presse-papiers.',
    copyFailed: 'Impossible de copier le guide\u00a0: le navigateur ne l’a pas permis.',
    imported: 'Deck importé. | {n} decks importés.',
    invalidBackup:
      'Fichier non valide\u00a0: choisissez une sauvegarde exportée depuis cette application.',
    imageFailed: 'Impossible de lire cette image\u00a0: essayez un autre fichier.',
    pdfFailed: 'Impossible de créer le PDF.',
    pngFailed: 'Impossible de créer le PNG.',
    offlineReady: 'Fonctionne désormais aussi hors ligne.',
  },

  update: {
    available: 'Une nouvelle version est disponible.',
    announce:
      'Une nouvelle version est disponible. Les boutons Mettre à jour et Plus tard sont en bas de la page.',
    reload: 'Mettre à jour',
    later: 'Plus tard',
  },

  about: {
    title: 'À propos et confidentialité',
    intro:
      'Un projet personnel et gratuit de {owner}\u00a0: votre plan de sideboard pour chaque matchup, sur une carte qui voyage avec votre deck.',
    contact: 'Des questions, des idées ou des bugs\u00a0? Écrivez à {email}.',
    unofficial: {
      heading: 'Contenu de fan non officiel',
      notice:
        'Sideboarding Cards Generator is unofficial Fan Content permitted under the Fan Content Policy. Not approved/endorsed by Wizards. Portions of the materials used are property of Wizards of the Coast. ©Wizards of the Coast LLC.',
      trademarks:
        'Magic: The Gathering et les noms de ses cartes sont la propriété de Wizards of the Coast LLC, utilisés ici comme le permet sa {policy}.',
      policy: 'Fan Content Policy',
    },
    privacy: {
      heading: 'Confidentialité',
      updated: 'Dernière mise à jour le {date}.',
      device: {
        heading: 'Vos decks restent sur votre appareil',
        body: 'Vos decks, leurs images et vos choix de thème, de langue et d’impression sont enregistrés uniquement dans ce navigateur, sur cet appareil (dans IndexedDB et localStorage), tout comme les fichiers de l’application, pour qu’elle fonctionne hors ligne. Rien de tout cela ne m’est envoyé, ni à personne d’autre\u00a0: il n’y a ni compte, ni cookie, ni statistiques, ni publicité, ni traceur. Les sauvegardes et les cartes que vous téléchargez sont des fichiers sur votre appareil, à garder ou à partager comme vous le voulez.',
      },
      banner: {
        heading: 'Pourquoi il n’y a pas de bandeau cookies',
        body: 'Ce que l’application garde dans votre navigateur sert uniquement aux fonctions que vous utilisez\u00a0: conserver vos decks, retenir vos choix, fonctionner hors ligne. Un stockage strictement nécessaire comme celui-ci ne demande aucun consentement selon les règles européennes et italiennes\u00a0: il n’y a donc rien à accepter.',
      },
      delete: {
        heading: 'Supprimer vos données',
        body: 'Supprimez des decks dans l’application, ou effacez les données de ce site dans les paramètres de votre navigateur pour tout retirer, copie hors ligne comprise. Exportez d’abord une sauvegarde si vous voulez garder vos decks.',
      },
      hosting: {
        heading: 'Hébergement',
        body: 'Le site est hébergé sur GitHub Pages, un service de GitHub, Inc. Comme tout serveur web, il reçoit votre adresse IP quand vous ouvrez le site, et GitHub l’enregistre à des fins de sécurité. Je n’ai pas accès à ces journaux. GitHub explique comment il les traite dans sa {policy}.',
        policy: 'déclaration de confidentialité',
      },
      email: {
        heading: 'Si vous m’écrivez',
        body: 'J’utilise votre adresse et votre message uniquement pour vous répondre, et je les supprime dès qu’ils ne sont plus nécessaires.',
      },
      rights: {
        heading: 'Contact et droits',
        body: 'Ce site est géré par {owner}, à l’adresse {email}. En vertu du Règlement général sur la protection des données (RGPD), vous pouvez me demander quelles données personnelles vous concernant je détiens (en pratique, seulement les e-mails que vous m’avez envoyés) et les faire corriger ou supprimer. Pour les journaux de GitHub, contactez GitHub comme l’explique sa déclaration de confidentialité. Vous pouvez aussi introduire une réclamation auprès du {authority}, l’autorité italienne de protection des données, ou de celle de votre pays.',
        authority: 'Garante per la protezione dei dati personali',
      },
    },
    keyboard: {
      heading: 'Raccourcis clavier',
      skip: {
        keys: 'Tab',
        action:
          'En premier, en haut de la page\u00a0: affiche un lien qui mène directement à l’éditeur de matchups.',
      },
      undo: {
        keys: 'Ctrl+Z (⌘Z sur Mac)',
        action: 'Annule la dernière modification, dans n’importe quel deck.',
      },
      step: {
        keys: '← et →',
        action:
          'Affiche la carte précédente ou la suivante, quand vous n’êtes pas en train d’écrire dans un champ.',
      },
      escape: {
        keys: 'Échap',
        action: 'Ferme une boîte de dialogue, un menu ou un message en bas de l’écran.',
      },
    },
    credits: {
      heading: 'Crédits et licence',
      fonts: 'Polices\u00a0: Cinzel, Crimson Pro et Figtree, sous SIL Open Font License.',
      icons: 'Icônes\u00a0: Material Symbols de Google, sous {license}.',
      apache: 'Apache License 2.0',
      libraries: 'Réalisé avec Vue, Pinia, vue-i18n, idb-keyval et Workbox.',
      licenses: 'Le texte complet de leurs licences se trouve dans {file}.',
      code: 'Le code source est libre, sous licence MIT, sur {github}.',
      github: 'GitHub',
    },
  },

  sample: {
    prowess: {
      subtitle: 'Tuez les créatures',
      notes:
        'Searing Blood sur Swiftspear ou Slickshot le tue et met 3 dans la face. Kor Firewalker rend leur burn inutile.',
    },
    energyPlay: {
      subtitle: 'On the play',
      notes:
        'Le deck le plus rapide, c’est vous\u00a0: tout le burn dans la face. Roiling Vortex empêche Guide of Souls et Phlage de leur faire gagner des points de vie.',
    },
    energyDraw: {
      subtitle: 'On the draw',
      notes:
        'Ils sont plus rapides\u00a0: tuez d’abord Guide of Souls et Ocelot Pride, puis visez la face. Path sur les grosses menaces.',
    },
    eldrazi: {
      subtitle: 'Stoppez le combo',
      notes:
        'Bolt sur Basking Broodscale dès qu’elle arrive, Smash sur Blade of the Bloodchief\u00a0: le combo a besoin des deux.',
    },
    affinity: {
      subtitle: 'Les artefacts d’abord',
      notes:
        'Smash d’abord sur Cranial Plating\u00a0: chaque Smash leur inflige aussi 3 blessures. Gardez les Bolt pour Pinnacle Emissary.',
    },
    livingEnd: {
      subtitle: 'Hate cimetière',
      notes:
        'Rest in Peace au tour 2, c’est presque la partie gagnée. Comptez les blessures avant chaque cascade.',
    },
    amulet: {
      subtitle: 'C’est une course',
      notes: 'Tout le burn dans la face. Gardez Skewer pour finir après le combat.',
    },
  },
}

export default fr
