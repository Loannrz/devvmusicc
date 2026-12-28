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

  nom: "DEVV",

  /* --------------------------------------------------------------------------
     BOOKING
     ------------------------------------------------------------------------ */
  email: "booking@exemple.fr",

  // Le press kit (logo et photos officielles) se remplace dans public/commun, même nom de fichier.
  pressKit: "/commun/devv-press-kit.zip",

  /* --------------------------------------------------------------------------
     COMPARAISON DES SITES
     true  = chaque site affiche un petit lien pour revenir aux 6 cartes.
     false = le lien disparaît. À faire quand le site est choisi.
     ------------------------------------------------------------------------ */
  comparaison: true,

  /* --------------------------------------------------------------------------
     SETS et SONS à écouter et à télécharger.
     titre   : le nom affiché
     fichier : le fichier déposé dans public/commun/audio
     duree   : en minutes et secondes
     exemple : true affiche « Exemple ». Retire-le sur un vrai son.
     Vérifie que tu as le droit de proposer le morceau en téléchargement.
     ------------------------------------------------------------------------ */
  sets: [
    { titre: { fr: "Set 01, à confirmer", en: "Set 01, TBC" }, fichier: "/commun/audio/set-01.m4a", duree: "1:01", exemple: true },
  ],
  sons: [
    { titre: { fr: "Son 01, à confirmer", en: "Track 01, TBC" }, fichier: "/commun/audio/son-01.m4a", duree: "0:24", exemple: true },
    { titre: { fr: "Son 02, à confirmer", en: "Track 02, TBC" }, fichier: "/commun/audio/son-02.m4a", duree: "0:24", exemple: true },
  ],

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
     grand   : true = la vidéo remplit toute la boîte. À mettre sur une seule
               année, celle du plus grand moment.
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
      { titre: { fr: "Rencontre", en: "Meeting" },      detail: { fr: "Artiste à confirmer", en: "Artist TBC" } },
    ] },
    { annee: 2025, exemple: true, moments: [
      { titre: { fr: "Moment fort", en: "Highlight" },    detail: { fr: "Club et ville à confirmer", en: "Club and city TBC" } },
      { titre: { fr: "Rencontre", en: "Meeting" },      detail: { fr: "Artiste à confirmer", en: "Artist TBC" } },
    ] },
    { annee: 2026, grand: true, exemple: true, moments: [
      { titre: { fr: "Moment fort", en: "Highlight" },    detail: { fr: "Club et ville à confirmer", en: "Club and city TBC" } },
    ] },
  ],

  /* --------------------------------------------------------------------------
     CLUBS : là où DEVV a joué. Les noms défilent en géant, dans cet ordre.

     nom     : le nom du club
     ville   : la ville, ou "" pour ne rien mettre
     exemple : true affiche « Exemple ». Retire-le sur un vrai club.

     La photo d'un club porte son nom en minuscules, sans accent, avec des
     tirets à la place des espaces, dans public/media/clubs :
       Casita  -> casita.jpg
       Club 03 -> club-03.jpg
     Sans photo, le logo prend la place : rien ne casse.
     ------------------------------------------------------------------------ */
  clubs: [
    { nom: "Casita",  ville: { fr: "Ville à confirmer", en: "City TBC" }, exemple: true },
    { nom: "Dune",    ville: { fr: "Ville à confirmer", en: "City TBC" }, exemple: true },
    { nom: "Club 03", ville: { fr: "Ville à confirmer", en: "City TBC" }, exemple: true },
    { nom: "Club 04", ville: { fr: "Ville à confirmer", en: "City TBC" }, exemple: true },
    { nom: "Club 05", ville: { fr: "Ville à confirmer", en: "City TBC" }, exemple: true },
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
    { jour: "2027-02-06", ville: "Ville à confirmer", lieu: "Casita", billetterie: "https://example.com/", exemple: true },
    { jour: "2027-02-20", ville: "Ville à confirmer", lieu: "Dune",   billetterie: "", exemple: true },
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
    "Ville à confirmer": "City TBC",
    "Bruxelles": "Brussels",
    "Genève": "Geneva",
    "Barcelone": "Barcelona",
  },

  /* --------------------------------------------------------------------------
     ARTISTES : les artistes avec qui DEVV a joué, dans l'ordre d'affichage.

     nom      : le nom de l'artiste. C'est la seule information obligatoire.
     relation : "b2b", "affiche" (même affiche) ou "ouverture" (première partie)
     ville    : où c'était
     lien     : page de l'artiste
     exemple  : true affiche « Exemple ». Retire-le sur un vrai artiste.

     Tant que tu ne connais pas la relation, la ville ou le lien, ne les écris
     pas : le site montre seulement le nom.
     ------------------------------------------------------------------------ */
  talent: [
    { nom: "Viga",    exemple: true },
    { nom: "Acurlaz", exemple: true },
    { nom: { fr: "Artiste 03", en: "Artist 03" }, relation: "ouverture", ville: "Bruxelles", lien: "", exemple: true },
    { nom: { fr: "Artiste 04", en: "Artist 04" }, relation: "affiche",   ville: "Lyon",      lien: "", exemple: true },
    { nom: { fr: "Artiste 05", en: "Artist 05" }, relation: "b2b",       ville: "Genève",    lien: "", exemple: true },
    { nom: { fr: "Artiste 06", en: "Artist 06" }, relation: "ouverture", ville: "Barcelone", lien: "", exemple: true },
  ],

  /* --------------------------------------------------------------------------
     ÉQUIPE : les personnes autour de DEVV.

     nom     : prénom et nom
     role    : le rôle, en français et en anglais
     exemple : true affiche « Exemple ». Retire-le sur une vraie personne.

     La photo porte le rôle en français, en minuscules, sans accent, avec des
     tirets à la place des espaces, dans public/media/equipe :
       Manager        -> manager.jpg
       Photo et vidéo -> photo-et-video.jpg
     Sans photo, le site dessine la première lettre du rôle.
     ------------------------------------------------------------------------ */
  equipe: [
    { nom: { fr: "Nom à confirmer", en: "Name TBC" }, role: { fr: "Manager", en: "Manager" }, exemple: true },
    { nom: { fr: "Nom à confirmer", en: "Name TBC" }, role: { fr: "Booking", en: "Booking" }, exemple: true },
    { nom: { fr: "Nom à confirmer", en: "Name TBC" }, role: { fr: "Photo et vidéo", en: "Photo and video" }, exemple: true },
    { nom: { fr: "Nom à confirmer", en: "Name TBC" }, role: { fr: "Direction artistique", en: "Art direction" }, exemple: true },
  ],

  /* --------------------------------------------------------------------------
     TEXTES DU SITE, en français puis en anglais.
     ------------------------------------------------------------------------ */
  textes: {
    fr: {
      entrer: "Entrer",
      menuAnnees: "Années",
      titreAnnees: "Année après année",
      titreClubs: "Dans les clubs",
      titreArtistes: "En bonne compagnie",
      titreDates: "Prochaines dates",
      titreEquipe: "L’équipe de DEVV",
      titreBooking: "On fait la prochaine ensemble ?",
      menuClubs: "Clubs",
      menuArtistes: "Artistes",
      menuDates: "Dates",
      menuEquipe: "Équipe",
      booking: "Booking",
      ecrire: "Écrire",

      billets: "Billets",
      billetsAVenir: "Billets à venir",
      aucuneDate: "Aucune date annoncée pour le moment.",
      aucuneDateLien: "Proposer une date",
      aucuneVille: "Premières villes à venir.",
      aucunTalent: "Premiers noms à venir.",

      relationB2b: "B2B",
      relationAffiche: "Même affiche",
      relationOuverture: "Première partie",

      titreSons: "Sets et sons",
      menuSons: "Sons",
      ecouter: "Écouter",
      avancer: "Avancer dans le morceau",
      pause: "Pause",
      telecharger: "Télécharger",
      tousLesSites: "Tous les sites",
      datesPassees: "Dates passées",

      copier: "Copier l’adresse",
      copie: "Adresse copiée",
      copieEchec: "Copie impossible. L’adresse est sélectionnée.",
      pressKit: "Télécharger le press kit",
      reseauAVenir: "Lien à venir",

      exemple: "Exemple",
      chargement: "Chargement",
      introuvable: "Page introuvable",
      retourAccueil: "Retour à l’accueil",

      allerAuContenu: "Aller au contenu",
      menu: "Menu principal",
      menuOuvrir: "Ouvrir le menu",
      menuFermer: "Fermer le menu",
      langue: "Langue",
      nouvelOnglet: "nouvel onglet",
      description: "DEVV, DJ. Clubs, artistes, dates et booking.",
    },
    en: {
      entrer: "Enter",
      menuAnnees: "Years",
      titreAnnees: "Year after year",
      titreClubs: "In the clubs",
      titreArtistes: "In good company",
      titreDates: "Upcoming dates",
      titreEquipe: "The DEVV team",
      titreBooking: "Shall we do the next one together?",
      menuClubs: "Clubs",
      menuArtistes: "Artists",
      menuDates: "Dates",
      menuEquipe: "Team",
      booking: "Booking",
      ecrire: "Email",

      billets: "Tickets",
      billetsAVenir: "Tickets soon",
      aucuneDate: "No dates announced yet.",
      aucuneDateLien: "Request a date",
      aucuneVille: "Cities coming soon.",
      aucunTalent: "Artists coming soon.",

      relationB2b: "B2B",
      relationAffiche: "Same line-up",
      relationOuverture: "Opening set",

      titreSons: "Sets and tracks",
      menuSons: "Music",
      ecouter: "Listen",
      avancer: "Seek in the track",
      pause: "Pause",
      telecharger: "Download",
      tousLesSites: "All sites",
      datesPassees: "Past dates",

      copier: "Copy email",
      copie: "Email copied",
      copieEchec: "Copy failed. Email address selected.",
      pressKit: "Download press kit",
      reseauAVenir: "Link coming soon",

      exemple: "Example",
      chargement: "Loading",
      introuvable: "Page not found",
      retourAccueil: "Back to home",

      allerAuContenu: "Skip to content",
      menu: "Main menu",
      menuOuvrir: "Open menu",
      menuFermer: "Close menu",
      langue: "Language",
      nouvelOnglet: "new tab",
      description: "DEVV, DJ. Clubs, artists, dates and booking.",
    },
  },
};
