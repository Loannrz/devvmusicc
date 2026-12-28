// Dessine les personnes en papier découpé (immeuble/gens.js). Aucun visage, seulement des contours et quelques fentes.
// node immeuble/calcul/silhouettes.mjs <dossier de travail>
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { forme } from "./contours.mjs";

const travail = process.argv[2], PAS = 0.0045, LG = 470, HG = 480;

/* ---------- Formes de base : [distance, fondu] ---------- */

const membre = (ax, ay, ra, bx, by, rb, doux = 0.02) => [(x, y) => {
  const [ux, uy] = [bx - ax, by - ay], t = Math.min(1, Math.max(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1)));
  return Math.hypot(x - ax - ux * t, y - ay - uy * t) - (ra + (rb - ra) * t);
}, doux];
const poly = (p, r = 0.008, doux = 0.004) => [(x, y) => {
  let d = 9, dans = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[j], [bx, by] = p[i], ux = bx - ax, uy = by - ay;
    const t = Math.min(1, Math.max(0, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy || 1)));
    d = Math.min(d, Math.hypot(x - ax - ux * t, y - ay - uy * t));
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) dans = !dans;
  }
  return (dans ? -d : d) - r;
}, doux];
const trou = (...f) => f.map(([d]) => [d, -1]);
// Une fente fine le long d'une ligne, comme un trait de scalpel qui se resserre au bout.
const fente = (pts, r = 0.0055) => trou(...pts.slice(1).map((p, i) => membre(...pts[i], r, ...p, i === pts.length - 2 ? 0.0025 : r)));

/* ---------- Le corps ---------- */

// La main suit l'avant-bras, puis tient ce qu'on lui donne.
function main([cx, cy], [mx, my], quoi = "souple", pouce = 1) {
  const l = Math.hypot(mx - cx, my - cy) || 1, [u, v] = [(mx - cx) / l, (my - cy) / l], [n, m] = [-v * pouce, u * pouce];
  const p = (a, b) => [mx + u * a + n * b, my + v * a + m * b];
  const doigts = (liste) => liste.map(([a, b, c, d, r = 0.0085]) => membre(...p(a, b), r + 0.002, ...p(c, d), r, 0.006));
  const paume = membre(...p(0.0, 0), 0.026, ...p(0.045, 0.002), 0.03, 0.012), gros = membre(...p(0.015, 0.018), 0.012, ...p(0.062, 0.048), 0.008, 0.01);
  if (quoi === "rien") return [];
  if (quoi === "ouverte") return [paume, gros, ...doigts([[0.05, 0.02, 0.115, 0.036], [0.055, 0.006, 0.13, 0.01], [0.055, -0.009, 0.122, -0.016], [0.045, -0.022, 0.1, -0.04]])];
  if (quoi === "doigt") return [paume, gros, ...doigts([[0.045, 0.014, 0.135, 0.016, 0.009]])];
  if (quoi === "verre") return [membre(...p(0.02, 0), 0.034, ...p(0.04, 0), 0.034, 0.012), poly([[mx + u * 0.03 - 0.026, my + v * 0.03 - 0.045], [mx + u * 0.03 + 0.026, my + v * 0.03 - 0.045], [mx + u * 0.03 + 0.036, my + v * 0.03 + 0.095], [mx + u * 0.03 - 0.036, my + v * 0.03 + 0.095]], 0.003, 0.002)];
  if (quoi === "coupe") return [membre(...p(0.02, 0), 0.03, ...p(0.035, 0), 0.03, 0.012), membre(mx + u * 0.035, my, 0.0065, mx + u * 0.035, my + 0.12, 0.0065, 0.004), poly([[mx + u * 0.035 - 0.018, my + 0.11], [mx + u * 0.035 + 0.018, my + 0.11], [mx + u * 0.035 + 0.032, my + 0.2], [mx + u * 0.035 - 0.032, my + 0.2]], 0.004, 0.003)];
  if (quoi === "tel") return [membre(...p(0.02, 0), 0.032, ...p(0.04, 0), 0.032, 0.012), poly([p(0.035, -0.055), p(0.1, -0.055), p(0.1, 0.085), p(0.035, 0.085)], 0.006, 0.002)];
  if (quoi === "poing") return [membre(...p(0.015, 0), 0.034, ...p(0.035, 0), 0.036, 0.012)];
  return [paume, gros, membre(...p(0.045, 0.002), 0.026, ...p(0.098, -0.004), 0.014, 0.01)];
}
const chaussure = (x, y, s, talon = 0, pointe = 0) => poly([[x - s * 0.06, y - 0.055 + talon], [x + s * 0.02, y - 0.055 + talon * 0.4], [x + s * 0.17, y - 0.055 + pointe], [x + s * 0.185, y - 0.035 + pointe], [x + s * 0.15, y - 0.01 + pointe], [x + s * 0.05, y + 0.03 + talon * 0.5], [x - s * 0.055, y + 0.03 + talon]], 0.007, 0.012);

