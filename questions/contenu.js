/* ============================================================================
   LES QUESTIONS POSÉES À DEVV. Tous les textes de la page /questions/ sont ici.

   Une catégorie :
     nom     : le titre affiché
     voit    : ce que les visiteurs verront sur le site
     niveau  : "Indispensable", "Conseillé" ou "En plus"
     deja    : true si la partie existe déjà sur le site Lumière
     q       : les questions. Texte, puis au choix :
                 choix  : des réponses à cliquer
                 aide   : une précision ou un exemple
                 demain : true s'il nous la faut pour ouvrir le site
     envoyer : les fichiers à nous envoyer (envoyerDemain : true s'il les faut pour ouvrir)
   ========================================================================== */

const ouiNon = ["Oui", "Non", "On en parle"];

export const bases = [
  { id: "lumiere", nom: "Ton avis", q: [
    { t: "Qu’est-ce que tu veux changer sur Lumière ?", aide: "Une couleur, un texte, une photo, l’ordre des parties… Ou rien, si tout te va.", demain: true },
    { t: "Qu’est-ce que tu ne veux surtout pas voir sur ton site ?" },
    { t: "Un site ou un artiste dont tu aimes l’image ?", aide: "Colle le lien, ça nous aide à viser juste." },
  ] },
  { id: "toi", nom: "Toi", q: [
    { t: "Ton nom s’écrit comment, exactement ?", aide: "DEVV tout court, ou autrement ?", demain: true },
    { t: "Tes styles, dans l’ordre ?", aide: "On a mis House, Electro et Open format.", demain: true },
    { t: "Quelle ville on affiche à côté de ton nom ?", aide: "Celle où tu es basé. Laisse vide si tu préfères ne pas la donner." },
  ], envoyer: ["Ton logo en bonne qualité, si tu as mieux que celui du site (le fichier de ton graphiste)"] },
  { id: "photos", nom: "Photos et vidéos", image: "photos", q: [
    { t: "Qui a pris tes photos et tes vidéos ?", aide: "Le nom et l’Instagram de chaque photographe.", demain: true },
    { t: "Tes photographes sont d’accord pour qu’on utilise leurs images ?", choix: ["Oui, tous", "Pas encore demandé", "Pas tous"], demain: true },
    { t: "On écrit leur nom sur le site ?", choix: ["Oui", "Non", "Seulement mon photographe attitré"] },
    { t: "Il y a des photos que tu ne veux plus voir ?", aide: "Sur Lumière ou ailleurs, dis-nous lesquelles." },
    { t: "Ta photo préférée, celle qu’on doit voir en premier ?", aide: "Décris-la, et mets « 1 » dans le nom du fichier." },
  ], envoyer: [
    "10 à 20 nouvelles photos : toi de près, toi aux platines, la foule",
    "3 à 5 vidéos de 10 à 20 secondes, en soirée",
  ], envoyerAide: "Les fichiers d’origine, pas des captures d’écran.", envoyerDemain: true },
];

