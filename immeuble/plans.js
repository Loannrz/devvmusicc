// Les arrêts de la visite, un par écran de texte. Mètres de la maison : la coupe est en z = 0.
import { PORTES } from "./formes.js";
import { PIECES as P } from "./pieces.js";

// Les pièces. boite : la pièce vue de face [x0, y0, x1, y1]. cabine : hauteur de l'ascenseur. repere et etiquette : le trait de la page d'accueil.
export const PIECES_VUES = [
  { id: "styles", pieces: [P.salle], boite: [0.8, -3.5, 7.78, 3.32], cabine: -3.48, repere: [7.78, 2.35, 0], etiquette: [9.7, 2.9] },
  { id: "artistes", menu: "menuArtistes", pieces: [P.loges], boite: [-7.78, -3.5, -1.2, -0.28], cabine: -3.48, repere: [-7.78, -1.3, 0], etiquette: [-15.4, -1.75] },
  { id: "dates", menu: "menuDates", pieces: [P.rue], boite: [-14.6, -0.6, -8.4, 4.2], cabine: 0.02, repere: [-14.35, 2.6, -5], etiquette: [-15.4, 2.6] },
  { id: "annees", menu: "menuAnnees", pieces: [P.hall], boite: [-7.78, 0, -1.2, 3.32], cabine: 0.02, repere: [-7.78, 0.5, 0], etiquette: [-15.4, 0.4] },
  { id: "clubs", menu: "menuClubs", pieces: [P.clubA, P.clubB, P.clubC, P.clubD, P.clubE], boite: [-7.78, 3.5, 7.78, 6.9], cabine: 3.62, repere: [7.78, 5.3, 0], etiquette: [9.7, 6.1] },
  { id: "equipe", menu: "menuEquipe", pieces: [P.bureau], boite: [0.8, 7.1, 7.78, 11], cabine: 7.12, repere: [7.78, 8.6, 0], etiquette: [9.7, 9.2] },
  { id: "sons", menu: "menuSons", pieces: [P.studio], boite: [-7.78, 7.1, -1.2, 10.2], cabine: 7.12, repere: [-7.9, 8.75, 0], etiquette: [-9.5, 8.75] },
  { id: "booking", menu: "booking", pieces: [P.toit, P.enseigne], boite: [-8, 10.5, 4.3, 15.3], cabine: 9.3, repere: [-7.95, 11.5, 0], etiquette: [-9.5, 12.3] },
];
export const pieceDe = (id) => PIECES_VUES.find((e) => e.id === id);

export const placeAnnee = (i, n) => { const pas = 6.1 / Math.max(4, n); return { x: -7.52 + (i + 0.5 + Math.max(0, 4 - n) / 2) * pas, e: Math.min(1, pas / 1.6) }; };
export const POSTES = [1.95, 3.5, 5.3, 6.55];
// Où se place l'objectif dans chaque petit club, et la largeur à montrer sur un téléphone.
export const ALCOVES = [
  { x: -6.865, y: 5.15, h: 3.3, l: 1.75 }, { x: -4.38, y: 5.2, h: 3.0, l: 2.3 }, { x: -2, y: 5.05, h: 3.1, l: 1.62 }, { x: 2.65, y: 5.05, h: 3.05, l: 2.3, d: 0.08 }, { x: 6.25, y: 4.9, h: 3.1, t: -0.05, l: 2.3, d: 0.08, b: 0.15 },
];

