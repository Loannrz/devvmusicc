// Les textes propres à ce site. Le reste vient de src/contenu.js.
export const TEXTES = {
  fr: {
    onglet: "DEVV, la maison",
    titre: ["La maison", "de DEVV"],
    intro: "Une maquette coupée en deux, une pièce par morceau de sa vie de DJ.",
    descendre: "Prendre l’ascenseur",
    plan: "Plan de la maison", ouvrir: "Menu et plan de la maison", fermer: "Fermer",
    pieces: { styles: "La grande salle", artistes: "Les loges", dates: "La rue", annees: "Le hall", clubs: "Les petits clubs", equipe: "Le bureau", sons: "Le studio", booking: "Le toit" },
    sections: { styles: "Styles" },
    salle: "Lance un son. Le lustre et le soleil de papier suivent les basses.",
    vumetre: "Les aiguilles suivent les basses et les voix. Les barres dessinent le son qui passe.",
    precedent: "Son précédent", suivant: "Son suivant", avancer: (titre) => `Avancer dans ${titre}`,
    prochaine: "Prochaine date",
    fin: "La maison reste allumée.", entree: "Revenir à l’entrée",
    maquette: "Maquette d’un immeuble coupé en deux, avec DEVV en carton dans la grande salle, l’ascenseur, la rue et sur le toit.",
  },
  en: {
    onglet: "DEVV, the house",
    titre: ["The house", "of DEVV"],
    intro: "A scale model cut in half, one room for each part of life as a DJ.",
    descendre: "Take the lift",
    plan: "Floor plan", ouvrir: "Menu and floor plan", fermer: "Close",
    pieces: { styles: "The main room", artistes: "The dressing rooms", dates: "The street", annees: "The hall", clubs: "The small clubs", equipe: "The office", sons: "The studio", booking: "The roof" },
    sections: { styles: "Styles" },
    salle: "Play a track. The chandelier and the paper sun follow the bass.",
    vumetre: "The needles follow the bass and the vocals. The bars show the sound as it plays.",
    precedent: "Previous track", suivant: "Next track", avancer: (titre) => `Seek in ${titre}`,
    prochaine: "Next date",
    fin: "The lights stay on.", entree: "Back to the front door",
    maquette: "Scale model of a building cut in half, with cardboard cut-outs of DEVV in the main room, the lift, the street and on the roof.",
  },
};

