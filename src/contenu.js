/* ============================================================================
   TOUT LE CONTENU DU SITE EST ICI.
   C'est le seul fichier à modifier pour changer une date, un artiste,
   un lien ou un texte.

   Trois règles simples :
   1. Garde les guillemets "..." autour des textes.
   2. Garde la virgule à la fin de chaque ligne.
   3. Quand un texte existe en deux langues, écris-le ainsi :
      { fr: "Bonjour", en: "Hello" }
   ========================================================================== */

export const contenu = {

  /* --------------------------------------------------------------------------
     SITE PROVISOIRE ?
     true  = le site demande à Google de ne pas l'afficher.
     false = le site peut apparaître dans Google.
     Passe à false seulement quand tout le contenu est le vrai.
     ------------------------------------------------------------------------ */
  provisoire: true,

  nom: "DEVV MUSICC",

  /* --------------------------------------------------------------------------
     BOOKING
     ------------------------------------------------------------------------ */
  email: "booking@exemple.fr",

  // Le press kit se remplace dans le dossier public/presse (même nom de fichier).
  pressKit: "/presse/devv-musicc-press-kit.pdf",

  /* --------------------------------------------------------------------------
     RÉSEAUX
     Colle l'adresse complète entre les guillemets de "lien".
     Tant que "lien" est vide, le site affiche « Lien à venir ».
     Pour retirer un réseau, supprime sa ligne.
     ------------------------------------------------------------------------ */
  reseaux: [
    { nom: "Instagram",  lien: "" },
    { nom: "TikTok",     lien: "" },
    { nom: "SoundCloud", lien: "" },
    { nom: "Spotify",    lien: "" },
    { nom: "YouTube",    lien: "" },
  ],

  /* --------------------------------------------------------------------------
     STYLES : les grands mots qui montent sur la vidéo d'accueil.
     Trois lignes maximum, un ou deux mots par ligne.
     ------------------------------------------------------------------------ */
  styles: ["House", "Electro", "Open format"],

  /* --------------------------------------------------------------------------
     ANNÉES : une grande boîte par année. C'est le cœur du site.
     Ajoute, retire ou déplace des années : le site les range tout seul.

     annee   : l'année, en chiffres et sans guillemets
     grand   : true pour LE plus grand moment (la boîte devient une vidéo
               plein cadre). À mettre sur une seule année.
     moments : 1 à 3 moments forts. titre = très court, detail = une phrase.
     exemple : true affiche « Exemple ». Retire-le sur une vraie année.

     Les images se déposent dans public/media/annees et portent l'année :
       2019.mp4 et 2019.jpg        la vidéo principale et son image d'attente
       2019-2.jpg et 2019-3.jpg    deux photos
     ------------------------------------------------------------------------ */
  annees: [
    { annee: 2019, exemple: true, moments: [
      { titre: { fr: "Les débuts", en: "The beginning" }, detail: { fr: "Première soirée, à confirmer", en: "First night, TBC" } },
      { titre: { fr: "Moment fort", en: "Highlight" },    detail: { fr: "Club et ville à confirmer", en: "Club and city TBC" } },
    ] },
    { annee: 2021, exemple: true, moments: [
      { titre: { fr: "Moment fort", en: "Highlight" },    detail: { fr: "Club et ville à confirmer", en: "Club and city TBC" } },
      { titre: { fr: "Rencontre", en: "Encounter" },      detail: { fr: "Artiste à confirmer", en: "Artist TBC" } },
    ] },
    { annee: 2024, grand: true, exemple: true, moments: [
      { titre: { fr: "Le plus grand moment", en: "The biggest night" }, detail: { fr: "Club à confirmer", en: "Club TBC" } },
    ] },
    { annee: 2026, exemple: true, moments: [
      { titre: { fr: "Moment fort", en: "Highlight" },    detail: { fr: "Club et ville à confirmer", en: "Club and city TBC" } },
      { titre: { fr: "Moment fort", en: "Highlight" },    detail: { fr: "Club et ville à confirmer", en: "Club and city TBC" } },
      { titre: { fr: "Et maintenant ?", en: "What’s next?" }, detail: { fr: "La suite s’écrit avec toi", en: "The next one is yours" } },
    ] },
  ],

  /* --------------------------------------------------------------------------
     DATES : passées ET à venir, dans n'importe quel ordre.

     Le site trie tout seul : une date à venir est dans DATES, puis elle passe
     dans VILLES le lendemain matin à 6 h.

     jour        : année-mois-jour, par exemple "2027-03-20"
     ville       : un seul nom, en français, toujours écrit de la même façon
                   (pour l'anglais, voir villesEnAnglais plus bas)
     lieu        : nom du club ou du festival
     billetterie : lien vers les billets, ou "" s'il n'y en a pas encore
     exemple     : true affiche « Exemple » à côté. Retire-le sur une vraie date.

     Modèle à copier :
     { jour: "2027-03-20", ville: "Paris", lieu: "Nom du club", billetterie: "https://..." },
     ------------------------------------------------------------------------ */
  dates: [
    // À venir
    { jour: "2027-02-06", ville: "Paris",     lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "https://example.com/", exemple: true },
    { jour: "2027-02-20", ville: "Bruxelles", lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2027-03-13", ville: "Lyon",      lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2027-04-17", ville: "Barcelone", lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },

    // Passées
    { jour: "2026-12-12", ville: "Paris",     lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2026-11-21", ville: "Marseille", lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2026-10-31", ville: "Bruxelles", lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2026-10-03", ville: "Lyon",      lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2026-08-14", ville: "Genève",    lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2026-07-18", ville: "Barcelone", lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2026-06-21", ville: "Paris",     lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2026-04-25", ville: "Marseille", lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
    { jour: "2026-02-14", ville: "Paris",     lieu: { fr: "Lieu à confirmer", en: "Venue TBC" }, billetterie: "", exemple: true },
  ],

  /* --------------------------------------------------------------------------
     VILLES : rien à créer ici, la page se remplit avec les dates passées.

     La vidéo d'une ville porte son nom en minuscules, sans accent, avec des
     tirets à la place des espaces :
       Genève        -> geneve.mp4        et  geneve.jpg
       Saint-Étienne -> saint-etienne.mp4 et  saint-etienne.jpg
     à déposer dans public/media/villes. Sans vidéo, la ville garde la vidéo
     d'accueil en fond : rien ne casse.

     Ajoute une ligne seulement si le nom change en anglais.
     ------------------------------------------------------------------------ */
  villesEnAnglais: {
    "Bruxelles": "Brussels",
    "Genève": "Geneva",
    "Barcelone": "Barcelona",
  },

  /* --------------------------------------------------------------------------
     TALENT : les artistes avec qui DEVV a joué.
     relation : "b2b", "affiche" (même affiche) ou "ouverture" (première partie)
     lien     : page de l'artiste, ou "" pour ne rien mettre
     ------------------------------------------------------------------------ */
  talent: [
    { nom: { fr: "Artiste 01", en: "Artist 01" }, relation: "b2b",       ville: "Paris",     lien: "", exemple: true },
    { nom: { fr: "Artiste 02", en: "Artist 02" }, relation: "affiche",   ville: "Marseille", lien: "", exemple: true },
    { nom: { fr: "Artiste 03", en: "Artist 03" }, relation: "ouverture", ville: "Bruxelles", lien: "", exemple: true },
    { nom: { fr: "Artiste 04", en: "Artist 04" }, relation: "affiche",   ville: "Lyon",      lien: "", exemple: true },
    { nom: { fr: "Artiste 05", en: "Artist 05" }, relation: "b2b",       ville: "Genève",    lien: "", exemple: true },
    { nom: { fr: "Artiste 06", en: "Artist 06" }, relation: "ouverture", ville: "Barcelone", lien: "", exemple: true },
  ],

  /* --------------------------------------------------------------------------
     TEXTES DU SITE, en français puis en anglais.
     ------------------------------------------------------------------------ */
  textes: {
    fr: {
      entrer: "Entrer",
      entrerSansSon: "Entrer sans le son",
      menuAnnees: "Années",
      titreAnnees: "Année après année",
      titreBooking: "On fait la prochaine ensemble ?",
      menuDates: "Dates",
      menuVilles: "Villes",
      menuTalent: "Talent",
      menuContact: "Contact",
      booking: "Booking",
      ecrire: "Écrire",

      sonActiver: "Activer le son",
      sonCouper: "Couper le son",
      videoPause: "Pause vidéo",
      videoLecture: "Lire la vidéo",

      billets: "Billets",
      billetsAVenir: "Billets à venir",
      aucuneDate: "Aucune date annoncée pour le moment.",
      aucuneDateLien: "Proposer une date",
      aucuneVille: "Premières villes à venir.",
      aucunTalent: "Premiers noms à venir.",

      relationB2b: "B2B",
      relationAffiche: "Même affiche",
      relationOuverture: "Première partie",

      copier: "Copier l’adresse",
      copie: "Adresse copiée",
      copieEchec: "Copie impossible. L’adresse est sélectionnée.",
      pressKit: "Télécharger le press kit",
      reseauAVenir: "Lien à venir",

      exemple: "Exemple",
      introuvable: "Page introuvable",
      retourAccueil: "Retour à l’accueil",

      allerAuContenu: "Aller au contenu",
      menu: "Menu principal",
      langue: "Langue",
      nouvelOnglet: "nouvel onglet",
      description: "DEVV MUSICC, DJ. Dates, villes, artistes et booking.",
    },
    en: {
      entrer: "Enter",
      entrerSansSon: "Enter without sound",
      menuAnnees: "Years",
      titreAnnees: "Year after year",
      titreBooking: "Shall we do the next one together?",
      menuDates: "Dates",
      menuVilles: "Cities",
      menuTalent: "Talent",
      menuContact: "Contact",
      booking: "Booking",
      ecrire: "Email",

      sonActiver: "Turn sound on",
      sonCouper: "Turn sound off",
      videoPause: "Pause video",
      videoLecture: "Play video",

      billets: "Tickets",
      billetsAVenir: "Tickets soon",
      aucuneDate: "No upcoming dates.",
      aucuneDateLien: "Request a date",
      aucuneVille: "Cities coming soon.",
      aucunTalent: "Artists coming soon.",

      relationB2b: "B2B",
      relationAffiche: "Same line-up",
      relationOuverture: "Opening set",

      copier: "Copy email",
      copie: "Email copied",
      copieEchec: "Copy failed. Email address selected.",
      pressKit: "Download press kit",
      reseauAVenir: "Link coming soon",

      exemple: "Example",
      introuvable: "Page not found",
      retourAccueil: "Back to home",

      allerAuContenu: "Skip to content",
      menu: "Main menu",
      langue: "Language",
      nouvelOnglet: "new tab",
      description: "DEVV MUSICC, DJ. Dates, cities, artists and booking.",
    },
  },
};