const COIFFES = {
  court: (x, y, s) => [membre(x - s * 0.018, y + 0.045, 0.082, x + s * 0.012, y + 0.05, 0.078, 0.01)],
  carre: (x, y, s) => [membre(x - s * 0.02, y + 0.04, 0.098, x + s * 0.012, y + 0.045, 0.086, 0.01), poly([[x - s * 0.115, y + 0.04], [x + s * 0.02, y + 0.05], [x - s * 0.01, y - 0.11], [x - s * 0.125, y - 0.12]], 0.012, 0.01)],
  long: (x, y, s) => [membre(x - s * 0.02, y + 0.04, 0.095, x + s * 0.012, y + 0.045, 0.084, 0.01), poly([[x - s * 0.105, y + 0.05], [x + s * 0.0, y + 0.03], [x - s * 0.03, y - 0.2], [x - s * 0.09, y - 0.34], [x - s * 0.17, y - 0.3], [x - s * 0.14, y - 0.12]], 0.012, 0.012)],
  chignon: (x, y, s) => [...COIFFES.court(x, y, s), membre(x - s * 0.075, y + 0.115, 0.045, x - s * 0.085, y + 0.125, 0.045, 0.01)],
  queue: (x, y, s) => [...COIFFES.court(x, y, s), poly([[x - s * 0.07, y + 0.09], [x - s * 0.12, y + 0.1], [x - s * 0.18, y + 0.02], [x - s * 0.17, y - 0.13], [x - s * 0.135, y - 0.05], [x - s * 0.09, y + 0.03]], 0.012, 0.01)],
  boucles: (x, y, s) => [[0, 0.075, 0.075], [-0.075, 0.055, 0.07], [0.055, 0.08, 0.055], [-0.11, 0, 0.055], [-0.09, -0.06, 0.05], [-0.04, 0.115, 0.06], [0.03, 0.12, 0.05]].map(([a, b, r]) => membre(x + s * a, y + b, r, x + s * a, y + b, r, 0.008)),
  casquette: (x, y, s) => [membre(x - s * 0.018, y + 0.045, 0.086, x + s * 0.012, y + 0.05, 0.08, 0.01), poly([[x + s * 0.04, y + 0.075], [x + s * 0.165, y + 0.045], [x + s * 0.17, y + 0.035], [x + s * 0.05, y + 0.035]], 0.007, 0.006)],
  bonnet: (x, y, s) => [membre(x - s * 0.022, y + 0.055, 0.09, x + s * 0.006, y + 0.07, 0.082, 0.01), poly([[x - s * 0.11, y + 0.03], [x + s * 0.09, y + 0.05], [x + s * 0.088, y + 0.075], [x - s * 0.112, y + 0.058]], 0.008, 0.003)],
  capuche: (x, y, s) => [poly([[x + s * 0.07, y - 0.09], [x + s * 0.085, y + 0.07], [x + s * 0.03, y + 0.14], [x - s * 0.07, y + 0.13], [x - s * 0.135, y + 0.04], [x - s * 0.15, y - 0.11], [x - s * 0.06, y - 0.18]], 0.016, 0.02)],
  casque: (x, y, s) => [...COIFFES.court(x, y, s), poly([[x - s * 0.05, y + 0.12], [x + s * 0.0, y + 0.145], [x + s * 0.045, y + 0.13], [x + s * 0.0, y + 0.1]], 0.008, 0.004)],
  chapeau: (x, y, s) => [membre(x - s * 0.005, y + 0.06, 0.07, x, y + 0.12, 0.066, 0.006), poly([[x - s * 0.16, y + 0.05], [x + s * 0.16, y + 0.05], [x + s * 0.15, y + 0.068], [x - s * 0.15, y + 0.068]], 0.007, 0.004)],
};