export const categories = [
  /* ---------- Déjà sur Lumière ---------- */
  { id: "annees", nom: "Années", deja: true, niveau: "Conseillé", image: "annees", voit: "Ton parcours, une année après l’autre, avec tes grands moments.", q: [
    { t: "Tu as commencé en quelle année ?" },
    { t: "Pour chaque année qui compte : un ou deux moments forts ?", aide: "Exemple : 2023, première fois devant 1 000 personnes, nom du club, ville.", lignes: 4 },
    { t: "Ta plus grosse soirée, c’était où et quand ?", aide: "Elle aura la plus grande place." },
  ], envoyer: ["1 à 3 photos ou une courte vidéo par année"] },
  { id: "clubs", nom: "Clubs", deja: true, niveau: "Indispensable", voit: "Les clubs et les festivals où tu as joué, en très grand.", q: [
    { t: "Dans quels clubs et festivals tu as joué, et dans quelles villes ?", aide: "Commence par ceux dont tu es le plus fier. Un par ligne.", lignes: 4, demain: true },
    { t: "On a mis Casita et Dune. Tu y as vraiment joué ?", choix: ["Oui, les deux", "Casita seulement", "Dune seulement", "Aucun des deux"], demain: true },
  ], envoyer: ["Une photo par club, si tu en as"] },
  { id: "artistes", nom: "Artistes", deja: true, niveau: "Conseillé", voit: "Les artistes avec qui tu as partagé une soirée.", q: [
    { t: "Avec quels artistes tu as joué ?", aide: "Pour chacun : en B2B, sur la même affiche ou en première partie.", lignes: 4, demain: true },
    { t: "On a mis Viga et Acurlaz. Tu as joué avec eux ?", choix: ["Oui, les deux", "Viga seulement", "Acurlaz seulement", "Aucun des deux"], demain: true },
  ], envoyer: ["Tes photos avec eux"] },
  { id: "dates", nom: "Dates", deja: true, niveau: "Indispensable", voit: "Tes prochaines soirées, avec un lien vers les billets.", q: [
    { t: "Tes prochaines dates ?", aide: "Jour, ville, club, lien des billets. Une par ligne. Si tu n’en as pas, écris « aucune ».", lignes: 4, demain: true },
    { t: "Tes dates passées qu’on peut montrer ?", aide: "Jour, ville, club. Une par ligne.", lignes: 4 },
    { t: "Qui nous donnera les nouvelles dates, et comment ?", aide: "Exemple : ton manager, par message, chaque début de mois." },
  ] },
  { id: "sons", nom: "Sets et sons", deja: true, niveau: "Conseillé", voit: "De quoi t’écouter sans quitter le site.", q: [
    { t: "Quel set on met en avant ?", aide: "Colle le lien SoundCloud, Mixcloud ou YouTube." },
    { t: "Quels autres sons on ajoute ?", aide: "Un lien par ligne.", lignes: 3 },
    { t: "On peut les télécharger ?", choix: ["Oui", "Non, écoute seulement"], aide: "Seulement si tous les morceaux sont à toi, ou si tu as l’accord de leurs auteurs." },
  ], envoyer: ["Les fichiers audio en bonne qualité (WAV ou MP3 320)"] },
  { id: "equipe", nom: "Équipe", deja: true, niveau: "Conseillé", image: "equipe", voit: "Les gens qui bossent avec toi, et leur rôle.", q: [
    { t: "Qui est ton manager ?" },
    { t: "Qui s’occupe de ton booking ?" },
    { t: "Qui est ton directeur artistique (DA) ?" },
    { t: "Qui est ton photographe attitré ? Et pour la vidéo ?" },
    { t: "Quelqu’un d’autre à citer ?", aide: "Réseaux, graphisme, son, lumières…" },
    { t: "Ils veulent bien apparaître sur le site ?", choix: ["Oui, tous", "Pas encore demandé", "Pas tous"], aide: "Ajoute leur Instagram si on peut le mettre." },
  ], envoyer: ["Un portrait de chacun. Sans portrait, on laisse une silhouette."] },
  { id: "booking", nom: "Booking", deja: true, niveau: "Indispensable", voit: "Comment te faire venir : ton e-mail et ton dossier à télécharger.", q: [
    { t: "Quel e-mail pour te booker ?", demain: true },
    { t: "Qui répond aux demandes ?" },
    { t: "Tu joues dans quels types de soirées ?", aide: "Clubs, festivals, soirées privées, marques…" },
    { t: "Jusqu’où tu te déplaces ?", aide: "Ta région, toute la France, l’Europe, partout ?" },
    { t: "On parle de tes tarifs ?", choix: ["Non, sur demande", "Oui, à partir de…"], aide: "On te conseille « sur demande »." },
  ], envoyer: ["Ton dossier de presse, si tu en as un. Sinon on le fait avec tes réponses."] },
  { id: "reseaux", nom: "Réseaux", deja: true, niveau: "Indispensable", voit: "Les liens vers tous tes comptes.", q: [
    { t: "Les liens de tes comptes ?", aide: "Instagram, TikTok, SoundCloud, Spotify, YouTube… Un par ligne.", lignes: 4, demain: true },
    { t: "Lequel on met en premier ?" },
  ] },

  /* ---------- Ce qu'on peut ajouter ---------- */
  { id: "bio", nom: "Ton histoire", niveau: "Conseillé", voit: "Qui tu es, en quelques phrases. Les clubs pourront la recopier pour annoncer ta venue.", q: [
    { t: "Comment tu as commencé ?", lignes: 3 },
    { t: "On ressent quoi pendant un de tes sets ?", lignes: 2 },
    { t: "Trois choses dont tu es fier ?", lignes: 3 },
    { t: "Tu as déjà une bio écrite ?", aide: "Colle-la ici, même si elle est vieille. On la reprendra.", lignes: 3 },
  ] },
  { id: "videos", nom: "Vidéos de soirées", niveau: "Conseillé", voit: "Tes meilleurs aftermovies et extraits de sets.", q: [
    { t: "Quelles vidéos on montre ?", aide: "Trois à six liens. Un par ligne.", lignes: 3 },
    { t: "Qui les a filmées ?" },
  ], envoyer: ["Les fichiers d’origine, si les vidéos ne sont pas déjà en ligne"] },
  { id: "technique", nom: "Fiche technique", niveau: "Conseillé", voit: "Un PDF pour les clubs : ce qu’il te faut pour jouer.", q: [
    { t: "Quelles platines et quelle table de mixage il te faut ?", aide: "Exemple : 3 CDJ-3000 et une DJM-A9." },
    { t: "Tes autres besoins ?", aide: "Micro, retour de scène, trajet, hôtel, nombre d’invités…", lignes: 2 },
    { t: "Un set, ça dure combien de temps ?" },
  ], envoyer: ["Ta fiche technique actuelle, si tu en as une"] },
  { id: "avis", nom: "Avis des clubs", niveau: "Conseillé", voit: "Deux ou trois phrases de gens qui t’ont fait jouer.", q: [
    { t: "Qui peut écrire une phrase sur toi ?", aide: "Nom, rôle et club. Il nous faut leur accord pour publier.", lignes: 3 },
  ] },
  { id: "sorties", nom: "Sorties", niveau: "Conseillé", voit: "Tes morceaux, remixes et EP, avec leur pochette.", q: [
    { t: "Tu produis tes propres morceaux ?", choix: ["Oui", "Pas encore", "Bientôt"] },
    { t: "Lesquels on met ?", aide: "Titre, année, label, lien.", lignes: 3 },
  ], envoyer: ["Les pochettes, en carré"] },
  { id: "galerie", nom: "Galerie", niveau: "En plus", voit: "Un mur de photos de tes soirées.", q: [
    { t: "Quelles soirées on montre ?" },
    { t: "On voit des visages du public sur ces photos ?", choix: ouiNon, aide: "Si on reconnaît quelqu’un de près, mieux vaut son accord." },
  ], envoyer: ["20 à 40 photos triées"] },
  { id: "residences", nom: "Résidences", niveau: "En plus", voit: "Les clubs où tu joues régulièrement.", q: [
    { t: "Où, et à quel rythme ?", aide: "Exemple : un vendredi par mois, nom du club, depuis 2024." },
  ] },
  { id: "concept", nom: "Tes soirées", niveau: "En plus", voit: "Les soirées que tu organises toi-même.", q: [
    { t: "Le nom et l’idée de ta soirée ?", lignes: 2 },
    { t: "Où et quand est la prochaine ?" },
  ], envoyer: ["Le logo ou l’affiche de la soirée"] },
  { id: "prive", nom: "Soirées privées", niveau: "En plus", voit: "Une page pour les entreprises, les marques et les fêtes privées.", q: [
    { t: "Quels événements tu acceptes ?", aide: "Entreprises, marques, mariages, anniversaires…" },
    { t: "Tu viens avec ton matériel ?", choix: ouiNon },
  ] },
  { id: "chiffres", nom: "Chiffres", niveau: "En plus", voit: "Trois ou quatre chiffres qui parlent aux programmateurs.", q: [
    { t: "Quels chiffres on peut afficher ?", aide: "Nombre de dates par an, plus grande foule, abonnés, écoutes… Seulement ceux que tu peux prouver.", lignes: 2 },
  ] },
  { id: "presse", nom: "Presse", niveau: "En plus", voit: "Les articles, les interviews et les passages radio.", q: [
    { t: "Les liens ?", aide: "Un par ligne.", lignes: 2 },
  ] },
  { id: "partenaires", nom: "Partenaires", niveau: "En plus", voit: "Les marques qui travaillent avec toi.", q: [
    { t: "Lesquelles, et elles sont d’accord pour qu’on affiche leur logo ?", lignes: 2 },
  ], envoyer: ["Leurs logos"] },
  { id: "playlists", nom: "Playlists", niveau: "En plus", voit: "Ce que tu écoutes en ce moment.", q: [
    { t: "Le lien de ta playlist ?" },
    { t: "Tu la mettras à jour ?", choix: ouiNon },
  ] },
  { id: "materiel", nom: "Matériel", niveau: "En plus", voit: "Tes platines, ton casque, ton studio.", q: [
    { t: "Tu joues et tu produis avec quoi ?", lignes: 2 },
  ], envoyer: ["Une photo de ton installation"] },
  { id: "carte", nom: "Carte des villes", niveau: "En plus", voit: "Toutes les villes où tu as joué, sur une carte.", q: [
    { t: "La liste de tes villes ?", aide: "Avec le pays si c’est à l’étranger.", lignes: 2 },
  ] },
  { id: "faq", nom: "Questions des clubs", niveau: "En plus", voit: "Les réponses aux questions qu’on te pose avant chaque date.", q: [
    { t: "Quelles questions reviennent tout le temps ?", lignes: 3 },
  ] },
  { id: "cours", nom: "Cours de DJ", niveau: "En plus", voit: "Une page pour apprendre à mixer avec toi.", q: [
    { t: "Pour qui, où et en combien de temps ?", lignes: 2 },
    { t: "On affiche le prix ?", choix: ouiNon },
  ] },
  { id: "newsletter", nom: "Newsletter", niveau: "En plus", long: true, voit: "Un e-mail pour annoncer tes dates à ceux qui te suivent.", q: [
    { t: "Qui écrira les e-mails, et combien par an ?" },
  ] },
  { id: "boutique", nom: "Boutique", niveau: "En plus", long: true, voit: "T-shirts, casquettes, vinyles.", q: [
    { t: "Tu vends quoi, et à quel prix ?", lignes: 2 },
    { t: "Qui prépare et envoie les commandes ?" },
    { t: "Tu as une société pour encaisser ?", choix: ouiNon },
  ], envoyer: ["Une photo de chaque article"] },
];

export const fin = [
  { id: "ligne", nom: "Mise en ligne", q: [
    { t: "Tu veux que ton site ouvre quand ?", aide: "Une date précise, ou « dès que c’est prêt ».", demain: true },
    { t: "Quel nom pour l’adresse de ton site ?", aide: "Du genre tonnom.com. Donne un premier et un deuxième choix, au cas où.", demain: true },
    { t: "Tu as déjà acheté une adresse de site ?", choix: ["Oui", "Non"], aide: "Si oui, précise laquelle et chez qui. Sinon on t’explique comment faire. Elle doit être à ton nom, pas au nôtre.", demain: true },
    { t: "Le site est publié au nom de qui ?", aide: "Ton nom ou ta société, une adresse, et ton numéro de société si tu en as un. C’est pour la page des mentions légales, que tout le monde peut lire.", demain: true },
    { t: "Français et anglais, ça te va ?", choix: ["Oui", "Français seulement", "Une autre langue en plus"] },
    { t: "Tu veux savoir combien de gens visitent ton site ?", choix: ["Oui", "Non"] },
    { t: "Qui donne le feu vert avant la mise en ligne ?", demain: true },
  ] },
];
