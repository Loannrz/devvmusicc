// Les artistes : un lac sans un bruit. Chaque nom, immense, se tient au-dessus de l'eau, puis le vent le défait et apporte le suivant.
// De vieux cerisiers se penchent au premier plan, une fois à droite, une fois à gauche.
import * as THREE from "three";
import { doux, hasard } from "../atelier.js";

const PAS = 9, LOIN = 24, lerp = THREE.MathUtils.lerp, ZC = (k) => -6 - PAS * k, CX = (k) => 0.8 * Math.sin(k * 0.9);
// Largeur d'un nom, sur 24 mètres de recul. Sur téléphone, un mot par ligne : il est bien plus grand.
const largeur = (f, a) => Math.min(17, 2 * LOIN * Math.tan((f * Math.PI) / 360) * a * 0.86), LT = 1600, HT = 1100;
export default {
  id: "artistes", longueur: (i) => 6 + PAS * (i.artistes.length - 1) + LOIN + 10, eau: true, reflet: 0, mur: [48, 78], avant: -20, petales: () => 0.16, brume: 0.75, calme: 0.4,
  chemin: (ml, i, a, BAS = [0, 0, 0.82, 0.55]) => [
    { u: 0, p: [0, 2.3, 0.6], o: [ml(2, 5), ml(3, 2.5)], f: ml(56, 40), d: [0, ml(0.08, 0.04)], h: 1.42, v: [ml(0, 0.35), 0, 0.88, 0.3], pied: ml(0.55, 0.42), om: 1 },
    ...i.artistes.map((_, k) => ({ u: 1 + k, p: [CX(k), 1.5, ZC(k)], o: [0, ml(4.5, 3.6)], f: ml(54, 37), d: [0, ml(0.10, 0.05)], h: 1.46 + k * 0.03, v: BAS, pied: ml(0.34, 0.24), om: 1 })),
  ],
  async construire(A, l, infos) {
    await Promise.all([A.modele("arbres-suite"), A.modele("arbres"), A.modele("decor")]); const r = hasard(59), noms = ["pleureur", "etale", "pleureur", "large", "voute", "pleureur", "haut"], fin = -l.long; let i = 0;
    for (let z = -9; z > fin + 2; z -= 9.5) for (const c of [-1, 1]) { const nom = noms[(i++ * 2) % noms.length]; await A.arbre(l, nom, c * (13.2 + r() * 2.2), 0.25, z - (c > 0 ? 4.5 : 0) - r() * 2, 1.15 + r() * 0.35, { mir: nom === "voute" ? -c : c, rot: (r() - 0.5) * 0.8, part: 0.55, ombre: false }); }
    A.sol(l, { x: [-34, 34], z: [2, fin - 2], fin: 0.8, hauteur: (x, z) => { const b = 11.2 + 1.5 * Math.sin(z * 0.23 + (x > 0 ? 2 : 0)) + 0.8 * Math.sin(z * 0.61); return lerp(-0.8, 0.35 + 0.05 * Math.abs(x) * 0.6, Math.max(doux(Math.abs(x), b, b + 3), doux(z, fin + 7, fin + 2))); }, petales: () => 0.7, mousse: () => 0.6 });
    // Le vieil arbre du début, tous les deux noms. Aucune fleur ne passe devant les lettres.
    const haut = innerWidth < innerHeight, b = largeur(haut ? 54 : 37, innerWidth / innerHeight) / 2 + 0.6, som = haut ? 6.2 : 5.3;
    for (let k = 0; k < infos.artistes.length; k += 2) { const c = k % 4 ? -1 : 1; for (const nom of ["vieux", "rive"]) await A.arbre(l, nom, CX(k) + c * (k ? (haut ? 0.5 : 3.3) : haut ? -2.2 : -0.3), 0, ZC(k), 1, { mir: c, ombre: false, sy: k ? (haut ? 1.52 : 1.24) : 1.05, matiere: k && nom === "vieux" ? A.mBoisNu : undefined }); }
    A.degager(l, (x, y, z) => infos.artistes.some((_, k) => { const d = ZC(k) - z, e = LOIN / d; return d > 0.4 && d < LOIN && Math.abs(x - CX(k)) * e < b && (y - 1.5) * e + 1.5 < som; }));
    await A.fleurir(l, { pas: 8, ombre: false }); A.nappe(l, -30, 0.5, 0.4); A.nappe(l, -52, 0.7, 1.3);
    // Une pierre et une lanterne sur la rive, pour l'échelle.
    A.decor(l, "toro", [{ x: -10.2, y: 0.12, z: -21, s: 1.1 }, { x: 11.4, y: 0.12, z: -39, s: 1.1, ry: 1 }], { ombre: false });
    l.noms = infos.artistes.map((a, k) => { const t = A.pretTexture(A.encre((x, w, h) => { const mots = l.haut ? a.nom().split(" ") : [a.nom()]; x.font = `400 ${h * 0.5}px "Shippori Mincho"`; const s = Math.min(1, (w * 0.98) / Math.max(...mots.map((m) => x.measureText(m).width))), pas = h * 0.5 * s * 0.9; x.textAlign = "center"; mots.forEach((m, i) => { x.save(); x.translate(w / 2, h * 0.86 - (mots.length - 1 - i) * pas); x.scale(s, s); x.fillText(m, 0, 0); x.restore(); }); }, LT, HT)); return A.texte(l, t, 0, 0, ZC(k) - LOIN, 1, 0.7, { voir: 0, air: 0.10, encre: [0.012, 0.014, 0.026] }); }); l.refaire = A.redessiner;
  },
  cadrer(l, ml, a) { if (!l.noms) return; const large = largeur(ml(54, 37), a), haut = a < 1; if (l.haut !== haut) { l.haut = haut; l.refaire(); } l.noms.forEach((m, k) => { m.position.x = CX(k); m.scale.set(large, (large * HT) / LT, 1); m.position.y = large * 0.2585 + ml(0.6, 0.45); }); },
  animer(l, e, u) { l.noms?.forEach((m, k) => { const d = u - 1 - k, v = d < 0 ? doux(d, -0.54, -0.46) : 1 - doux(d, 0.46, 0.54); m.reglages.uVoir.value = v; m.visible = v > 0.005; }); },
};