// Une personne. profil : tournée vers s (1 = droite). Sinon de face ou de dos.
// bras : [coude, main, objet, sens du pouce]. jambes : [genou, cheville, sens du pied, talon levé].
function personne({ profil = true, s = 1, tete, cou, ep, taille, bassin, bras = [], jambes = [], coiffe = "court", ample = 1, haut = 1, plus = [], moins = [] }) {
  const f = [], [tx, ty] = tete;
  f.push(membre(tx, ty + 0.045, 0.079, tx + s * (profil ? 0.028 : 0.0), ty - 0.028, 0.055, 0.02));
  if (profil) f.push(membre(tx + s * 0.055, ty - 0.055, 0.026, tx + s * 0.045, ty - 0.05, 0.028, 0.02));
  f.push(membre(tx - s * (profil ? 0.022 : 0), ty - 0.05, 0.044, ...cou, 0.054, 0.02), ...COIFFES[coiffe](tx, ty, s));
  const epaules = profil ? [ep ?? cou, ep ?? cou].map(([x, y]) => [x, y - 0.045]) : [[cou[0] - 0.165, cou[1] - 0.055], [cou[0] + 0.165, cou[1] - 0.055]];
  if (ep && !profil) epaules.splice(0, 2, ...ep);
  if (profil) f.push(membre(cou[0], cou[1] - 0.09, 0.098 * haut, (cou[0] + taille[0]) / 2 + s * 0.02, (cou[1] + taille[1]) / 2, 0.112 * haut, 0.03), membre((cou[0] + taille[0]) / 2 + s * 0.01, (cou[1] + taille[1]) / 2, 0.108 * haut, ...taille, 0.09 * haut, 0.03), membre(...taille, 0.09 * haut, ...bassin, 0.108, 0.03));
  else {
    f.push(membre(...epaules[0], 0.052, ...epaules[1], 0.052, 0.05), membre(cou[0] - 0.05, cou[1] - 0.02, 0.05, cou[0] + 0.05, cou[1] - 0.02, 0.05, 0.05));
    for (const k of [-1, 1]) f.push(membre(cou[0] + k * 0.075, cou[1] - 0.13, 0.088, taille[0] + k * 0.055 * haut, taille[1], 0.078, 0.04), membre(taille[0] + k * 0.055 * haut, taille[1], 0.078, bassin[0] + k * 0.062, bassin[1], 0.092, 0.03));
  }
  jambes.forEach(([g, c, sens = s, talon = 0, pointe = 0], k) => {
    const h = profil ? bassin : [bassin[0] + (k ? 0.075 : -0.075), bassin[1] - 0.02];
    f.push(membre(...h, 0.096, ...g, 0.062 * ample, 0.02), membre(...g, 0.058 * ample, ...c, 0.041 + (ample - 1) * 0.05, 0.004), chaussure(c[0], c[1], sens, talon, pointe));
  });
  bras.forEach(([c, m, quoi, pouce], k) => { const e = epaules[k]; f.push(membre(...e, 0.055, ...c, 0.043, 0.02), membre(...c, 0.043, ...m, 0.03, 0.02), ...main(c, m, quoi, pouce)); });
  return [...f, ...plus, ...moins.flat()];
}

/* ---------- Les poses ---------- */