// Un plan : cle (celle de data-plan), piece, jour (lumière du studio photo), lift (l'ascenseur monte ou descend avant d'arriver), vue(cadre, large).
export function creerPlans({ artistes, annees, clubs, equipe, sons }) {
  const suite = (id, n, fn) => Array.from({ length: n }, (_, i) => ({ cle: `${id}-${i + 1}`, piece: id, n: i, ...fn(i) }));
  return [
    { cle: "accueil", piece: "", jour: 1 },
    { cle: "styles", piece: "styles", jour: 0.82, vue: (c, g) => (g ? c([0.8, -3.5, 7.78, 3.32], -2.2, [0, 0.06, 0.6, 0.95], { lacet: -0.13 }) : c([1.5, -3.5, 7.1, 3.32], -2.2, [0, 0, 1, 1], { lacet: -0.1 })) },
    { cle: "artistes", piece: "artistes", jour: 0.6, vue: (c, g) => (g ? c([-7.78, -3.5, -1.2, -0.28], -2.6, [0.25, 0.09, 1.0, 0.97], { lacet: -0.07, tangage: 0.05, fov: 24 }) : c([-6.6, -3.5, -2.4, -0.28], -3.4, [0, 0.02, 1, 0.98], { fov: 26, tangage: 0.03 })) },
    ...suite("artistes", artistes, (i) => {
      const x = PORTES[i % 6], s = i % 6 < 3 ? 1 : -1;
      return { jour: 0.45, vue: (c, g) => (g ? c([x + s * 0.4 - 1.05, -3.5, x + s * 0.4 + 1.05, -1.12], -3.9, [0, 0.1, 1, 1], { fov: 46, tangage: 0.02, lacet: s * -0.06, net: 0, marge: 0.9 }) : c([x + s * 0.36 - 0.86, -3.5, x + s * 0.36 + 0.86, -1.2], -3.9, [0, 0.04, 1, 1], { fov: 46, tangage: 0.02 })) };
    }),
    { cle: "dates", piece: "dates", lift: 1, jour: 0.7, vue: (c, g) => (g ? c([-14.45, 0.05, -9.15, 3.75], -4.93, [0.375, 0.1, 0.99, 0.96], { lacet: 0.05, tangage: 0.03, net: 0, marge: 2 }) : c([-13.75, 0.2, -10.05, 3.5], -4.93, [0, 0.05, 1, 1], { lacet: 0.05, tangage: 0.03 })) },
    { cle: "annees", piece: "annees", jour: 0.62, vue: (c, g) => (g ? c([-7.72, 0.05, -1.26, 3.3], -5.56, [0, 0.07, 1, 1], { fov: 34, tangage: 0.02, net: 0, marge: 2, pres: 0.68 }) : c([-7.6, 0, -4.2, 3.2], -5.56, [0, 0.02, 1, 1], { fov: 34, tangage: 0.02, pres: 0.4 })) },
    ...suite("annees", annees, (i) => { const { x } = placeAnnee(i, annees); return { jour: 0.5, vue: (c, g, f) => c([x - (!g && f > 0.6 ? 0.9 : 0.6), 0.75, x + (!g && f > 0.6 ? 0.9 : 0.6), 2.75], -5.56, [0, 0, 1, 1], { fov: 34, tangage: 0, lacet: i % 2 ? 0.05 : -0.05, net: -1.9, marge: 0.3, flou: 1.6, pres: 0.56 }) }; }),
    { cle: "clubs", piece: "clubs", lift: 1, jour: 0.6, vue: (c, g) => (g ? c([-7.9, 3.5, -1.1, 6.95], -2, [0.35, 0.1, 1, 0.95], { lacet: -0.12, tangage: 0.03 }) : c([-6.0, 3.4, -1.1, 6.95], -2, [0, 0.03, 1, 0.98], { lacet: -0.05, tangage: 0.03 })) },
    ...suite("clubs", clubs, (i) => { const a = ALCOVES[i % 5]; return { jour: 0.4, n: i, vue: (c, g) => (g ? c([a.x - 1, a.y - a.h / 2, a.x + 1, a.y + a.h / 2], -4.6, [2 * (a.d ?? 0), 0, 1, 1 - (a.b ?? 0)], { fov: 44, tangage: a.t ?? 0.01, net: 0, marge: 2, pres: 0.12 }) : c([a.x - a.l / 2, a.y - 0.8, a.x + a.l / 2, a.y + 0.8], -4.6, [0, 0, 1, 1], { fov: 44, tangage: a.t ?? 0.01, pres: 0.12 })) }; }),
    { cle: "equipe", piece: "equipe", lift: 1, jour: 0.75, vue: (c, g) => (g ? c([0.6, 7.0, 7.9, 10.2], -0.4, [0.0, 0.06, 0.705, 0.98], { lacet: -0.1, tangage: 0.05, net: 2.6, marge: 4 }) : c([1.0, 7.1, 5.2, 10.4], -2.6, [0, 0.02, 1, 1], { tangage: 0.05 })) },
    ...suite("equipe", equipe, (i) => { const x = POSTES[i % 4], m = x + [0.45, 0, 0, -0.15][i % 4]; return { jour: 0.65, vue: (c, g) => (g ? c([m - 1.5, 7.3, m + 1.5, 9.68], -2.6, [0.1, 0.1, 0.9, 1], { fov: 30, tangage: 0.05, lacet: i % 2 ? 0.06 : -0.06, net: 0.3, marge: 1.6 }) : c([x - 0.95, 7.12, x + 0.95, 9.6], -2.6, [0, 0, 1, 1], { fov: 30, tangage: 0.05 })) }; }),
    { cle: "sons", piece: "sons", jour: 0.5, vue: (c, g) => (g ? c([-8, 7.1, -1.3, 10.1], -0.4, [0.35, 0.06, 1.01, 0.98], { lacet: -0.1, tangage: 0.04, net: 2.8, marge: 4 }) : c([-6.6, 7.1, -2.4, 10.2], -3.4, [0, 0.02, 1, 1], { fov: 24, tangage: 0.04 })) },
    ...(sons ? [{ cle: "sons-1", piece: "sons", jour: 0.35, vue: (c, g) => (g ? c([-6.1, 7.68, -2.9, 9.78], -5.1, [0.13, 0.05, 1, 1], { fov: 34, tangage: 0.06, lacet: 0.1, net: 0.2, marge: 1.4, pres: 0.4 }) : c([-5.6, 7.8, -3.4, 9.75], -5.1, [0, 0, 1, 1], { fov: 34, tangage: 0.06, lacet: 0.06, pres: 0.4 })) }] : []),
    { cle: "booking", piece: "booking", recul: 1, jour: 0.045, vue: (c, g, f, h) => (g ? c([-7.9, 10.3, 4.4, 15.4], -2.2, h < 500 ? [0.05, 0.68, 0.95, 1.27] : h < 760 ? [0.05, 0.53, 0.95, 1.115] : [0.05, 0.48, 0.95, 1.065], { lacet: -0.12, tangage: -0.02 }) : c([-7.7, 10.4, 4.5, 15.3], -2.2, [0.01, 0.02, 0.99, 0.6], { lacet: -0.06, tangage: 0 })) },
    { cle: "fin", piece: "booking", fin: 1, jour: 0.06 },
  ].map((p, i) => ({ ...p, i, cabine: p.piece ? pieceDe(p.piece).cabine : 0 }));
}

