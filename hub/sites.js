/* ============================================================================
   LES SIX CARTES DE LA PAGE DE GARDE. Tout se change ici.

   nom, phrase : ce qui est écrit sous l'affiche, en français et en anglais
   adresse     : la page ouverte au clic
   papier      : couleur de l'affiche pendant que son image arrive
   ambiance    : couleur de la lumière dans la pièce quand l'affiche est devant.
                 Garde une couleur claire, le texte noir est posé dessus.
   video       : true si public/hub/<site>.mp4 existe. Sinon, laisse false.

   L'image vient toujours de public/hub/<site>.jpg : 1200 x 1500, 200 Ko au plus.
   La vidéo : même format 4/5, muette, courte, 1,5 Mo au plus.
   Pour changer l'ordre, déplace le bloc entier : les numéros suivent.
   ========================================================================== */

export const sites = [
  {
    site: "japon",
    nom: { fr: "Japon", en: "Japan" },
    phrase: { fr: "Une promenade sous les cerisiers, de l’aube à la nuit.", en: "A walk under the cherry trees, from dawn to night." },
    adresse: "/japon/", papier: "#efc3ce", ambiance: "#ffd9e0", video: false,
  },
  {
    site: "vinyle",
    nom: { fr: "Vinyle", en: "Vinyl" },
    phrase: { fr: "La collection en vrais disques, sur un vert profond.", en: "The collection as real records, on deep green." },
    adresse: "/vinyle/", papier: "#12392a", ambiance: "#cfeedd", video: false,
  },
  {
    site: "verre",
    nom: { fr: "Verre", en: "Glass" },
    phrase: { fr: "Le logo coulé dans un verre épais, clair et froid.", en: "The logo cast in thick glass, clear and cold." },
    adresse: "/verre/", papier: "#c9dcea", ambiance: "#dff2ff", video: false,
  },
  {
    site: "lumiere",
    nom: { fr: "Lumière", en: "Light" },
    phrase: { fr: "Une photo en pose longue qu’on traverse.", en: "A long-exposure photo you walk through." },
    adresse: "/lumiere/", papier: "#14191b", ambiance: "#c2c8d2", video: false,
  },
  {
    site: "immeuble",
    nom: { fr: "Immeuble", en: "Building" },
    phrase: { fr: "Une maquette coupée en deux, une pièce par section.", en: "A scale model cut in half, one room per section." },
    adresse: "/immeuble/", papier: "#c6cfd3", ambiance: "#f1f2ee", video: false,
  },
  {
    site: "actuel",
    nom: { fr: "Années", en: "Years" },
    phrase: { fr: "Le site actuel, bleu, rouge et crème, année après année.", en: "The current site, blue, red and cream, year after year." },
    adresse: "/actuel/", papier: "#1b35ff", ambiance: "#d3dcff", video: false,
  },
];

export const textes = {
  fr: { titre: "Six sites, un\u00a0seul\u00a0à\u00a0garder.", page: "DEVV, six sites", langue: "Langue", reperes: "Choisir une carte" },
  en: { titre: "Six sites, one\u00a0to\u00a0keep.", page: "DEVV, six sites", langue: "Language", reperes: "Choose a card" },
};
