// La maison de DEVV, coupée en deux. Unité : le mètre de la vraie maison. La coupe est en z = 0, la maison part vers -z.
import { creerTrousse } from "./trousse.js";
import { meubler } from "./meubles.js";

import { arc, CREUX } from "./formes.js";
import { PIECES } from "./pieces.js";
export { PIECES };

// Lumière du studio photo : une grande source douce, haute, devant à gauche, et un fond clair.
const d = [-0.5, 1.05, 0.72], l = Math.hypot(...d);
export const LUMIERE = { direction: d.map((v) => v / l), cosinus: 0.955, cle: [1.12, 1.03, 0.94], haut: [0.42, 0.42, 0.44], bas: [0.3, 0.26, 0.24] };

export const C = {
  platre: "#efe8dc", papier: "#f5f1e8", creme: "#e8dcc4", kraft: "#b98f5f", kraft2: "#a67d4e", bouleau: "#d9bf97", terre: "#ab523a", brique: "#9c4630",
  moutarde: "#d39a2c", canard: "#1d5f6b", cacao: "#46291f", rose: "#d9a698", nuit: "#1c1a1c", laiton: "#c9a25a", vert: "#4f6b46", corail: "#d9694a", rouge: "#a32a22",
};

export const FOND = -5.6;

export function construire({ densite = 48 } = {}) {
  const k = creerTrousse(densite), { MAT } = k;
  const P = PIECES;

  /* ---------- La masse : dalles, murs, voûtes, d'une seule découpe ---------- */

  const trous = [
    [P.salle, "#e2cdb8"], [P.loges, "#e9d9b8"], [P.hall, C.platre], [P.clubA, "#cfdad6"], [P.clubB, "#e6b9a6"], [P.clubC, "#dcbf83"], [P.clubD, "#e3a998"], [P.clubE, "#c9d2bd"], [P.studio, C.creme], [P.cage, "#e8d9bd"],
  ].map(([piece, c]) => [piece, CREUX[piece], c]);
  const contour = [[-8, -3.78], [8, -3.78], [8, 9.7], [7.78, 9.7], [7.78, 7.1], [0.8, 7.1], ...arc(-0.2, 11.7, 1, 0, Math.PI, 18), [-1.2, 10.5], [-8, 10.5]];
  k.decoupe([contour, ...trous.map((t) => t[1])], FOND, 0, {
    c: C.platre, sauf: "z", avant: { c: C.terre, d: 0.8 },
    tranches: [{ c: C.platre, d: 0.7 }, ...trous.map(([piece, , c]) => ({ piece, c }))],
  });

  /* ---------- Le mur du fond, percé de fenêtres rondes ---------- */

  const ronds = [[-2.55, 8.85, 0.42], [1.72, 8.75, 0.5], [6.75, 8.75, 0.5], [-0.2, 11.65, 0.42]];
  const fond = [[-8, -3.78], [8, -3.78], [8, 9.7], [0.8, 9.7], ...arc(-0.2, 11.7, 1, 0, Math.PI, 18), [-1.2, 10.5], [-8, 10.5]];
  k.decoupe([fond, ...ronds.map(([x, y, r]) => arc(x, y, r, 0, Math.PI * 2, 28).slice(0, -1))], FOND - 0.22, FOND, { c: C.platre, avant: { rien: 1 }, sauf: "Z" });
  // Côté pièce, chaque fond est un papier à part, avec sa couleur et sa lampe.
  const papiers = {
    [P.salle]: "#7d3423", [P.loges]: C.moutarde, [P.hall]: "#1f4e53", [P.clubA]: "#5e9296", [P.clubB]: "#c46a52", [P.clubC]: C.moutarde,
    [P.clubD]: "#a83f34", [P.clubE]: "#6d8a66", [P.studio]: "#caa77c", [P.cage]: "#d9c49c",
  };
  for (const [piece, forme] of trous) {
    k.dans(piece, 1, () => {
      const dedans = ronds.filter(([x, y]) => { const xs = forme.map((p) => p[0]), ys = forme.map((p) => p[1]); return x > Math.min(...xs) && x < Math.max(...xs) && y > Math.min(...ys) && y < Math.max(...ys); });
      k.decoupe([forme, ...dedans.map(([x, y, r]) => arc(x, y, r, 0, Math.PI * 2, 28).slice(0, -1))], FOND, FOND + 0.03, { c: papiers[piece], sauf: "z", avant: { nom: `mur${piece}` }, tranche: { rien: 1 } });
    });
  }
  k.dans(P.bureau, 1, () => k.decoupe([CREUX[P.bureau], ...ronds.slice(1, 3).map(([x, y, r]) => arc(x, y, r, 0, Math.PI * 2, 28).slice(0, -1))], FOND, FOND + 0.03, { c: "#7fa5a5", sauf: "z", avant: { nom: `mur${P.bureau}` }, tranche: { rien: 1 } }));

  meubler(k);

  /* ---------- Le terrain : des cartons empilés, coupés eux aussi ---------- */

  k.dans(P.dehors, 0.55, () => {
    const pas = 0.325;
    for (let i = 0; i < 12; i++) {
      const y = -3.9 + i * pas, c = i % 3 === 1 ? C.kraft2 : C.kraft;
      const g = -14.7 + Math.sin(i * 2.1) * 0.12, dr = 8.48 + Math.sin(i * 1.7 + 1) * 0.1;
      const z0 = -7.4 + Math.sin(i * 1.3) * 0.1, zz = Math.sin(i * 3.1) * 0.02;
      const m = { mat: MAT.ondule, c, sauf: i === 11 ? "y" : "" };
      k.boite((g - 8.01) / 2, y, (z0 + zz) / 2, -8.01 - g, pas - 0.004, zz - z0, m);
      k.boite((dr + 8.01) / 2, y, (z0 + zz) / 2, dr - 8.01, pas - 0.004, zz - z0, m);
      k.boite(0, y, (z0 - 5.84) / 2, 16, pas - 0.004, -5.84 - z0, { ...m, sauf: "xXZ" });
    }
    k.boite(-3.15, -4.42, -3.25, 24.9, 0.52, 10.1, { mat: MAT.bois, c: C.bouleau, sauf: "y", faces: { Z: { c: "#c9a878" } } });
  });
  // La table du studio : une feuille de papier sans fin.
  k.dans(P.dehors, 0.16, () => k.plan([-46, -4.42, 34], [92, 0, 0], [0, 0, -78], { mat: MAT.sol, c: "#b39d95" }));

  const largeur = densite > 60 ? 4096 : densite > 28 ? 2048 : 1024;
  const hauteur = Math.ceil(k.ranger(largeur) / 4) * 4;
  return { ...k, largeur, hauteur };
}
