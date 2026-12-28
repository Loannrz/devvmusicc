// Les quelques mots propres à ce site. Tout le reste vient de src/contenu.js.
export const TEXTES = {
  fr: { metier: "DJ", ouverture: "Ouverture", promenade: "Le chemin", reseaux: "Réseaux", avancee: "Position dans le morceau", sur: "sur", sonAVenir: "Écoute à venir" },
  en: { metier: "DJ", ouverture: "Opening", promenade: "The path", reseaux: "Social", avancee: "Position in the track", sur: "of", sonAVenir: "Audio coming soon" },
};
// Les années qui ont une vidéo dans public/media/annees. En ajouter une ici quand on dépose le fichier.
export const FILMS = [2019, 2021, 2026];
// Où regarder dans chaque photo d'année quand elle est coupée pour la toile (0 = gauche ou haut, 1 = droite ou bas).
export const REGARD = { 2019: [0.5, 0.5], 2021: [0.5, 0.5], 2025: [0.5, 0.3], 2026: [0.5, 0.35] };