const D = 0.055; // hauteur de la cheville
const socle = (a, b) => poly([[a, -0.004], [b, -0.004], [b, 0.02], [a, 0.02]], 0.002, 0.004); // une bande de carton relie les pieds
const POSES = {
  // Un verre à la main, en appui sur une jambe.
  verre: personne({ tete: [0.03, 1.6], cou: [0, 1.46], taille: [0, 1.08], bassin: [-0.01, 0.93], coiffe: "bonnet", ample: 1.15,
    bras: [[[-0.09, 1.13], [0.0, 0.93], "rien"], [[0.03, 1.13], [0.24, 1.2], "verre"]], jambes: [[[-0.03, 0.5], [-0.09, D]], [[0.07, 0.52], [0.09, D]]],
    moins: [fente([[0.012, 1.36], [-0.03, 1.17], [-0.045, 1.09]]), fente([[0.07, 1.09], [0.16, 1.125]])] }),
  // Parle avec les mains.
  parle: personne({ tete: [0.05, 1.62], cou: [0.0, 1.48], taille: [-0.02, 1.09], bassin: [-0.03, 0.94], coiffe: "carre",
    bras: [[[0.02, 1.14], [0.26, 1.22], "ouverte", 1], [[-0.05, 1.12], [0.21, 1.03], "ouverte", 1]], jambes: [[[0.0, 0.5], [0.05, D]], [[-0.06, 0.5], [-0.14, D]]],
    plus: [poly([[-0.13, 0.98], [0.09, 0.98], [0.14, 0.62], [-0.17, 0.62]], 0.02, 0.03)], moins: [fente([[-0.1, 0.61], [-0.07, 0.8]]), fente([[0.06, 0.61], [0.045, 0.75]])] }),
  // Écoute, bras croisés.
  ecoute: personne({ s: -1, tete: [-0.04, 1.64], cou: [0, 1.5], taille: [0.01, 1.1], bassin: [0.02, 0.95], coiffe: "court", ample: 1.1,
    bras: [[[0.05, 1.2], [-0.13, 1.17], "souple"], [[0.0, 1.17], [-0.14, 1.25], "rien"]], jambes: [[[0.0, 0.5], [0.05, D]], [[-0.04, 0.52], [-0.08, D]]],
    plus: [membre(-0.15, 1.23, 0.045, 0.02, 1.19, 0.05, 0.02)], moins: [fente([[-0.17, 1.2], [-0.02, 1.16], [0.045, 1.17]]), fente([[0.03, 1.4], [0.085, 1.24]])] }),
  // Accoudé au bar, une jambe croisée.
  accoude: personne({ tete: [0.24, 1.55], cou: [0.14, 1.42], taille: [-0.06, 1.1], bassin: [-0.14, 0.95], coiffe: "casquette",
    bras: [[[0.25, 1.11], [0.44, 1.14], "verre"], [[0.03, 1.13], [-0.1, 1.0], "rien"]], jambes: [[[-0.1, 0.5], [-0.19, D]], [[0.05, 0.55], [0.06, 0.09], 1, 0.07, -0.02]],
    moins: [fente([[0.11, 1.34], [0.055, 1.18], [0.02, 1.13]]), fente([[-0.02, 0.86], [-0.06, 0.62]])] }),
  // Assise sur un tabouret haut (0,74), un verre à la main.
  tabouret: personne({ tete: [-0.02, 1.52], cou: [-0.05, 1.38], taille: [-0.05, 1.0], bassin: [-0.03, 0.86], coiffe: "long",
    bras: [[[0.02, 1.07], [0.21, 1.16], "coupe"], [[-0.12, 1.06], [0.04, 0.98], "souple"]], jambes: [[[0.35, 0.83], [0.3, 0.42], 1, 0, -0.02], [[0.33, 0.8], [0.42, 0.41], 1, 0, -0.03]],
    moins: [fente([[-0.07, 1.26], [-0.105, 1.1], [-0.05, 1.04]]), fente([[0.12, 0.83], [0.28, 0.805]])] }),
  // Danse, un bras au-dessus de la tête, la hanche partie.
  danse: personne({ profil: false, s: 1, tete: [0.05, 1.6], cou: [0.02, 1.45], taille: [-0.03, 1.08], bassin: [-0.09, 0.93], coiffe: "queue",
    bras: [[[-0.36, 1.27], [-0.29, 1.03], "souple", -1], [[0.33, 1.56], [0.16, 1.78], "ouverte", 1]], jambes: [[[-0.2, 0.5], [-0.17, D], -1], [[0.13, 0.55], [0.2, 0.09], 1, 0.06]],
    plus: [poly([[-0.2, 1.0], [0.06, 1.02], [0.2, 0.6], [-0.3, 0.57]], 0.02, 0.03)], moins: [fente([[-0.18, 0.56], [-0.14, 0.82]]), fente([[0.04, 0.575], [0.0, 0.76]])] }),
  // Danse de profil, genoux pliés, coudes au corps.
  groove: personne({ tete: [0.12, 1.5], cou: [0.03, 1.38], taille: [-0.03, 1.03], bassin: [-0.11, 0.89], coiffe: "casquette", ample: 1.25,
    bras: [[[-0.1, 1.1], [0.11, 1.0], "poing"], [[0.14, 1.14], [0.31, 1.3], "poing"]], jambes: [[[0.09, 0.53], [0.0, D]], [[-0.04, 0.5], [-0.22, 0.1], 1, 0.075]],
    moins: [fente([[0.02, 1.27], [-0.055, 1.13], [-0.03, 1.08], [0.09, 1.025]])] }),
  // Un bras levé, vu de dos, veste ouverte.
  leve: personne({ profil: false, s: -1, tete: [-0.02, 1.63], cou: [0, 1.48], taille: [0.01, 1.1], bassin: [0.03, 0.94], coiffe: "boucles", ample: 1.1,
    bras: [[[-0.27, 1.72], [-0.2, 1.97], "ouverte", -1], [[0.25, 1.18], [0.2, 0.96], "rien"]], jambes: [[[-0.09, 0.5], [-0.12, D], -1], [[0.12, 0.5], [0.13, D], 1]],
    plus: [poly([[-0.14, 1.3], [0.17, 1.3], [0.185, 0.86], [-0.12, 0.88]], 0.02, 0.02)], moins: [fente([[0.03, 0.85], [0.03, 1.12]])] }),
  // Les deux bras levés.
  bras: personne({ profil: false, s: 1, tete: [0.0, 1.6], cou: [0.01, 1.46], taille: [0, 1.08], bassin: [0.03, 0.93], coiffe: "carre", haut: 0.85,
    bras: [[[-0.32, 1.63], [-0.27, 1.9], "ouverte", -1], [[0.31, 1.6], [0.33, 1.87], "ouverte", 1]], jambes: [[[-0.1, 0.5], [-0.16, D], -1], [[0.13, 0.5], [0.12, D], 1]],
    plus: [poly([[-0.11, 0.98], [0.15, 0.98], [0.21, 0.74], [-0.17, 0.74]], 0.012, 0.02)] }),
  // Mains dans les poches, de dos, en capuche.
  poches: personne({ profil: false, s: 1, tete: [0.01, 1.62], cou: [0, 1.48], taille: [0, 1.1], bassin: [-0.03, 0.94], ample: 1.25, coiffe: "court",
    bras: [[[-0.27, 1.17], [-0.17, 0.96], "rien"], [[0.26, 1.17], [0.13, 0.96], "rien"]], jambes: [[[-0.1, 0.5], [-0.1, D], -1], [[0.11, 0.52], [0.17, D], 1]],
    plus: [poly([[-0.1, 1.52], [-0.09, 1.44], [0, 1.37], [0.09, 1.44], [0.1, 1.52]], 0.02, 0.02), poly([[-0.16, 1.3], [0.16, 1.3], [0.15, 0.88], [-0.18, 0.88]], 0.02, 0.02)],
    moins: [fente([[-0.105, 1.45], [-0.05, 1.385], [0.05, 1.385], [0.105, 1.45]]), fente([[-0.175, 1.02], [-0.12, 0.93]]), fente([[0.15, 1.02], [0.1, 0.93]])] }),
  // Filme la scène avec son téléphone.
  filme: personne({ tete: [0.0, 1.6], cou: [-0.02, 1.46], taille: [-0.03, 1.08], bassin: [-0.03, 0.93], coiffe: "chignon",
    bras: [[[0.17, 1.42], [0.27, 1.63], "tel", 1], [[-0.05, 1.13], [0.04, 0.94], "rien"]], jambes: [[[-0.01, 0.5], [0.02, D]], [[-0.07, 0.5], [-0.13, D]]],
    plus: [poly([[-0.15, 1.3], [0.08, 1.3], [0.1, 0.78], [-0.19, 0.78]], 0.02, 0.02)], moins: [fente([[-0.04, 1.33], [-0.075, 1.12], [-0.02, 0.95]])] }),
  // Regarde un cadre, la main au menton.
  regarde: personne({ s: 1, tete: [0.02, 1.64], cou: [-0.02, 1.49], taille: [-0.02, 1.1], bassin: [-0.02, 0.95], coiffe: "chapeau",
    bras: [[[0.12, 1.23], [0.1, 1.46], "poing"], [[-0.04, 1.2], [0.12, 1.18], "souple"]], jambes: [[[-0.05, 0.5], [-0.08, D]], [[0.05, 0.52], [0.07, D]]],
    plus: [poly([[-0.13, 1.35], [0.08, 1.35], [0.13, 0.52], [-0.19, 0.52]], 0.02, 0.02)], moins: [fente([[-0.02, 1.4], [-0.06, 1.22], [0.0, 1.15], [0.1, 1.145]]), fente([[-0.05, 0.505], [-0.03, 0.86]])] }),
  // Montre quelque chose du doigt.
  montre: personne({ tete: [0.03, 1.6], cou: [0, 1.46], taille: [-0.01, 1.08], bassin: [-0.02, 0.93], coiffe: "queue",
    bras: [[[0.23, 1.44], [0.46, 1.55], "doigt", -1], [[-0.12, 1.15], [-0.02, 0.95], "rien"]], jambes: [[[0.03, 0.5], [0.07, D]], [[-0.07, 0.5], [-0.12, D]]],
    moins: [fente([[-0.02, 1.34], [-0.065, 1.16], [-0.01, 1.0]])] }),
  // Marche, long manteau et sac.
  marche: personne({ tete: [0.05, 1.63], cou: [0.01, 1.49], taille: [0, 1.1], bassin: [-0.01, 0.95], coiffe: "carre",
    bras: [[[0.1, 1.2], [0.2, 1.0], "souple"], [[-0.12, 1.18], [-0.13, 0.93], "poing"]], jambes: [[[0.15, 0.52], [0.24, 0.07], 1, 0, 0.03], [[-0.08, 0.5], [-0.3, 0.13], 1, 0.09, -0.03]],
    plus: [poly([[-0.12, 1.35], [0.09, 1.35], [0.17, 0.46], [-0.25, 0.42]], 0.02, 0.02), poly([[-0.29, 0.83], [-0.03, 0.83], [0.0, 0.56], [-0.32, 0.56]], 0.012, 0.004), membre(-0.24, 0.83, 0.008, -0.15, 0.93, 0.008, 0.003), membre(-0.07, 0.83, 0.008, -0.12, 0.93, 0.008, 0.003)],
    moins: [fente([[0.02, 1.37], [0.05, 1.2], [0.13, 1.08]]), fente([[-0.29, 0.845], [-0.02, 0.845], [0.015, 0.57]]), fente([[0.05, 0.45], [0.03, 0.8]])] }),
  // Au téléphone, l'autre main en poche.
  appel: personne({ s: -1, tete: [-0.03, 1.63], cou: [0.0, 1.49], taille: [0.0, 1.1], bassin: [0.02, 0.95], coiffe: "court",
    bras: [[[-0.14, 1.27], [-0.05, 1.5], "tel", -1], [[0.1, 1.18], [-0.02, 0.97], "rien"]], jambes: [[[-0.04, 0.5], [-0.1, D]], [[0.07, 0.5], [0.12, D]]],
    plus: [poly([[-0.09, 1.38], [0.12, 1.38], [0.15, 0.82], [-0.11, 0.82]], 0.02, 0.02)], moins: [fente([[0.03, 1.38], [0.075, 1.18], [-0.01, 1.0]]), fente([[-0.06, 0.81], [-0.05, 0.98]])] }),
  // Assis à une table de travail (siège à 0,47), les mains devant.
  assis: personne({ tete: [0.06, 1.27], cou: [0.0, 1.13], taille: [-0.07, 0.75], bassin: [-0.07, 0.58], coiffe: "court", ample: 1.1,
    bras: [[[0.1, 0.84], [0.34, 0.81], "souple", 1], [[0.05, 0.82], [0.28, 0.79], "souple", 1]], jambes: [[[0.36, 0.54], [0.33, D]], [[0.33, 0.51], [0.22, 0.09], 1, 0.05]],
    moins: [fente([[-0.0, 1.02], [0.035, 0.87], [0.09, 0.8]]), fente([[0.08, 0.545], [0.27, 0.52]])] }),
  // Assise, les cheveux relevés, un crayon à la main.
  ecrit: personne({ s: -1, tete: [-0.09, 1.25], cou: [-0.02, 1.12], taille: [0.07, 0.75], bassin: [0.07, 0.58], coiffe: "chignon",
    bras: [[[-0.09, 0.85], [-0.31, 0.8], "doigt", 1], [[-0.02, 0.82], [-0.25, 0.77], "souple", -1]], jambes: [[[-0.36, 0.54], [-0.3, D]], [[-0.33, 0.52], [-0.42, D]]],
    moins: [fente([[0.0, 1.02], [-0.02, 0.88], [-0.08, 0.8]]), fente([[-0.08, 0.545], [-0.27, 0.525]])] }),
  // Le casque sur les oreilles, penché vers la console.
  mixe: personne({ tete: [0.15, 1.24], cou: [0.06, 1.12], taille: [-0.06, 0.76], bassin: [-0.08, 0.58], coiffe: "casque", ample: 1.15,
    bras: [[[0.17, 0.86], [0.39, 0.87], "souple", 1], [[0.12, 0.84], [0.33, 0.82], "poing", 1]], jambes: [[[0.35, 0.54], [0.33, D]], [[0.31, 0.51], [0.16, 0.1], 1, 0.07]],
    moins: [fente([[0.04, 1.02], [0.09, 0.88], [0.15, 0.82]]), fente([[0.148, 1.375], [0.146, 1.3]]), fente(Array.from({ length: 12 }, (_, i) => [0.142 + Math.cos(1.3 - i * 0.5) * 0.042, 1.255 + Math.sin(1.3 - i * 0.5) * 0.045]))] }),
  // Joue du clavier, debout.
  clavier: personne({ tete: [0.12, 1.56], cou: [0.05, 1.43], taille: [-0.02, 1.07], bassin: [-0.06, 0.92], coiffe: "boucles", ample: 1.2,
    bras: [[[0.1, 1.11], [0.33, 1.0], "souple", 1], [[0.0, 1.09], [0.25, 0.96], "souple", 1]], jambes: [[[0.02, 0.5], [0.05, D]], [[-0.08, 0.5], [-0.16, D]]],
    moins: [fente([[0.05, 1.32], [0.04, 1.16], [0.11, 1.055]])] }),
  // Prend une photo, le boîtier à l'œil.
  photo: personne({ tete: [0.03, 1.57], cou: [0.0, 1.43], taille: [-0.05, 1.07], bassin: [-0.08, 0.93], coiffe: "bonnet", ample: 1.15,
    bras: [[[0.16, 1.27], [0.2, 1.47], "poing"], [[0.02, 1.2], [0.16, 1.5], "rien"]], jambes: [[[0.08, 0.52], [0.13, D]], [[-0.11, 0.5], [-0.2, 0.06], 1, 0.02]],
    plus: [poly([[0.12, 1.53], [0.23, 1.53], [0.23, 1.65], [0.12, 1.65]], 0.008, 0.003), poly([[0.23, 1.55], [0.33, 1.545], [0.33, 1.635], [0.23, 1.63]], 0.006, 0.003), poly([[-0.24, 1.12], [-0.05, 1.12], [-0.05, 0.94], [-0.24, 0.94]], 0.014, 0.004)],
    moins: [fente([[0.115, 1.5], [0.105, 1.66]]), fente([[-0.02, 1.36], [-0.12, 1.15]])] }),
  // Tient une grande planche d'images à bout de bras.
  planche: personne({ s: -1, tete: [-0.03, 1.62], cou: [0.0, 1.48], taille: [0.02, 1.1], bassin: [0.03, 0.95], coiffe: "carre",
    bras: [[[-0.07, 1.16], [-0.27, 1.13], "souple", 1], [[0.05, 1.18], [-0.06, 1.32], "poing"]], jambes: [[[0.0, 0.5], [-0.03, D]], [[0.07, 0.5], [0.12, D]]],
    plus: [poly([[-0.66, 0.92], [-0.24, 0.86], [-0.17, 1.4], [-0.59, 1.46]], 0.004, 0.002), poly([[-0.07, 1.0], [0.12, 1.0], [0.17, 0.44], [-0.12, 0.44]], 0.02, 0.03)],
    moins: [trou(poly([[-0.61, 0.98], [-0.44, 0.955], [-0.415, 1.15], [-0.585, 1.175]], 0.002)), trou(poly([[-0.57, 1.23], [-0.27, 1.19], [-0.255, 1.33], [-0.55, 1.37]], 0.002)), fente([[0.03, 1.37], [0.08, 1.2], [0.01, 1.22]])] }),
  // Deux amis, bras dessus bras dessous, de dos.
  duo: [
    ...personne({ profil: false, s: 1, tete: [-0.2, 1.62], cou: [-0.21, 1.48], taille: [-0.21, 1.1], bassin: [-0.22, 0.94], ample: 1.15, coiffe: "court", bras: [[[-0.48, 1.2], [-0.42, 0.97], "rien"], [[0.09, 1.38], [0.27, 1.33], "souple", 1]], jambes: [[[-0.31, 0.5], [-0.34, D], -1], [[-0.12, 0.5], [-0.12, D], 1]] }),
    ...personne({ profil: false, s: -1, tete: [0.2, 1.53], cou: [0.19, 1.39], taille: [0.2, 1.03], bassin: [0.19, 0.89], coiffe: "long", haut: 0.85, bras: [[[-0.02, 1.13], [-0.13, 1.03], "rien"], [[0.45, 1.33], [0.42, 1.6], "coupe", 1]], jambes: [[[0.12, 0.47], [0.11, D], -1], [[0.27, 0.48], [0.31, D], 1]], plus: [poly([[0.07, 0.95], [0.31, 0.95], [0.38, 0.58], [0.02, 0.58]], 0.015, 0.02)] }),
    ...fente([[-0.02, 1.33], [0.12, 1.325], [0.24, 1.285]]), ...fente([[-0.005, 0.6], [-0.02, 0.9], [-0.03, 1.0]])],
  // Deux personnes qui discutent, reliées au sol par une bande de carton.
  discute: [
    ...personne({ tete: [-0.3, 1.63], cou: [-0.35, 1.49], taille: [-0.35, 1.1], bassin: [-0.36, 0.95], coiffe: "casquette", ample: 1.2, bras: [[[-0.33, 1.15], [-0.12, 1.2], "verre"], [[-0.46, 1.17], [-0.34, 0.97], "rien"]], jambes: [[[-0.36, 0.5], [-0.4, D]], [[-0.27, 0.52], [-0.24, D]]], moins: [fente([[-0.35, 1.37], [-0.375, 1.17], [-0.27, 1.12]])] }),
    ...personne({ s: -1, tete: [0.28, 1.57], cou: [0.32, 1.43], taille: [0.33, 1.07], bassin: [0.34, 0.93], coiffe: "boucles", bras: [[[0.28, 1.12], [0.1, 1.24], "ouverte", 1], [[0.41, 1.13], [0.3, 0.96], "rien"]], jambes: [[[0.33, 0.5], [0.3, D]], [[0.38, 0.5], [0.44, D]]], plus: [poly([[0.25, 1.2], [0.42, 1.2], [0.47, 0.72], [0.23, 0.72]], 0.02, 0.02)], moins: [fente([[0.33, 1.31], [0.345, 1.13], [0.25, 1.09]])] }),
    socle(-0.5, 0.55)],
};

