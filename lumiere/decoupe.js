// Le rythme de chaque chapitre, partagé par le texte et la scène. x va de 0 à 1 dans la section.
const borne = (x, a, b) => Math.min(b, Math.max(a, x));

// Clubs : le titre dans le noir, un éclair par club, puis on recule pour voir toute la planche.
// u < 0 : titre. De 0 à n : club en cours. Au-delà de n : recul.
export const TITRE_CLUBS = 0.62, RECUL_CLUBS = 0.95;
export const pasClubs = (x, n) => x * (n + TITRE_CLUBS + RECUL_CLUBS) - TITRE_CLUBS;
export const clubActif = (x, n) => { const u = pasClubs(x, n); return u < 0 ? -1 : u > n + 0.12 ? n : Math.min(n - 1, Math.floor(u)); };

// Artistes : le premier nom est déjà écrit quand on arrive.
export const pasArtistes = (x, n) => borne(x, 0, 1) * (n - 0.35);
export const artisteActif = (x, n) => borne(Math.floor(pasArtistes(x, n)), 0, n - 1);
