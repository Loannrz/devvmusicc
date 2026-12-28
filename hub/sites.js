/* ============================================================================
   LES SIX CARTES DE LA PAGE DE GARDE. Tout se change ici.

   nom, phrase : ce qui est écrit sous l'affiche, en français et en anglais
   note, avis  : votre note sur 10 (avec un point : 8.5) et votre avis, lus par DEVV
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
    note: 7,
    avis: { fr: "Magnifique. C’est pas vraiment la DA, mais tu aimes bien le Japon et le site est magnifique.", en: "Beautiful. Not really the look, but you like Japan and the site is beautiful." },
    adresse: "/japon/", papier: "#efc3ce", ambiance: "#ffd9e0", video: false,
  },
  {
    site: "vinyle",
    nom: { fr: "Vinyle", en: "Vinyl" },
    phrase: { fr: "La collection en vrais disques, sur un vert profond.", en: "The collection as real records, on deep green." },
    note: 6,
    avis: { fr: "Un site dans l’univers musical. Sinon sans plus, mais de belles animations, cohérentes avec un DJ.", en: "A site from the world of music. Otherwise nothing special, but nice animations that suit a DJ." },
    adresse: "/vinyle/", papier: "#12392a", ambiance: "#cfeedd", video: false,
  },
  {
    site: "verre",
    nom: { fr: "Verre", en: "Glass" },
    phrase: { fr: "Le logo coulé dans un verre épais, clair et froid.", en: "The logo cast in thick glass, clear and cold." },
    note: 5,
    avis: { fr: "On pense que tu peux aimer, mais sans plus, il y a mieux.", en: "We think you might like it, but nothing special, there are better ones." },
    adresse: "/verre/", papier: "#c9dcea", ambiance: "#dff2ff", video: false,
  },
  {
    site: "lumiere",
    nom: { fr: "Lumière", en: "Light" },
    phrase: { fr: "Une photo en pose longue qu’on traverse.", en: "A long-exposure photo you walk through." },
    note: 8.5,
    avis: { fr: "Magnifique, le site, avec ta DA de couleurs, etc. Mais le site d’après est vachement plus joli.", en: "A beautiful site, with your colours and so on. But the next one is way prettier." },
    adresse: "/lumiere/", papier: "#14191b", ambiance: "#c2c8d2", video: false,
  },
  {
    site: "immeuble",
    nom: { fr: "Immeuble", en: "Building" },
    phrase: { fr: "Une maquette coupée en deux, une pièce par section.", en: "A scale model cut in half, one room per section." },
    note: 9.5,
    avis: { fr: "Le meilleur site en termes de visuel et d’animation, rien de mieux. Moins dans la DA, cependant c’est juste un site vitrine, donc on s’en fout un peu.", en: "The best site for visuals and animation, nothing beats it. Less in line with the look, but it’s just a showcase site, so we don’t really care." },
    adresse: "/immeuble/", papier: "#c6cfd3", ambiance: "#f1f2ee", video: false,
  },
  {
    site: "actuel",
    nom: { fr: "Années", en: "Years" },
    phrase: { fr: "Le site actuel, bleu, rouge et crème, année après année.", en: "The current site, blue, red and cream, year after year." },
    note: 3,
    avis: { fr: "Le premier site qu’on avait fait, pas ouf.", en: "The first site we made, not great." },
    adresse: "/actuel/", papier: "#1b35ff", ambiance: "#d3dcff", video: false,
  },
];

export const textes = {
  fr: { titre: "Six sites, un\u00a0seul\u00a0à\u00a0garder.", page: "DEVV, six sites", langue: "Langue", reperes: "Choisir une carte", avis: "Notre avis\u00a0: " },
  en: { titre: "Six sites, one\u00a0to\u00a0keep.", page: "DEVV, six sites", langue: "Language", reperes: "Choose a card", avis: "Our take: " },
};