// Fait entrer une boîte de la maison dans une zone de l'écran (fractions, y vers le bas).
export function vueDe(plan, large, l, h, haut, bande) {
  if (!plan.vue) {
    const f = plan.fin, libre = h - bande - haut, v = large
      ? { cible: [-1.6, 5.15, -2.5], h: Math.max(21.6, 27.4 / (l / h)), lacet: -0.25, tangage: 0.12, dx: l / h > 1.55 ? 0.055 : 0.03, dy: 0 }
      : { cible: [0, 5.1, -2.5], h: Math.max(h < 640 ? 46 : h < 800 ? 43 : 38, 17.6 / (l / h)), lacet: -0.2, tangage: 0.1, dx: 0, dy: -0.05 };
    return { ...v, net: 1.6, marge: 5.2, flou: 0.8, fov: 20, pres: 0.45, ...(f && (large ? { lacet: 0.2, tangage: 0.06, dx: 0.2, h: v.h * 1.22, dy: -0.035 } : { lacet: 0.16, tangage: 0.06, dy: 0.5 - (haut + libre / 2) / h, h: Math.max((21.5 * h) / libre, 17.2 / (l / h)) })) };
  }
  const cadre = ([x0, y0, x1, y1], z, r, o = {}) => {
    // Au téléphone et en tablette debout, la zone libre va de l'en-tête à la bande de texte.
    const [u0, v0, u1, v1] = large ? r : [r[0], (haut + r[1] * (h - bande - haut)) / h, r[2], (haut + r[3] * (h - bande - haut)) / h];
    const vis = Math.max((y1 - y0) / (v1 - v0) * (large ? 1 : 0.001), (x1 - x0) / (u1 - u0) / (l / h));
    return { cible: [(x0 + x1) / 2, (y0 + y1) / 2, z], h: vis, lacet: 0, tangage: 0.055, net: 0.2, marge: 2.3, flou: 0.8, fov: 20, pres: 0.45, dx: (u0 + u1) / 2 - 0.5, dy: 0.5 - (v0 + v1) / 2, ...o };
  };
  return plan.vue(cadre, large, l / h, h);
}
export const vueCage = (y, h) => ({ cible: [-0.2, y, -1.6], h, lacet: 0.16, tangage: 0.03, dx: 0, dy: 0, net: 0, marge: 1.6, flou: 1, fov: 28, pres: 0.4 });
