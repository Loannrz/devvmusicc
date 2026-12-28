// Tout ce qui se pose dans les pièces. Unité : le mètre. Chaque objet se dessine à l'origine, puis se place.
import { C } from "./batiment.js";
import { PIECES as P } from "./pieces.js";
import { lettres } from "./enseigne.js";
import { PORTES } from "./formes.js";
import { GENS } from "./gens.js";
import { DEVV, PHOTOS } from "./traces.js";
import { hasard } from "./trousse.js";

const PERSONNES = Object.fromEntries(Object.entries(GENS).map(([n, g]) => [n, g.map((f) => f.map(([a, b]) => [a / 1000, b / 1000]))]));
const ASSIS = { tabouret: 1, assis: 1, ecrit: 1, mixe: 1 }, SOCLE = { duo: 0.95, discute: 1.15, marche: 0.7 };
const TAU = Math.PI * 2;
const rond = (r, n = 24, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r]);
const serie = (n, fn) => { for (let i = 0; i < n; i++) fn(i); };

export function meubler(k) {
  const { MAT, place, dans, boite, plan, decoupe, cylindre, boule, fil, tige, tour, grille, lampe } = k;
  const h = hasard(41);
  const laiton = { mat: MAT.laiton, c: C.laiton, d: 0.5 }, noir = { mat: MAT.noir, c: "#1b1a1c" }, bois = { mat: MAT.bois, c: C.bouleau }, fonce = { mat: MAT.bois, c: "#7a4a2a" };
  const pose = (x, y, z, fn, ry = 0, e = 1) => place({ x, y, z, ry, e }, fn);
  // Une découpe couchée à plat : la forme est vue de dessus, x à droite, y vers le fond.
  const aPlat = (contours, y, ep, o) => place({ y, rx: -Math.PI / 2 }, () => decoupe(contours, 0, ep, { sauf: "z", ...o }));

  /* ---------- Lumières ---------- */

  const lumineux = (c, force) => ({ mat: MAT.lampe, c, force });
  function ampoule(x, y, z, c = "#ffca85", { r = 0.05, f = 0.5, vive = 5, n = 10 } = {}) {
    pose(x, y, z, () => boule(r, n, lumineux(c, vive)));
    if (f) lampe(0, [x, y, z], c, f, { r: Math.max(r, 0.05) });
  }
  function suspension(x, haut, z, y, c, abat, f = 1.2, r = 0.22) {
    tige([x, haut, z], [x, y + 0.2, z], 0.008, noir, 4);
    pose(x, y, z, () => {
      tour([[r, 0], [r * 0.8, r * 0.45], [r * 0.22, r * 0.8], [0.02, r]], 20, { c: abat, lisse: true });
      tour([[r * 0.98, 0], [r * 0.78, r * 0.43], [r * 0.2, r * 0.76]], 20, { c: "#fff1d8", dedans: true, lisse: true });
    });
    ampoule(x, y + 0.05, z, c, { r: 0.055, f, vive: 6 });
  }
  function applique(x, y, z, c, f = 0.6) { pose(x, y, z, () => { cylindre(0.05, 0.02, 12, { ...laiton }); boule(0.075, 12, lumineux(c, 3.4)); }); lampe(0, [x, y, z + 0.05], c, f, { r: 0.08 }); }

  /* ---------- Mobilier ---------- */

  function tabouret(c = C.cacao, ht = 0.74) {
    serie(4, (i) => { const a = (i + 0.5) * TAU / 4; tige([Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17], [Math.cos(a) * 0.1, ht, Math.sin(a) * 0.1], 0.011, laiton, 5); });
    fil(rond(0.145, 14).concat([[0.145, 0]]).map(([x, z]) => [x, ht * 0.36, z]), 0.007, 4, laiton);
    pose(0, ht, 0, () => cylindre(0.175, 0.055, 18, { mat: MAT.tissu, c }));
  }
  function chaise(c = C.terre) {
    for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) tige([x * 1.1, 0, z * 1.1], [x, 0.45, z], 0.013, laiton, 5);
    boite(0, 0.44, 0, 0.44, 0.04, 0.44, { c });
    place({ y: 0.47, z: -0.2, rx: -0.14 }, () => { tige([-0.19, 0, 0], [-0.19, 0.42, 0], 0.012, laiton, 5); tige([0.19, 0, 0], [0.19, 0.42, 0], 0.012, laiton, 5); boite(0, 0.2, 0.012, 0.44, 0.24, 0.025, { c }); });
  }
  function gueridon(r = 0.34, ht = 0.74, c = C.platre) {
    cylindre(0.2, 0.02, 20, laiton); tige([0, 0.02, 0], [0, ht, 0], 0.02, laiton, 8);
    pose(0, ht, 0, () => cylindre(r, 0.03, 28, { c }));
  }
  function verres(y, n = 3, r = 0.16) { serie(n, (i) => { const a = i * 2.4 + 0.4; pose(Math.cos(a) * r, y, Math.sin(a) * r, () => cylindre(0.026, h(0.09, 0.15), 8, { c: ["#c98b3a", "#e8dcc4", "#8b3a2a"][i % 3] })); }); }
  function lampeTable(y, c = "#ffb868", f = 0.45) {
    pose(0, y, 0, () => { cylindre(0.05, 0.012, 14, laiton); tige([0, 0, 0], [0, 0.2, 0], 0.008, laiton, 5); pose(0, 0.18, 0, () => tour([[0.1, 0], [0.055, 0.12]], 16, lumineux(c, 2.6))); });
    lampe(0, [0, y + 0.24, 0], c, f, { r: 0.1 });
  }
  function canape(l = 1.9, c = C.canard) {
    const t = { mat: MAT.tissu, c };
    boite(0, 0.1, 0, l, 0.22, 0.82, t); boite(0, 0.32, -0.32, l, 0.46, 0.18, t);
    for (const s of [-1, 1]) boite(s * (l / 2 - 0.08), 0.32, 0.05, 0.16, 0.24, 0.72, t);
    const n = Math.round(l / 0.75), w = (l - 0.36) / n;
    serie(n, (i) => boite(-l / 2 + 0.18 + w * (i + 0.5), 0.32, 0.08, w - 0.02, 0.13, 0.62, t));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) boite(x * (l / 2 - 0.1), 0, z * 0.32, 0.05, 0.1, 0.05, laiton);
  }
  // Un rideau : tissu plissé entre deux points, du haut vers le bas.
  function rideau(l, ht, c, { pli = 0.16, creux = 0.05, serre = 0 } = {}) {
    const n = Math.round(l / pli) * 6, us = Array.from({ length: n + 1 }, (_, i) => (i / n) * l * 1.3), vs = [0, 0.25, 0.5, 0.75, 1].map((v) => v * ht);
    const f = (i, v) => [(i / n - 0.5) * l * (1 - serre * Math.sin(v * Math.PI) ** 2), v * ht, Math.sin((i / 6) * TAU) * creux * (1.25 - v * 0.5) + Math.sin(i * 0.9) * 0.01];
    grille(us, vs, (i, j) => f(i, j / 4), { mat: MAT.tissu, c, fil: 1 }, (i, j) => { const a = f(Math.max(i - 1, 0), j / 4), b = f(Math.min(i + 1, n), j / 4), dx = b[0] - a[0], dz = b[2] - a[2], m = Math.hypot(dx, dz); return [-dz / m, 0, dx / m]; });
  }
  function garde(l, { y = 1, pas = 0.13 } = {}) { // garde-corps le long de x
    tige([0, y, 0], [l, y, 0], 0.02, laiton, 7); tige([0, 0.09, 0], [l, 0.09, 0], 0.01, laiton, 4);
    const n = Math.max(1, Math.round(l / pas)); serie(n + 1, (i) => tige([(l * i) / n, i % 7 ? 0.09 : 0, 0], [(l * i) / n, y, 0], i % 7 ? 0.006 : 0.014, laiton, 4));
  }
  function plante(ht = 1.1, pot = C.terre, feuille = "#5d7a4c", n = 11) {
    tour([[0.0001, 0], [0.11, 0], [0.155, 0.27], [0.13, 0.27], [0.12, 0.2], [0.0001, 0.2]], 18, { c: pot });
    serie(n, (i) => {
      const l = ht * h(0.55, 1), pen = h(0.15, 0.85), w = l * h(0.09, 0.14);
      const forme = [[-0.006, 0], [0.006, 0], [0.008, l * 0.4], [w * 0.8, l * 0.6], [w, l * 0.74], [w * 0.6, l * 0.9], [0, l], [-w * 0.6, l * 0.9], [-w, l * 0.74], [-w * 0.8, l * 0.6], [-0.008, l * 0.4]];
      place({ y: 0.2, ry: i * 2.4 + h(-0.2, 0.2), rx: pen }, () => decoupe([forme], -0.004, 0.004, { c: i % 3 ? feuille : "#76925c" }));
    });
  }
  function porteManteau() {
    for (const x of [-0.6, 0.6]) { tige([x, 0, -0.2], [x, 1.55, 0], 0.013, laiton, 5); tige([x, 0, 0.2], [x, 1.55, 0], 0.013, laiton, 5); }
    tige([-0.66, 1.55, 0], [0.66, 1.55, 0], 0.014, laiton, 6);
    const tons = [C.terre, C.papier, C.canard, C.moutarde, C.cacao, C.rose, "#dcd3c2", C.nuit];
    serie(8, (i) => { const l = h(0.7, 1.05), v = [[-0.2, -l], [0.2, -l], [0.19, -0.35], [0.27, -0.55], [0.33, -0.5], [0.2, -0.08], [0.04, -0.02], [-0.04, -0.02], [-0.2, -0.08], [-0.33, -0.5], [-0.27, -0.55], [-0.19, -0.35]]; place({ x: -0.5 + i * 0.14, y: 1.54, ry: 1.2 + h(-0.2, 0.2) }, () => decoupe([v], -0.012, 0.012, { mat: MAT.tissu, c: tons[i] })); });
  }

  /* ---------- Images et personnes ---------- */

  function cadre(id, haut, { bord = 0.045, passe = 0, c = C.cacao, mat = MAT.bois } = {}) { // centre à l'origine, face vers +z
    const f = PHOTOS[id], l = haut * f.format, w = l + 2 * (bord + passe), H = haut + 2 * (bord + passe);
    boite(0, -H / 2, 0.02, w, H, 0.04, { mat, c, sauf: "z" });
    if (passe) plan([-w / 2 + bord, -H / 2 + bord, 0.043], [w - 2 * bord, 0, 0], [0, H - 2 * bord, 0], { c: C.papier });
    plan([-l / 2, -haut / 2, 0.047], [l, 0, 0], [0, haut, 0], { mat: MAT.photo, c: f.moyenne, uv: f.uv });
  }
  // DEVV en carton : sa vraie photo collée sur une planche, avec sa tranche et son socle.
  function carton(id, ep = 0.045) {
    const f = DEVV[id].forme.map((c) => c.map(([x, y]) => [x / 1000, y / 1000 + 0.03]));
    decoupe(f, -ep, 0, { c: C.papier, avant: { mat: MAT.photo, c: [0.24, 0.18, 0.16], uv: DEVV[id].uv }, tranche: { c: "#e9dcc3" }, arriere: { c: C.kraft } });
    boite(0, 0, -ep / 2, 0.62, 0.03, 0.34, bois);
  }
  // Une personne en carton de trois centimètres, tranche plus foncée, posée sur sa languette.
  function gens(nom, x, y, z, ry = 0, c = "#e9e0d0", e = 1) {
    const force = 100 + x; // sa place, pour pouvoir l'écarter quand on entre dans un club
    pose(x, y, z, () => { decoupe(PERSONNES[nom], -0.015, 0.015, { c, d: 0.8, force, tranche: { c: "#c4a97e", d: 0.5 } }); if (!ASSIS[nom]) boite(0, 0, 0, SOCLE[nom] ?? 0.46, 0.014, 0.24, { c, force, sauf: "y" }); }, ry, e);
  }

  /* ---------- Son ---------- */

  function platine() {
    boite(0, 0, 0, 0.33, 0.1, 0.42, { ...noir, c: "#26252a" });
    pose(0, 0.1, 0.03, () => { cylindre(0.112, 0.008, 26, { mat: MAT.laiton, c: "#b9b3a8", d: 0.6 }); cylindre(0.1, 0.022, 26, { ...noir, c: "#35343a" }); cylindre(0.035, 0.024, 14, { c: "#d8d2c6" }); });
    place({ y: 0.1, z: -0.155, rx: 0.35 }, () => { boite(0, 0, 0, 0.24, 0.012, 0.1, noir); plan([-0.105, 0.014, 0.04], [0.21, 0, 0], [0, 0, -0.08], lumineux("#8fc7cf", 1.3)); });
    for (const [x, c] of [[-0.135, "#7bd069"], [-0.105, "#ff9d3a"]]) pose(x, 0.1, 0.17, () => cylindre(0.012, 0.008, 8, lumineux(c, 2)));
    boite(0.14, 0.1, 0.08, 0.018, 0.012, 0.05, { c: "#d8d2c6" });
  }
  function table2() { // table de mixage
    boite(0, 0, 0, 0.33, 0.1, 0.42, { ...noir, c: "#1f1e22" });
    serie(4, (i) => { const x = -0.115 + i * 0.076; serie(4, (j) => pose(x, 0.1, -0.15 + j * 0.052, () => cylindre(0.012, 0.018, 7, { c: j ? "#cfc8ba" : C.terre }))); boite(x, 0.1, 0.1, 0.02, 0.016, 0.022, { c: "#e9e2d4" }); boite(x, 0.1005, 0.1, 0.004, 0.001, 0.1, { c: "#59565c" }); });
    boite(0, 0.1, 0.18, 0.03, 0.016, 0.02, { c: "#e9e2d4" });
    serie(5, (i) => boite(0.152, 0.1, -0.14 + i * 0.022, 0.01, 0.004, 0.014, lumineux(i < 1 ? "#ff5a3a" : "#8fd65f", 2)));
  }
  function membrane(r) { // haut-parleur, face vers +z
    place({ rx: Math.PI / 2 }, () => { cylindre(r, 0.014, 26, { ...noir, c: "#4a474b" }); cylindre(r * 0.84, 0.02, 26, { ...noir, c: "#17161a" }); pose(0, 0.02, 0, () => tour([[r * 0.36, 0], [r * 0.28, r * 0.12], [0.0001, r * 0.18]], 16, { ...noir, c: "#5c585c", lisse: true })); });
  }
  function mur_son() {
    const b = { mat: MAT.noir, c: "#2a2220" };
    serie(2, (i) => { boite(0, i * 0.62, 0, 0.98, 0.6, 0.72, b); for (const x of [-0.24, 0.24]) pose(x, 0.3 + i * 0.62, 0.362, () => membrane(0.21)); });
    boite(0, 1.25, 0.02, 0.62, 0.86, 0.56, b); pose(0, 1.52, 0.302, () => membrane(0.2));
    pose(0, 1.9, 0.3, () => { boite(0, -0.09, 0.01, 0.46, 0.2, 0.02, { ...noir, c: "#4a4240" }); boite(0, -0.05, 0.022, 0.36, 0.12, 0.01, { ...noir, c: "#0d0c0e" }); boite(0, -0.05, 0.03, 0.01, 0.12, 0.012, laiton); });
  }
  function regie(l = 1.75, c = C.cacao) { // table de DJ, vue du public : façade en bois à cannelures
    boite(0, 0, 0, l, 0.94, 0.62, { c }); const n = Math.round(l / 0.07);
    serie(n, (i) => boite(-l / 2 + (i + 0.5) * (l / n), 0.04, 0.318, (l / n) * 0.55, 0.84, 0.022, { mat: MAT.bois, c: "#b77a45", sauf: "z" }));
    boite(0, 0.94, 0, l + 0.08, 0.045, 0.7, fonce);
    pose(0, 0.985, 0.02, () => { pose(-0.36, 0, 0, platine, Math.PI); pose(0, 0, 0, table2, Math.PI); pose(0.36, 0, 0, platine, Math.PI); });
  }
  const cable = (pts, r = 0.012, c = "#1a181a") => fil(pts, r, 5, { mat: MAT.noir, c, d: 0.6 });

  /* =====================  La grande salle  ===================== */

  dans(P.salle, 1, () => {
    const sol = -3.5, cx = 4.45, cy = -0.95;
    plan([0.8, sol + 0.006, 0], [6.98, 0, 0], [0, 0, -5.57], { mat: MAT.parquet, c: "#c08a55" });

    // Le soleil de papier : cinq feuilles percées, éclairées par derrière.
    const feuilles = [[2.42, 2.02, "#9a3f28", -4.5], [2.3, 1.62, "#c85a34", -4.72], [1.95, 1.2, "#e08a3c", -4.94], [1.55, 0.78, "#efb75a", -5.16]];
    for (const [ext, int, c, z] of feuilles) pose(cx, cy, 0, () => decoupe([rond(ext, 64), rond(int, 64)], z, z + 0.045, { c }));
    pose(cx, cy, 0, () => decoupe([rond(1.2, 40)], -5.42, -5.4, { c: "#fff0d2" }));
    feuilles.forEach(([, int, , z], i) => serie(26, (j) => { const a = (j / 26) * TAU, r = int + 0.16; lampe(0, [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z - 0.1], ["#ff9a4a", "#ffa552", "#ffb765", "#ffd79a"][i], [0.075, 0.07, 0.06, 0.05][i], { r: 0.06 }); }));
    for (const s of [-1, 1]) tige([cx + s * 1.3, cy + 2, -4.48], [cx + s * 1.3, 3.3, -4.48], 0.008, laiton, 4);

    // La scène, sa rampe d'ampoules, la régie et DEVV.
    pose(cx, sol, -3.9, () => {
      boite(0, 0, 0, 4.3, 0.72, 2.5, { ...fonce, faces: { Y: { mat: MAT.parquet, c: "#8a5a35" }, Z: { c: "#6d2d1e" } } });
      boite(0, 0.68, 1.262, 4.3, 0.05, 0.03, laiton);
      serie(17, (i) => ampoule(-2 + i * 0.25, 0.36, 1.27, "#ffc27a", { r: 0.038, f: 0.07, vive: 5, n: 8 }));
      serie(3, (i) => boite(-2.45, 0, 0.95 - i * 0.0, 0.6 - i * 0.2, 0.24 * (i + 1), 0.6, fonce));
      pose(0, 0.72, 0.55, () => regie());
      pose(0.02, 0.72, -0.2, () => carton("8304"), 0, 1.22);
    });
    for (const [x, ry] of [[2.45, 0.2], [6.42, -0.2]]) pose(x, sol, -3.05, mur_son, ry, 0.94);
    cable([[2.9, sol + 0.03, -2.5], [3.1, sol + 0.03, -2.2], [3.7, sol + 0.03, -2.32], [4.1, sol + 0.03, -2.12], [4.3, sol + 0.03, -2.6]]);
    cable([[4.7, sol + 0.75, -2.95], [5.3, sol + 0.75, -2.8], [5.8, sol + 0.75, -3.05], [6.2, sol + 0.75, -3.2]]);

    // Les grands rideaux de part et d'autre.
    pose(2.06, sol, -5.2, () => rideau(1.5, 6.4, "#7c2a20", { creux: 0.07, serre: 0.15 })); pose(7.05, sol, -5.0, () => rideau(1.3, 6.2, "#7c2a20", { creux: 0.07, serre: 0.15 }));

    // Le lustre : trois anneaux de laiton.
    pose(cx, 0, -2.55, () => {
      for (const [r, y, n] of [[1.2, 1.72, 26], [0.8, 2.06, 17], [0.42, 2.36, 9]]) {
        fil(rond(r, 40).concat([[r, 0]]).map(([x, z]) => [x, y, z]), 0.02, 6, laiton);
        fil(rond(r, 40).concat([[r, 0]]).map(([x, z]) => [x, y + 0.09, z]), 0.009, 4, laiton);
        serie(n, (i) => { const a = ((i + 0.5) / n) * TAU; ampoule(Math.cos(a) * r, y - 0.055, Math.sin(a) * r, "#ffd091", { r: 0.036, f: 0.075, vive: 6, n: 8 }); });
        serie(3, (i) => { const a = (i / 3) * TAU + 0.5; tige([Math.cos(a) * r, y + 0.09, Math.sin(a) * r], [0, 3.1, 0], 0.005, laiton, 4); });
      }
      cylindre(0.001, 0.001, 3, laiton); pose(0, 3.08, 0, () => cylindre(0.12, 0.2, 16, laiton));
    });

    // La galerie de gauche, son escalier en colimaçon et ses tables.
    boite(1.45, -0.18, -1.95, 1.3, 0.18, 3.6, { ...bois, faces: { Z: { c: C.terre }, Y: { mat: MAT.parquet, c: "#b98150" } } });
    place({ x: 2.08, y: 0, z: -0.18, ry: Math.PI / 2 }, () => garde(3.5));
    pose(0.84, 0, -0.17, () => garde(1.24));
    pose(1.48, sol, -4.62, () => {
      tige([0, 0, 0], [0, 4.5, 0], 0.045, laiton, 10);
      const n = 19, pas = 3.5 / n, da = 0.36, main = [];
      serie(n, (i) => { const a = -2.35 + i * da, q = (t, r) => [Math.cos(t) * r, Math.sin(t) * r]; aPlat([[q(a, 0.05), ...[0, 0.5, 1].map((s) => q(a + s * 0.42, 0.66)), q(a + 0.42, 0.05)]], (i + 1) * pas - 0.035, 0.035, bois); const p = q(a + 0.2, 0.63); tige([p[0], (i + 1) * pas, -p[1]], [p[0], (i + 1) * pas + 0.88, -p[1]], 0.007, laiton, 4); main.push([p[0], (i + 1) * pas + 0.88, -p[1]]); });
      fil(main, 0.017, 6, laiton);
    });
    for (const z of [-0.95, -2.5]) pose(1.25, 0, z, () => { gueridon(0.27); verres(0.77, 2, 0.12); lampeTable(0.77, "#ffb868", 0.35); });
    pose(1.25, 0, -1.6, () => chaise(C.canard), Math.PI); pose(1.25, 0, -3.1, () => chaise(C.canard));
    gens("accoude", 1.72, 0, -1.3, 0.12); gens("verre", 1.6, 0, -2.35, 0.3, "#e2d3bd");
    // Sous la galerie : une banquette et trois suspensions.
    pose(1.12, sol, -2.0, () => canape(2.6, C.canard), Math.PI / 2);
    pose(1.95, sol, -1.25, () => { gueridon(0.28, 0.62); verres(0.65); }); pose(1.95, sol, -2.6, () => { gueridon(0.28, 0.62); verres(0.65, 2); });
    for (const z of [-0.9, -2.05, -3.2]) suspension(1.5, -0.18, z, -1.35, "#ffbf72", C.moutarde, 0.55, 0.17);

    // Le bar, sur le mur de droite que l'on voit de face.
    pose(6.72, sol, -1.62, () => {
      boite(0, 0, 0, 0.5, 1.04, 2.15, { c: C.canard }); boite(-0.03, 1.04, 0, 0.66, 0.05, 2.25, fonce); tige([-0.42, 0.22, -1.05], [-0.42, 0.22, 1.05], 0.018, laiton, 7);
      serie(15, (i) => boite(-0.262, 0.05, -1.0 + i * 0.143, 0.024, 0.92, 0.075, { c: "#2f7a86", sauf: "X" }));
      for (const z of [-0.75, 0.05]) pose(-0.72, 0, z, () => tabouret(C.moutarde));
      pose(0, 1.09, 0.7, () => { verres(0, 4, 0.13); }); pose(-0.05, 1.09, -0.45, () => { verres(0, 3, 0.1); lampeTable(0, "#ffb868", 0.3); });
    });
    serie(3, (j) => {
      const y = sol + 1.2 + j * 0.46;
      boite(7.62, y, -1.62, 0.3, 0.03, 2.1, fonce);
      serie(17, (i) => { const g = h(0.24, 0.36), c = ["#b5642c", "#35564a", "#d8c9a5", "#7d2f22", "#d09a3a"][Math.floor(h(0, 4.99))]; pose(7.6 + h(-0.05, 0.05), y + 0.03, -2.56 + i * 0.117, () => tour([[0.036, 0], [0.036, g * 0.6], [0.013, g * 0.75], [0.013, g]], 8, { c, mat: MAT.noir })); });
      serie(7, (i) => lampe(0, [7.72, y + 0.08, -2.5 + i * 0.3], "#ffb45e", 0.06, { r: 0.05 }));
    });
    gens("accoude", 6.12, sol, -0.72, 0.1, "#efe6d6"); gens("tabouret", 6.0, sol, -1.57, -0.12, "#e2d3bd"); gens("verre", 7.25, sol, -1.95, 3.05, "#d9c9ae");
    // Au-dessus du bar, de grands tirages.
    place({ x: 7.77, y: 0.35, z: -1.55, ry: -Math.PI / 2 }, () => cadre("m", 1.15, { c: C.papier, mat: 0, bord: 0.08 }));
    place({ x: 7.77, y: 0.35, z: -3.45, ry: -Math.PI / 2 }, () => cadre("g", 1.35, { c: C.papier, mat: 0, bord: 0.08 }));

    // Le pont de lumière au-dessus de la coupe.
    pose(0, 2.62, -0.85, () => {
      for (const [y, z] of [[0, 0], [0.22, 0], [0.11, -0.2]]) tige([0.95, y, z], [7.6, y, z], 0.018, laiton, 6);
      serie(23, (i) => { const x = 1 + i * 0.285; tige([x, 0, 0], [x + 0.14, 0.22, 0], 0.008, laiton, 4); tige([x + 0.14, 0.22, 0], [x + 0.285, 0, 0], 0.008, laiton, 4); });
      for (const x of [2.7, 3.8, 5.1, 6.2]) {
        const vers = [cx - x, sol + 2 - 2.62, -3.2], l = Math.hypot(...vers), n = vers.map((v) => v / l);
        place({ x, y: -0.16, z: 0, rx: 0.72 - Math.PI, rz: -Math.atan2(n[0], -n[1]) }, () => { cylindre(0.1, 0.26, 16, { ...noir, creux: true }); pose(0, 0.255, 0, () => cylindre(0.1, 0.004, 16, lumineux("#ffe2b8", 3.4))); });
        lampe(2, [x, -0.2, -0.05], "#ffd9a8", 13, { n, r: 0.09, c0: 0.975, c1: 0.93 });
      }
    });

    // Le public : chacun danse à sa façon, tourné vers la scène.
    for (const [nom, x, z, ry, c, e] of [["groove", 2.95, -2.2, 0.15], ["poches", 3.5, -1.95, 0, 1], ["danse", 5.45, -2.15, 0.1, 2], ["filme", 5.95, -2.0, 3.0], ["duo", 3.15, -1.2, 0.08, 0, 0.98], ["leve", 5.35, -1.35, -0.1, 1], ["groove", 6.05, -2.55, 3.2, 1, 0.96], ["bras", 2.55, -2.55, 0.1, 2, 0.95], ["danse", 4.05, -1.75, 3.1, 2, 0.95], ["parle", 4.75, -1.55, 0.2, 0, 0.96], ["ecoute", 5.35, -0.7, 0.1, 2]])
      gens(nom, x, sol + 0.02, z, ry, ["#efe6d6", "#e2d3bd", "#d9b79c"][c ?? 0], e ?? 1);
  });

  /* =====================  Les loges  ===================== */

  // Six portes au plus : au-delà, le site ajoute un couloir (voir mobiles.js).
  dans(P.loges, 0.85, () => {
    const y0 = -3.5;
    plan([-7.78, y0 + 0.006, 0], [6.58, 0, 0], [0, 0, -5.57], { mat: MAT.parquet, c: "#8a5a35" });
    const cloison = [[-7.78, y0]];
    for (const x of PORTES) cloison.push([x - 0.4, y0], [x - 0.4, y0 + 2.08], [x + 0.4, y0 + 2.08], [x + 0.4, y0]);
    decoupe([[...cloison, [-1.2, y0], [-1.2, -0.28], [-7.78, -0.28]]], -4.0, -3.9, { c: "#c98f2c", avant: { nom: "loges" }, d: 0.9 });
    for (const x of PORTES) pose(x, y0, -3.9, () => {
      for (const s of [-1, 1]) boite(s * 0.44, 0, 0.015, 0.08, 2.16, 0.03, { c: C.papier, sauf: "z" }); boite(0, 2.08, 0.015, 0.8, 0.08, 0.03, { c: C.papier, sauf: "z" });
      applique(0, 2.66, 0.06, "#ffce8c", 0.24);
      boite(0.51, 0, -0.85, 0.03, 2.9, 1.5, { c: "#5b3a22" });
    });
    // Derrière chaque porte, quelqu'un attend, à contre-jour.
    PORTES.forEach((x, i) => gens(["ecoute", "parle", "poches", "verre", "appel", "danse"][i], x, y0, -4.95, 0, "#6b4a33", 0.97));
    // La coiffeuse, contre le mur de droite.
    place({ x: -1.42, y: y0, z: -1.75, ry: -Math.PI / 2 }, () => {
      boite(0, 0.74, 0.1, 1.6, 0.05, 0.5, bois); for (const x of [-0.74, 0.74]) boite(x, 0, 0.1, 0.05, 0.74, 0.44, bois);
      boite(0, 0.95, -0.14, 1.36, 1.02, 0.05, { c: C.papier }); plan([-0.56, 1.05, -0.11], [1.12, 0, 0], [0, 0.82, 0], { mat: MAT.laiton, c: "#c9c6bf" });
      serie(6, (i) => { for (const y of [1.0, 1.92]) ampoule(-0.62 + i * 0.248, y, -0.09, "#ffe0b0", { r: 0.034, f: 0.09, n: 8 }); });
      serie(3, (i) => { for (const x of [-0.62, 0.62]) ampoule(x, 1.23 + i * 0.23, -0.09, "#ffe0b0", { r: 0.034, f: 0.09, n: 8 }); });
      pose(-0.4, 0.79, 0.12, () => verres(0, 4, 0.1)); pose(0.02, 0, 0.72, () => tabouret(C.rose, 0.42));
    });
    gens("assis", -2.22, y0, -1.74, 0.05);
    pose(-7.12, y0, -2.35, () => canape(1.7, "#8d3a2a"), Math.PI / 2); pose(-7.42, y0, -0.76, () => porteManteau(), 1.5);
    pose(-4.5, y0, -1.55, () => { gueridon(0.42, 0.38, C.cacao); verres(0.41, 3, 0.2); }); for (const x of [-5.35, -3.7]) pose(x, y0, -1.5, () => cylindre(0.27, 0.36, 22, { mat: MAT.tissu, c: x < -4 ? C.canard : C.terre }));
    pose(-4.5, y0 + 0.022, -1.55, () => aPlat([rond(1.25, 40)], 0, 0.012, { mat: MAT.tissu, c: C.rose }));
    pose(-1.6, y0, -3.45, () => plante(1.35, C.papier));
    for (const x of [-6.1, -2.9]) suspension(x, -0.28, -1.5, -0.86, "#ffc67c", C.papier, 1.0, 0.26);
  });

  /* =====================  Le hall des années  ===================== */

  // Le mur du fond reste nu : les cadres des années s'y accrochent et s'en décrochent (mobiles.js).
  dans(P.hall, 0.9, () => {
    plan([-7.78, 0.006, 0], [6.58, 0, 0], [0, 0, -5.57], { mat: MAT.damier, c: "#efe4d0" });
    boite(-4.49, 0, -5.53, 6.58, 0.22, 0.05, { c: "#163a3e", sauf: "zy" }); boite(-4.49, 2.92, -5.54, 6.58, 0.03, 0.04, laiton);
    [["d", -4.55, 1.9, 1.0], ["o", -3.35, 2.25, 0.62], ["l", -3.55, 1.4, 0.7], ["j", -2.5, 1.85, 1.05], ["p", -1.2, 1.95, 0.72]].forEach(([id, z, y, t], i) => place({ x: -1.215, y, z, ry: -Math.PI / 2 }, () => cadre(id, t, i % 2 ? { passe: 0.05 } : { c: C.laiton, mat: MAT.laiton, bord: 0.03 })));
    // Une rampe de laiton éclaire tout le mur.
    tige([-7.7, 3.0, -4.75], [-1.28, 3.0, -4.75], 0.028, laiton, 8); serie(7, (i) => tige([-7.4 + i * 0.97, 3.0, -4.75], [-7.4 + i * 0.97, 3.32, -4.75], 0.008, laiton, 4));
    serie(24, (i) => place({ x: -7.56 + i * 0.267, y: 2.98, z: -4.77, rx: 0.5 }, () => boite(0, -0.03, 0, 0.2, 0.02, 0.05, lumineux("#ffe0b0", 3))));
    lampe(1, [-4.49, 2.95, -4.77], "#ffd9ab", 6.4, { n: [0, -0.6, -0.8], u: [3.2, 0, 0], v: [0, 0.03, 0.03] });
    for (const x of [-6.4, -4.5, -2.6]) suspension(x, 3.32, -1.9, 2.5, "#ffd9a2", C.terre, 1.3, 0.24);
    pose(-4.5, 0.02, -1.9, () => { boite(0, 0.4, 0, 1.9, 0.09, 0.5, { mat: MAT.tissu, c: C.moutarde }); for (const x of [-0.8, 0.8]) { tige([x, 0, -0.18], [x, 0.4, -0.18], 0.014, laiton, 5); tige([x, 0, 0.18], [x, 0.4, 0.18], 0.014, laiton, 5); } });
    pose(-7.45, 0.02, -5.0, () => plante(1.25, C.moutarde)); pose(-1.55, 0.02, -5.1, () => plante(1.1, C.terre));
    gens("regarde", -6.6, 0.02, -2.5, 0.12); gens("montre", -3.2, 0.02, -2.3, 3.0, "#e2d3bd"); gens("marche", -2.2, 0.02, -1.1, 0.1);
    boite(-4.1, 0.021, -0.8, 5.8, 0.014, 0.8, { mat: MAT.tissu, c: "#96301f", sauf: "y" });
  });

  /* =====================  Cinq petits clubs  ===================== */

  // Au fond de chacun, la photo du vrai club arrive plus tard : le mur reste libre.
  // Le tunnel turquoise.
  dans(P.clubA, 0.8, () => {
    plan([-7.78, 3.606, 0], [1.83, 0, 0], [0, 0, -5.57], { mat: MAT.noir, c: "#27484c" });
    serie(6, (i) => { const z = -0.45 - i * 0.94, r = 0.84, pts = [[-7.70, 3.65, z], [-7.70, 5.885, z]]; serie(13, (j) => { const a = Math.PI - (j / 12) * Math.PI; pts.push([-6.865 + Math.cos(a) * r, 5.885 + Math.sin(a) * r, z]); }); pts.push([-6.025, 3.65, z]); fil(pts, 0.022, 6, lumineux("#7fe3e8", 2.6)); for (const p of [[-7.6, 4.4], [-7.55, 5.7], [-6.865, 6.6], [-6.18, 5.7], [-6.13, 4.4]]) lampe(0, [...p, z], "#4cc6d2", 0.27, { r: 0.12 }); });
    gens("filme", -7.44, 3.62, -3.6, 0.15, "#d9e4e0"); gens("groove", -6.28, 3.62, -3.0, 3.0, "#d9e4e0");
  });
  // La bulle rose : un anneau de lumière autour de la lune, et des gradins.
  dans(P.clubB, 0.8, () => {
    boite(-4.38, 4.0, -2.8, 2.3, 0.05, 5.5, { mat: MAT.parquet, c: "#a5603f" });
    pose(-4.38, 5.28, -5.42, () => { fil(rond(1.04, 48).concat([[1.04, 0]]).map(([x, y]) => [x, y, 0]), 0.03, 7, lumineux("#ffd9b5", 2.6)); });
    serie(16, (i) => { const a = (i / 16) * TAU; lampe(0, [-4.38 + Math.cos(a) * 1.04, 5.28 + Math.sin(a) * 1.04, -5.3], "#ffb48a", 0.34, { r: 0.08 }); });
    for (const s of [-1, 1]) serie(3, (i) => boite(-4.38 + s * (0.86 + i * 0.13), 4.05, -3.1, 0.2 - i * 0.02, 0.12 + i * 0.13, 3.2 - i * 0.3, { c: ["#d98a6c", "#c86f54", "#b0563f"][i] }));
    lampe(0, [-4.38, 6.3, -2.4], "#ff9d7c", 1.5, { r: 0.2 });
    gens("bras", -5.05, 4.05, -3.0, 0.15, "#f0d9c8"); gens("groove", -3.68, 4.05, -2.3, 3.1, "#f0d9c8"); gens("tabouret", -5.24, 3.7, -1.55, 0.1, "#e0bba6");
  });
  // La pyramide moutarde.
  dans(P.clubC, 0.8, () => {
    plan([-2.8, 3.606, 0], [1.6, 0, 0], [0, 0, -5.57], { mat: MAT.damier, c: "#d9a53c" });
    serie(3, (i) => boite(-2, 3.62 + i * 0.16, -5.0 - i * 0.13, 1.56 - i * 0.14, 0.16, 1.1 - i * 0.26, { c: ["#c98528", "#b5702a", "#9c4630"][i] }));
    for (const x of [-2.66, -1.34]) serie(4, (i) => { pose(x, 3.62, -0.8 - i * 1.15, () => { cylindre(0.07, 1.75, 14, { c: C.papier }); pose(0, 1.75, 0, () => boule(0.1, 14, lumineux("#ffd08a", 3))); }); lampe(0, [x, 5.6, -0.8 - i * 1.15], "#ffb84e", 0.46, { r: 0.1 }); });
    gens("danse", -2.4, 3.62, -4.0, 0.1); gens("verre", -1.5, 3.62, -3.3, 3.0, "#e2d3bd");
  });
  // Le cabaret rouge.
  dans(P.clubD, 0.85, () => {
    plan([0.8, 3.606, 0], [3.7, 0, 0], [0, 0, -5.57], { mat: MAT.parquet, c: "#7d3a27" });
    boite(2.65, 3.62, -4.75, 3.0, 0.3, 1.4, { c: "#5c1f18", faces: { Y: { mat: MAT.parquet, c: "#b98150" } } });
    serie(12, (i) => ampoule(1.28 + i * 0.25, 3.94, -4.04, "#ffcf92", { r: 0.032, f: 0.09, n: 8 }));
    for (const x of [1.28, 4.02]) pose(x, 3.62, -5.05, () => rideau(1.05, 2.75, "#a32a22", { serre: 0.3 })); pose(2.65, 6.02, -4.9, () => rideau(3.6, 0.42, "#8c211b", { creux: 0.04 }));
    [[1.4, -2.9], [3.9, -2.95], [1.75, -1.15], [3.45, -1.05]].forEach(([x, z], i) => pose(x, 3.62, z, () => { gueridon(0.28, 0.7, "#e6d3b2"); lampeTable(0.73, "#ff9c5c", 0.6); pose(i % 2 ? 0.42 : -0.45, 0, 0.06, () => chaise("#7c2a20"), i % 2 ? -1.57 : 1.57); }));
    gens("assis", 1.0, 3.62, -2.84, 0.05, "#ecd6c0"); gens("ecrit", 4.25, 3.62, -2.89, 0.05, "#ecd6c0"); gens("ecoute", 4.2, 3.62, -1.75, 0.1, "#e0bfa6"); lampe(0, [2.65, 6.0, -2.6], "#ff5a40", 1.7, { r: 0.2 }); lampe(2, [2.65, 6.2, -3.2], "#ffd9ae", 3.2, { n: [0, -0.55, -0.83], r: 0.08, c0: 0.9, c1: 0.75 });
  });
  // Le jardin d'hiver.
  dans(P.clubE, 0.85, () => {
    plan([4.72, 3.606, 0], [3.06, 0, 0], [0, 0, -5.57], { c: "#8fa583" });
    serie(5, (i) => { const z = -0.7 - i * 1.0; const pts = Array.from({ length: 9 }, (_, j) => { const t = j / 8; return [4.85 + t * 2.8, 5.72 - Math.sin(t * Math.PI) * 0.34 + Math.sin(i * 2) * 0.06, z]; }); fil(pts, 0.007, 4, noir); pts.slice(1, -1).forEach((p) => ampoule(p[0], p[1] - 0.05, z, "#ffe2a0", { r: 0.034, f: 0.14, n: 8 })); });
    for (const [x, z, t] of [[5.02, -5.0, 1.9], [7.45, -4.9, 2.0], [5.05, -3.5, 1.5], [7.42, -3.2, 1.6], [5.0, -1.9, 1.2], [7.45, -1.4, 1.3]]) pose(x, 3.62, z, () => plante(t, x > 7 ? C.terre : C.papier, "#557a4a", 15));
    gens("discute", 6.95, 3.62, -2.5, 0.08); gens("verre", 5.45, 3.62, -2.7, 0.1, "#dfe3cf"); gens("marche", 5.5, 3.62, -1.2, 0.1, "#dfe3cf");
  });

  /* =====================  Le studio  ===================== */

  dans(P.studio, 0.9, () => {
    const y0 = 7.12;
    plan([-7.78, 7.106, 0], [6.58, 0, 0], [0, 0, -5.57], { mat: MAT.parquet, c: "#cf9d63" });
    // Panneaux acoustiques, comme une composition de papiers collés.
    [[-7.25, 1.3, 0.8, 1.7, C.canard], [-6.38, 0.95, 0.8, 0.95, C.moutarde], [-6.38, 1.98, 0.8, 0.72, C.papier], [-1.62, 0.95, 0.6, 1.7, C.terre]].forEach(([x, y, w, t, c]) => boite(x, y0 + y - 0.35, -5.5, w, t, 0.1, { mat: MAT.tissu, c, sauf: "z" }));
    // Le grand magnétophone : le corps est fixe, les bobines tournent à part (mobiles.js).
    pose(-4.5, y0 + 1.32, -5.42, () => {
      boite(0, 0, 0, 2.1, 1.22, 0.24, { mat: MAT.bois, c: "#8a5630" }); boite(0, 0.05, 0.125, 1.98, 1.12, 0.02, { mat: MAT.laiton, c: "#c9c3b6", d: 0.8 });
      boite(0, 0.08, 0.15, 0.62, 0.2, 0.06, { ...noir, c: "#2a2826" }); for (const x of [-0.24, 0.24]) pose(x, 0.18, 0.18, () => place({ rx: Math.PI / 2 }, () => cylindre(0.045, 0.05, 14, laiton)));
      for (const x of [-0.8, -0.62, 0.62, 0.8]) pose(x, 0.15, 0.14, () => place({ rx: Math.PI / 2 }, () => { cylindre(0.05, 0.05, 16, { ...noir, c: "#3a3634" }); }));
    });
    // La console, son pont de vumètres et ses écoutes.
    pose(-4.5, y0, -4.25, () => {
      boite(0, 0.68, 0, 2.7, 0.06, 0.95, fonce); for (const x of [-1.25, 1.25]) boite(x, 0, 0, 0.08, 0.68, 0.9, fonce);
      place({ y: 0.74, z: 0.12, rx: 0.12 }, () => { boite(0, 0, 0, 1.7, 0.07, 0.56, { ...noir, c: "#3a383c" }); serie(21, (i) => { boite(-0.78 + i * 0.078, 0.07, 0.14 - (i % 5) * 0.02, 0.022, 0.014, 0.035, { c: C.papier }); serie(3, (j) => pose(-0.78 + i * 0.078, 0.07, -0.2 + j * 0.06, () => cylindre(0.012, 0.016, 6, { c: j === 1 ? C.terre : "#d8d2c6" }))); }); });
      boite(0, 0.74, -0.3, 1.7, 0.5, 0.2, { mat: MAT.bois, c: "#8a5630" });
      for (const x of [-0.43, 0.43]) boite(x, 0.78, -0.195, 0.8, 0.42, 0.014, { ...noir, c: "#17161a" });
      for (const x of [-1.12, 1.12]) pose(x, 0.74, -0.2, () => { boite(0, 0, 0, 0.36, 0.58, 0.34, { ...noir, c: "#2a2220" }); pose(0, 0.2, 0.171, () => membrane(0.13)); pose(0, 0.45, 0.171, () => membrane(0.055)); }, x < 0 ? 0.3 : -0.3);
      lampe(1, [0, 1.4, -0.9], "#ffd9a0", 1.1, { n: [0, 0, 1], u: [0.95, 0, 0], v: [0, 0.4, 0] }); lampe(1, [0, 0.98, -0.16], "#ffcf8c", 0.7, { n: [0, 0, 1], u: [0.75, 0, 0], v: [0, 0.18, 0] });
    });
    pose(-6.45, y0, -4.15, () => { cylindre(0.24, 0.03, 16, noir); tige([0, 0, 0], [0, 0.4, 0], 0.025, noir, 8); boite(0, 0.4, 0, 0.46, 0.07, 0.44, { mat: MAT.tissu, c: C.terre }); }); gens("mixe", -6.4, y0, -4.1, 0.05);
    // Le mur de disques, à droite.
    place({ x: -1.42, y: y0, z: -2.7, ry: -Math.PI / 2 }, () => {
      serie(5, (i) => boite(0, i * 0.4, 0, 2.1, 0.03, 0.36, bois)); serie(6, (i) => boite(-1.03 + i * 0.412, 0, 0, 0.03, 1.63, 0.36, bois));
      serie(4, (r) => serie(5, (q) => { let x = -1.0 + q * 0.412; const fin = x + 0.36; while (x < fin) { const e = h(0.008, 0.03); boite(x + e / 2, 0.03 + r * 0.4, h(-0.01, 0.03), e * 0.85, 0.315, 0.3, { c: [C.terre, C.papier, C.canard, C.moutarde, C.cacao, C.rose, "#cbbfa8"][Math.floor(h(0, 6.99))], sauf: "zyxX", d: 0.7 }); x += e; } }));
      pose(-0.6, 1.63, 0, () => plante(0.6, C.terre, "#5d7a4c", 9)); pose(0.4, 1.63, 0, () => platine());
    });
    pose(-7.1, y0, -2.0, () => canape(1.7, C.moutarde), Math.PI / 2); pose(-4.6, y0 + 0.004, -2.2, () => aPlat([[[-1.35, -0.85], [1.35, -0.85], [1.35, 0.85], [-1.35, 0.85]]], 0, 0.014, { mat: MAT.tissu, c: "#9d4632" }));
    // Un clavier sur ses tréteaux, un micro.
    pose(-2.45, y0, -1.9, () => { for (const x of [-0.42, 0.42]) { tige([x, 0, -0.2], [x, 0.78, 0.2], 0.014, noir, 5); tige([x, 0, 0.2], [x, 0.78, -0.2], 0.014, noir, 5); } boite(0, 0.78, 0, 1.15, 0.09, 0.32, { c: C.terre }); boite(0, 0.871, 0.07, 1.05, 0.012, 0.15, { c: C.papier }); serie(24, (i) => { if ([2, 6].includes(i % 7)) return; boite(-0.5 + i * 0.0437, 0.883, 0.03, 0.02, 0.012, 0.08, noir); }); }, 1.35); gens("clavier", -2.98, y0, -1.9, 0.08);
    pose(-6.1, y0, -1.35, () => { cylindre(0.13, 0.02, 14, noir); tige([0, 0, 0], [0, 1.45, 0], 0.01, laiton, 5); place({ y: 1.45, rz: 0.6 }, () => { cylindre(0.026, 0.14, 10, noir); pose(0, 0.16, 0, () => boule(0.042, 12, laiton)); }); });
    cable([[-6.1, y0 + 0.02, -1.3], [-5.6, y0 + 0.02, -0.9], [-4.6, y0 + 0.02, -1.0], [-3.8, y0 + 0.02, -0.7], [-2.7, y0 + 0.02, -1.4]]);
    for (const x of [-6.0, -3.0]) suspension(x, 9.95, -2.3, 9.35, "#ffc983", C.canard, 1.7, 0.28); pose(-7.45, y0, -4.7, () => { cylindre(0.14, 0.02, 14, laiton); tige([0, 0, 0], [0, 1.55, 0], 0.012, laiton, 5); pose(0, 1.45, 0, () => tour([[0.2, 0], [0.13, 0.26]], 18, lumineux("#ffc58a", 2.2))); }); lampe(0, [-7.45, y0 + 1.6, -4.7], "#ffb972", 1.8, { r: 0.16 });
  });

  /* =====================  Le bureau, sous sa verrière en dents de scie  ===================== */

  dans(P.bureau, 0.85, () => {
    const y0 = 7.12;
    plan([0.8, 7.106, 0], [6.98, 0, 0], [0, 0, -5.57], { mat: MAT.bois, c: "#dcc39a" });
    serie(3, (i) => {
      const x0 = 0.82 + i * 2.32, x1 = x0 + 2.3;
      decoupe([[[x0, 10.88], [x0 + 0.1, 11.0], [x1, 9.82], [x1, 9.68]]], FOND_, 0, { c: C.platre, piece: P.dehors, avant: { c: C.terre, piece: P.dehors }, arriere: { piece: P.dehors }, d: 0.7 });
      serie(8, (j) => boite(x0 + 0.05, 9.7, -0.03 - j * 0.785, 0.045, 1.2, 0.03, { ...laiton, piece: P.dehors })); boite(x0 + 0.05, 9.68, -2.8, 0.06, 0.05, 5.6, { ...laiton, piece: P.dehors });
      plan([x0 + 0.05, 9.72, -5.55], [0, 0, 5.5], [0, 1.16, 0], { mat: MAT.plexi, c: "#ffffff", piece: P.dehors });
    });
    const portable = (x, y, z, ry = 0) => pose(x, y, z, () => { boite(0, 0, 0, 0.36, 0.014, 0.25, { c: "#b9b4ab" }); place({ y: 0.012, z: -0.12, rx: -0.25 }, () => { boite(0, 0, 0, 0.36, 0.24, 0.01, { c: "#b9b4ab" }); plan([-0.165, 0.012, 0.007], [0.33, 0, 0], [0, 0.215, 0], lumineux("#f3e2c0", 1.1)); }); }, ry);
    const table = (l, c = C.papier) => { boite(0, 0.7, 0, l, 0.045, 0.72, { c }); for (const s of [-1, 1]) for (const z of [-0.3, 0.3]) tige([s * (l / 2 - 0.08), 0, z], [s * (l / 2 - 0.16), 0.7, 0], 0.016, laiton, 5); };
    const lampeBras = (x, z) => { pose(x, 0.745, z, () => { cylindre(0.08, 0.015, 14, laiton); tige([0, 0, 0], [0, 0.36, -0.06], 0.008, laiton, 5); tige([0, 0.36, -0.06], [-0.2, 0.48, 0.08], 0.008, laiton, 5); place({ x: -0.2, y: 0.42, z: 0.08 }, () => tour([[0.075, 0], [0.03, 0.09]], 14, { c: C.terre })); }); ampoule(x - 0.2, 1.16, z + 0.08, "#ffd9a0", { r: 0.03, f: 0.5 }); };
    // Premier poste : un bureau, deux téléphones, un appel en cours.
    pose(1.95, y0, -3.7, () => { table(1.35); portable(0.12, 0.745, 0.05); lampeBras(0.5, -0.15); boite(-0.45, 0.745, 0.1, 0.09, 0.012, 0.17, noir); boite(-0.3, 0.745, 0.12, 0.09, 0.012, 0.17, noir); pose(-0.48, 0.745, -0.2, () => verres(0, 2, 0.05)); });
    gens("appel", 1.3, y0, -2.75, 0.1); pose(1.02, y0, -5.2, () => plante(1.5, C.terre));
    // Deuxième poste : le grand calendrier, les fiches, le carnet.
    pose(3.4, y0, -3.5, () => { table(1.25, "#e9d9bd"); portable(-0.3, 0.745, 0.0, 0.2); boite(0.14, 0.745, 0.1, 0.3, 0.02, 0.2, { c: C.terre }); boite(0.14, 0.765, 0.1, 0.28, 0.006, 0.18, { c: C.papier }); serie(6, (i) => boite(-0.02 + i * 0.05, 0.745, -0.2, 0.04, 0.16 + (i % 3) * 0.02, 0.2, { c: [C.moutarde, C.papier, C.canard][i % 3], sauf: "y" })); });
    gens("ecrit", 4.32, y0, -3.42, 0.06); pose(4.25, y0, -3.42, () => tabouret(C.moutarde, 0.42));
    pose(3.3, y0 + 1.08, -5.5, () => { boite(0, 0, 0, 1.5, 1.12, 0.05, { mat: MAT.bois, c: "#c79a63", sauf: "z" }); serie(4, (j) => serie(7, (i) => plan([-0.7 + i * 0.202, 0.06 + j * 0.235, 0.03], [0.18, 0, 0], [0, 0.21, 0], { c: (i * 3 + j * 5) % 11 === 0 ? C.terre : (i + j * 2) % 7 === 0 ? C.moutarde : C.papier }))); });
    // Troisième poste : le pied photo, la boîte à lumière et son fond de papier.
    pose(5.35, y0, -5.35, () => { tige([-0.7, 2.25, 0.05], [0.7, 2.25, 0.05], 0.045, { c: C.papier }, 10); grille([0, 1.2], [0, 0.35, 0.7, 1.1, 2.9], (i, j) => [i ? 0.6 : -0.6, [0.012, 0.03, 0.16, 0.5, 2.24][j], [1.45, 0.75, 0.32, 0.12, 0.06][j]], { c: "#d98a6c", d: 0.8 }, () => [0, 0.5, 0.85]); });
    pose(5.02, y0, -2.95, () => { for (const a of [0.5, 2.6, 4.7]) tige([Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34], [0, 1.12, 0], 0.014, noir, 5); boite(0, 1.12, 0, 0.17, 0.13, 0.12, noir); place({ x: 0.08, y: 1.185, rz: -Math.PI / 2 }, () => cylindre(0.045, 0.13, 14, noir)); });
    gens("photo", 4.55, y0, -2.3, 0.1);
    pose(6.0, y0, -3.6, () => { for (const a of [0.5, 2.6, 4.7]) tige([Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0, 0.5, 0], 0.012, noir, 5); tige([0, 0.3, 0], [0, 1.75, 0], 0.014, noir, 6); place({ y: 1.85, ry: -0.5, rx: 0.15 }, () => { boite(0, -0.32, -0.06, 0.66, 0.64, 0.05, noir); plan([-0.31, -0.3, -0.03], [0.62, 0, 0], [0, 0.6, 0], lumineux("#fff0d6", 2.3)); }); }); lampe(1, [5.95, y0 + 1.85, -3.5], "#ffe7c4", 2.4, { n: [-0.45, 0, 0.89], u: [0.27, 0, 0.13], v: [0, 0.3, 0] });
    // Quatrième poste : la table à dessin et le mur d'images.
    place({ x: 7.76, y: y0 + 1.45, z: -2.6, ry: -Math.PI / 2 }, () => { boite(0, -0.8, 0.02, 3.2, 1.6, 0.04, { mat: MAT.bois, c: "#c79a63", sauf: "z" }); serie(17, (i) => { const w = h(0.2, 0.38), t = h(0.2, 0.4); place({ x: -1.4 + (i % 9) * 0.35, y: (i < 9 ? 0.36 : -0.32) + h(-0.08, 0.08), z: 0.045, rz: h(-0.08, 0.08) }, () => plan([-w / 2, -t / 2, 0], [w, 0, 0], [0, t, 0], { c: [C.papier, C.moutarde, C.rose, C.papier, C.canard, C.terre][i % 6] })); }); });
    pose(6.95, y0, -4.4, () => { for (const x of [-0.55, 0.55]) { tige([x, 0, 0.25], [x, 0.95, -0.1], 0.016, laiton, 5); tige([x, 0, -0.3], [x, 0.8, 0.1], 0.016, laiton, 5); } place({ y: 0.78, z: 0.05, rx: 0.62 }, () => { boite(0, 0, 0, 1.35, 0.03, 0.85, { c: "#e9d9bd" }); boite(-0.2, 0.031, 0, 0.55, 0.004, 0.5, { c: C.papier }); boite(-0.28, 0.036, 0.02, 0.24, 0.004, 0.3, { c: C.terre }); boite(0.35, 0.031, 0.05, 0.3, 0.004, 0.4, { c: C.canard }); }); });
    gens("planche", 7.12, y0, -2.2, 0.08); pose(7.45, y0, -0.7, () => plante(1.1, C.canard));
    for (const x of [1.9, 3.7]) suspension(x, 9.75, -2.9, 9.12, "#ffe0b0", C.moutarde, 2.2, 0.28); suspension(6.75, 9.75, -3.2, 9.12, "#ffe0b0", C.terre, 2.2, 0.28);
  });

  /* =====================  La cage d'ascenseur  ===================== */

  dans(P.cage, 0.6, () => {
    for (const x of [-0.86, 0.46]) tige([x, -3.5, -2.9], [x, 11.9, -2.9], 0.02, laiton, 5);
    serie(7, (i) => boite(-0.2, -3.2 + i * 2.4, -4.9, 1.6, 0.06, 0.06, laiton));
    pose(-0.2, 12.0, -1.6, () => { place({ rx: Math.PI / 2 }, () => { tour([[0.0001, -0.04], [0.3, -0.04], [0.26, 0], [0.3, 0.04], [0.0001, 0.04]], 26, laiton); }); boite(0, -0.06, -0.15, 1.5, 0.1, 0.1, laiton); });
    [-1.7, 1.75, 5.2, 8.7].forEach((y) => { applique(-0.2, y + 0.4, -5.45, "#ffcf8a", 1.5); lampe(0, [0.3, y + 1.2, -0.5], "#ffcf8a", 0.35, { r: 0.1 }); });
  });
  // La cabine : elle bouge, donc elle ne fait d'ombre à personne.
  dans(P.cabine, 0.9, () => pose(-0.2, 0, -1.55, () => {
    boite(0, 0, 0, 1.42, 0.07, 1.9, { mat: MAT.parquet, c: "#9d6a3c" }); boite(0, 2.32, 0, 1.42, 0.06, 1.9, laiton); boite(0, 2.38, 0, 1.0, 0.12, 1.2, laiton);
    for (const x of [-0.69, 0.69]) for (const z of [-0.93, 0.93]) boite(x, 0, z, 0.045, 2.35, 0.045, laiton);
    for (const y of [0.55, 1.0]) { tige([-0.69, y, -0.93], [-0.69, y, 0.93], 0.012, laiton, 5); tige([0.69, y, -0.93], [0.69, y, 0.93], 0.012, laiton, 5); tige([-0.69, y, -0.93], [0.69, y, -0.93], 0.012, laiton, 5); }
    serie(9, (i) => tige([-0.56 + i * 0.14, 0.07, -0.93], [-0.56 + i * 0.14, 2.32, -0.93], 0.007, laiton, 4));
    ampoule(0, 2.24, 0, "#ffd9a0", { r: 0.075, f: 0 }); pose(0, 0.07, -0.1, () => carton("7827"));
    tige([0, 2.5, 0], [0, 14, 0], 0.01, noir, 4);
  }));

  /* =====================  Le toit et l'enseigne  ===================== */

  dans(P.toit, 0.8, () => {
    const y0 = 10.5;
    boite(-4.6, y0, -2.8, 6.8, 0.05, 5.6, { ...bois, c: "#c39a68", sauf: "y", faces: { Z: { c: C.terre } } });
    serie(26, (i) => boite(-7.87 + i * 0.262, y0 + 0.05, -2.8, 0.245, 0.028, 5.55, { ...bois, c: i % 3 ? "#c9a271" : "#b98d59", fil: 1, sauf: "yz", d: 0.8 }));
    const s = y0 + 0.08;
    pose(-7.95, s, -5.5, () => garde(6.6)); place({ x: -7.95, y: s, z: -0.05, ry: Math.PI / 2 }, () => garde(5.4));
    pose(-6.4, s, -1.9, () => { gueridon(0.4); verres(0.77, 3, 0.18); lampeTable(0.77, "#ffb868", 0.6); }); pose(-7.05, s, -1.8, () => chaise(C.terre), 1.5); pose(-5.8, s, -1.6, () => chaise(C.moutarde), -1.8);
    pose(-4.35, s, -1.5, () => carton("8403"));
    pose(-7.5, s, -4.4, () => plante(1.5, C.papier)); pose(-5.0, s, -4.7, () => plante(1.3, C.terre)); pose(-1.75, s, -1.0, () => plante(1.15, C.canard)); pose(-2.4, s, -4.4, () => plante(1.4, C.papier));
    pose(-2.75, s, -2.6, () => canape(1.5, C.papier), -0.9);
    gens("discute", -5.75, s, -3.3, 0.1); gens("accoude", -7.55, s, -5.2, 3.1); gens("filme", -3.3, s, -4.3, 0.15);
    // Une guirlande d'un bord à l'autre.
    const g = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [-7.9 + t * 6.6, s + 2.3 - Math.sin(t * Math.PI) * 0.55, -0.35 - t * 0.4]; });
    tige([-7.9, s, -0.35], [-7.9, s + 2.35, -0.35], 0.02, laiton, 5); fil(g, 0.007, 4, noir); g.slice(1, -1).forEach((p) => ampoule(p[0], p[1] - 0.06, p[2], "#ffd694", { r: 0.042, f: 0.16, n: 8 }));
  });

  dans(P.enseigne, 0.8, () => {
    const l = 11.4, x0 = -7.3, y0 = 13.05, z = -2.35, { contours, points } = lettres(l);
    pose(x0, y0, z, () => {
      decoupe(contours, 0, 0.34, { c: "#a5402a", avant: { c: "#7a2c1b" }, arriere: { c: C.kraft }, tranche: { c: "#c9553a" } });
      for (const [x, y] of points) pose(x, y, 0.34, () => { cylindre(0.032, 0.02, 8, { ...laiton, d: 0.2 }); pose(0, 0.0, 0.045, () => boule(0.04, 7, { ...lumineux("#ffc878", 4.2), uv: [x / l, 0, x / l, 0] })); });
      points.forEach(([x, y], i) => { if (i % 5 === 0) lampe(0, [x, y, 0.5], "#ffb04e", 0.2, { r: 0.12 }); });
      // La charpente.
      for (const y of [-0.12, -0.55]) tige([-0.1, y, 0.17], [l + 0.1, y, 0.17], 0.035, laiton, 7);
      serie(21, (i) => { const a = (i / 21) * l, b = ((i + 0.5) / 21) * l, c = ((i + 1) / 21) * l; tige([a, -0.55, 0.17], [b, -0.12, 0.17], 0.014, laiton, 4); tige([b, -0.12, 0.17], [c, -0.55, 0.17], 0.026, laiton, 5); });
      for (const [x, bas] of [[0.15, -2.5], [2.0, -2.5], [3.95, -2.5], [5.7, -2.5], [9.3, -2.9], [11.25, -2.75]]) { tige([x, bas, 0.17], [x, 0, 0.17], 0.042, laiton, 7); tige([x, bas, -1.6], [x, 1.2, 0], 0.045, { c: C.terre }, 5); tige([x, bas + 0.1, 0.17], [x + (x > 9.4 ? -1.1 : 1.1), -0.55, 0.17], 0.026, laiton, 5); }
    });
  });
  // La cuve d'eau, derrière la verrière.
  dans(P.dehors, 0.5, () => pose(6.55, 11.05, -4.7, () => { for (const [x, z] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) tige([x, -1, z], [x, 0.75, z], 0.03, fonce, 5); pose(0, 0.75, 0, () => { cylindre(0.78, 1.25, 26, { mat: MAT.bois, c: "#b98553", fil: 1 }); for (const y of [0.25, 0.95]) pose(0, y, 0, () => cylindre(0.792, 0.035, 26, laiton)); pose(0, 1.25, 0, () => tour([[0.86, 0], [0.0001, 0.45]], 26, { c: C.terre })); }); }));

  /* =====================  La rue  ===================== */

  dans(P.rue, 0.75, () => {
    boite(-9.55, 0.0, -3.2, 3.1, 0.09, 6.4, { c: "#d8cdbb", sauf: "y" }); boite(-12.85, 0, -4.4, 3.4, 0.09, 3.9, { c: "#d8cdbb", sauf: "y" });
    serie(5, (i) => boite(-12.75, 0.0, -2.05 + i * 0.4, 2.6, 0.006, 0.2, { c: C.papier, sauf: "y" }));
    // Le mur d'affiches : de vieilles photos dessous, les dates se collent par-dessus (mobiles.js).
    pose(-11.8, 0.09, -5.0, () => {
      boite(0, 0, 0, 5.1, 3.3, 0.12, { mat: MAT.bois, c: "#a87848", faces: { Z: { nom: "rue" } } }); boite(0, 3.3, 0, 5.3, 0.07, 0.24, { c: C.terre }); for (const x of [-2.46, 2.46]) boite(x, 0, 0.1, 0.1, 3.3, 0.1, fonce);
      [["b", -1.95, 2.3, 1.35], ["a", -0.85, 2.36, 1.32], ["d", 0.75, 2.3, 1.36], ["i", 1.9, 2.32, 1.3], ["n", -1.85, 0.72, 0.9], ["f", -0.5, 0.7, 1.0], ["c", 0.75, 0.78, 1.0], ["o", 1.85, 0.7, 0.84]].forEach(([id, x, y, t], i) => { const f = PHOTOS[id], w = t * f.format; place({ x, y, z: 0.066 + i * 0.0015, rz: h(-0.03, 0.03) }, () => { plan([-w / 2 - 0.02, -t / 2 - 0.02, 0], [w + 0.04, 0, 0], [0, t + 0.04, 0], { c: C.papier }); plan([-w / 2, -t / 2, 0.003], [w, 0, 0], [0, t, 0], { mat: MAT.photo, c: f.moyenne, uv: f.uv }); }); });
      for (const x of [-1.7, 0, 1.7]) { fil([[x, 3.35, 0.05], [x, 3.6, 0.35], [x, 3.56, 0.75]], 0.014, 5, laiton); place({ x, y: 3.45, z: 0.77, rx: -0.5 }, () => tour([[0.15, 0], [0.05, 0.14]], 14, { c: C.canard })); lampe(2, [x, 3.44, 0.75], "#ffd3a0", 3.4, { n: [0, -0.88, -0.47], r: 0.06, c0: 0.75, c1: 0.3 }); }
    });
    // Le réverbère, les arbres, le banc.
    pose(-8.75, 0.09, -0.7, () => { cylindre(0.11, 0.1, 14, noir); tige([0, 0, 0], [0, 3.5, 0], 0.035, noir, 8); fil([[0, 3.4, 0], [-0.08, 3.606, 0], [-0.4, 3.7, 0], [-0.62, 3.6, 0]], 0.022, 6, noir); pose(-0.62, 3.42, 0, () => boule(0.15, 16, lumineux("#ffd9a0", 3.2))); lampe(0, [-0.62, 3.42, 0], "#ffc98a", 3.2, { r: 0.15 }); });
    pose(-13.6, 0.0, -6.5, () => arbre(5.2)); pose(-8.8, 0.09, -5.9, () => arbre(4.4));
    pose(-12.6, 0.05, -0.75, () => { boite(0, 0.42, 0, 1.5, 0.05, 0.42, bois); for (const x of [-0.6, 0.6]) boite(x, 0, 0, 0.06, 0.42, 0.38, noir); boite(0, 0.6, 0.2, 1.5, 0.2, 0.04, bois); });
    pose(-9.35, 0.09, -2.6, () => carton("7862"), -0.1); gens("montre", -14.3, 0.02, -3.5, 0.15); gens("marche", -8.75, 0.09, -3.6, 0.1);
    serie(4, (i) => pose(-10.75, 0.0, -0.4 - i * 0.9, () => cylindre(0.05, 0.55, 10, { c: C.moutarde })));
    // La façade de gauche : l'auvent de l'entrée et les fenêtres allumées.
    const f = (y, z, w, t, c = "#ffcf90") => place({ x: -8.0, y, z, ry: -Math.PI / 2 }, () => { boite(0, 0, 0.03, w + 0.14, t + 0.14, 0.06, { c: C.papier, sauf: "z" }); plan([-w / 2, 0.07, 0.064], [w, 0, 0], [0, t, 0], lumineux(c, 1.15)); boite(0, 0.07, 0.066, 0.035, t, 0.02, { c: C.papier, sauf: "z" }); boite(0, 0.07 + t / 2, 0.066, w, 0.035, 0.02, { c: C.papier, sauf: "z" }); });
    f(0.1, -1.6, 1.3, 2.3); f(1.1, -3.7, 1.1, 1.3); f(4.3, -1.6, 0.9, 1.5, "#a5dbe0"); f(4.3, -3.7, 0.9, 1.5, "#a5dbe0"); f(7.9, -1.6, 1.3, 1.3); f(7.9, -3.8, 1.3, 1.3);
    boite(-8.7, 2.75, -1.6, 1.4, 0.09, 2.1, { c: C.terre }); for (const z of [-0.7, -2.5]) tige([-9.3, 2.84, z], [-8.02, 3.7, z], 0.01, laiton, 4); lampe(1, [-8.7, 2.7, -1.6], "#ffcf90", 1.4, { n: [0, -1, 0], u: [0.4, 0, 0], v: [0, 0, 0.8] });
    serie(6, (i) => ampoule(-9.41, 2.79, -0.75 - i * 0.34, "#ffd694", { r: 0.04, f: 0.05, n: 8 }));
  });

  // Un arbre de maquette : fil de laiton torsadé et rondelles de papier.
  function arbre(ht) {
    const bout = [];
    const pousser = (p, d, l, r, n) => {
      const q = p.map((v, i) => v + d[i] * l); tige(p, q, r, { mat: MAT.bois, c: "#8a6440", d: 0.5 }, 6);
      if (!n) return bout.push(q);
      serie(3, (i) => { const a = i * 2.09 + h(0, 1.2), o = h(0.45, 0.8), v = [d[0] + Math.cos(a) * o, d[1] * 0.9 + 0.15, d[2] + Math.sin(a) * o], m = Math.hypot(...v); pousser(q, v.map((e) => e / m), l * h(0.55, 0.72), r * 0.6, n - 1); });
    };
    pousser([0, 0, 0], [0.03, 1, 0], ht * 0.38, 0.05, 3);
    for (const p of bout) serie(3, () => place({ x: p[0] + h(-0.16, 0.16), y: p[1] + h(-0.12, 0.12), z: p[2] + h(-0.16, 0.16), rx: h(-1.4, 0.2), ry: h(0, 6), rz: h(-0.5, 0.5) }, () => decoupe([rond(h(0.12, 0.2), 9)], -0.003, 0.003, { c: ["#c9b06a", "#8f9a5c", "#b9a25a", "#a8ad72"][Math.floor(h(0, 3.99))], tranche: { rien: 1 } })));
  }
}
const FOND_ = -5.6;