/* ---------- Du champ au contour ---------- */

function tracer(formes) {
  const champ = new Float32Array(LG * HG);
  for (let j = 0; j < HG; j++) for (let i = 0; i < LG; i++) {
    const x = (i - LG / 2) * PAS, y = (HG - 8 - j) * PAS;
    let d = 9;
    for (const [f, doux] of formes) {
      const e = f(x, y);
      if (doux < 0) { d = Math.max(d, -e); continue; }
      const h = Math.max(doux - Math.abs(d - e), 0) / doux;
      d = Math.min(d, e) - h * h * doux * 0.25;
    }
    champ[j * LG + i] = Math.min(1, Math.max(0, 0.5 - d / PAS));
  }
  return { champ, contours: forme(champ, LG, HG, 0.3, 14).map((c) => c.map((p) => [Math.round((p[0] - LG / 2) * PAS * 1000), Math.round((HG - 8 - p[1]) * PAS * 1000)])) };
}
const noms = Object.keys(POSES), traces = noms.map((n) => tracer(POSES[n]));
writeFileSync(fileURLToPath(new URL("../gens.js", import.meta.url)), `// Fichier fabriqué par calcul/silhouettes.mjs. Longueurs en millimètres, pieds à zéro.
export const GENS = {
${noms.map((n, i) => `  ${n}: ${JSON.stringify(traces[i].contours)},`).join("\n")}
};
`);
// Aperçu, pour contrôle à l'œil.
const COL = 8, L = LG * COL, H = HG * Math.ceil(noms.length / COL), img = Buffer.alloc(L * H, 200);
traces.forEach(({ champ }, k) => { for (let j = 0; j < HG; j++) for (let i = 0; i < LG; i++) img[((Math.floor(k / COL) * HG + j) * L + (k % COL) * LG + i)] = 200 - champ[j * LG + i] * 170; });
writeFileSync(`${travail}/gens.pgm`, Buffer.concat([Buffer.from(`P5\n${L} ${H}\n255\n`), img]));
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${travail}/gens.pgm`, "-vf", "scale=1880:-1", `${travail}/gens.png`]);
console.log(noms.map((n, i) => `${n} ${traces[i].contours.flat().length}`).join(", "));
