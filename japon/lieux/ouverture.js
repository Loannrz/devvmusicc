// L'aube : le vieux cerisier au bord de l'eau, le logo debout dans la brume. On part en glissant sur l'eau.
import * as THREE from "three";
import { doux, FONDU } from "../atelier.js";
import * as G from "../shaders.js";

const lerp = THREE.MathUtils.lerp, haut = innerWidth / innerHeight < 0.8; // sur téléphone, le vieil arbre est rapproché du cadre
// modèle, x, z, taille, miroir, rotation, part des rameaux dessinés
const PLAN = [
  ["vieux", haut ? -1.5 : 0, 0, 1, 1, 0, 1], ["rive", haut ? -1.5 : 0, 0, 1, 1, 0, 1], ["rive", -5.6, -11, 1, -1, 0.10, 0.55], ["proche", haut ? 0.62 : -0.78, 0, 1, 1, 0, 0.85],
  ["large", 7.6, -14.5, 1.0, 1, 0.3, 1], ["haut", 6.4, -21, 1.05, -1, 0.2, 0.8], ["large", 8.6, -28, 1.2, -1, -0.3, 0.6], ["haut", 6.6, -37, 1.25, 1, 0.4, 0.5],
  ["large", -12.5, -24, 1.15, 1, -0.2, 0.7], ["haut", -15.5, -30, 1.3, 1, 0.1, 0.55], ["large", -12.5, -38, 1.35, -1, 0.35, 0.5], ["haut", 13, -44, 1.5, 1, 0, 0.35], ["large", -19, -46, 1.5, -1, 0, 0.4],
];
const L = 58, AX = haut ? -1.5 : 0;
// Les grosses branches du vieil arbre, du tronc vers les fleurs : points, puis part de fleurs retirées devant elles au départ et au bout.
const BRANCHES = [
  [[[3.55, 1.9, -7.6], [2.7, 2.75, -7.35], [1.5, 3.3, -7.1], [0.1, 3.55, -6.9], [-1.5, 3.62, -6.7], [-3.1, 3.4, -6.5]], 0.27, 1, 0.45],
  [[[3.55, 1.9, -7.6], [3.75, 2.9, -7.9], [3.4, 3.8, -8.3], [2.6, 4.5, -8.6], [1.5, 4.95, -8.8]], 0.16, 1, 0.4],
];
export default {
  id: "ouverture", longueur: () => L, eau: true, reflet: 0, mur: [70, 110], petales: () => 0.3,
  chemin: (ml) => [
    { u: 0, p: [ml(0.45, 0), ml(1.75, 1.62), 0.2], o: [ml(1.2, -0.57), ml(5.4, 4.1)], f: ml(54, 36), h: 0, v: [0, 0, ml(0.3, 0.6)], nuit: 1 },
    { u: 0.34, p: [ml(0.2, -0.3), 1.35, -13], o: [ml(-1, 1), 4.5], f: ml(54, 38), h: 0.16, nuit: 0.6 },
    { u: 0.68, p: [0, 1.25, -33], o: [0, 4], f: ml(54, 38), h: 0.36, nuit: 0.2 },
  ],
  async construire(A, l) {
    const mRive = A.mat(G.BOIS_V, G.BOIS_F, { uRive: { value: 1 }, uFinesse: { value: 9 }, uTroncs: { value: PLAN.filter((p) => p[0] === "vieux" || p[1] > 0).slice(0, 6).map(([n, x, z, , s]) => (n === "vieux" ? new THREE.Vector3(x + 4.35, -7.9, 0.34) : new THREE.Vector3(x, z, 0.3 * Math.abs(s)))) } }, { side: THREE.DoubleSide });
    for (const [nom, x, z, s, mir, rot, part] of PLAN) await A.arbre(l, nom, x, nom === "rive" || nom === "vieux" ? 0 : nom === "proche" ? (haut ? 0.75 : 0.35) : 0.35, z, s, { mir, rot, part, avant: nom === "proche", ombre: false, matiere: nom === "rive" ? mRive : A.mBois });
    // On ouvre les fleurs devant ces branches : l'oeil suit le bois depuis le tronc jusqu'à ce qu'il se perde dans le rose.
    const ox = haut ? 0.45 : 0, oy = haut ? 1.75 : 1.62, vise = ([x, y, z]) => [(x - ox) / (0.2 - z), (y - oy) / (0.2 - z)], traits = BRANCHES.map(([p, r, a, b]) => [p.map((q) => vise([q[0] + AX, q[1], q[2]])), r, a, b, p]);
    A.degager(l, (x, y, z) => { if (z < -8.6 || z > -1) return false; const [X, Y] = vise([x, y, z]); return traits.some(([q, r, a, b, p]) => { for (let i = 0; i < q.length - 1; i++) {
      const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], t = Math.min(1, Math.max(0, ((X - q[i][0]) * dx + (Y - q[i][1]) * dy) / (dx * dx + dy * dy))), s = (i + t) / (q.length - 1), prof = 0.2 - lerp(p[i][2], p[i + 1][2], t); if (z < lerp(p[i][2], p[i + 1][2], t) - 0.1) continue;
      const bord = (r * (1 - 0.8 * s) + 0.13) / prof, d = Math.hypot(X - q[i][0] - t * dx, Y - q[i][1] - t * dy), touffe = 0.5 + 0.5 * Math.sin(X * 95 + 3 * Math.sin(Y * 60)); if (d < bord * (0.75 + 0.5 * touffe) && touffe < lerp(a, b, doux(s, 0.3, 0.9)) + 0.01) return true;
    } return false; }); });
    await A.fleurir(l, { pas: 9, avantDe: -3.4, ombre: false });
    for (const [z, f, g] of [[-46, 0.85, 0.1], [-33, 0.75, 0.9], [-24.5, 0.80, 1.7], [-12, 0.36, 2.6]]) A.nappe(l, z, f, g);
    // Le tracé officiel du logo, dessiné une fois dans une texture nette.
    const i = new Image(); i.src = "/commun/logo.svg"; await i.decode(); const c = document.createElement("canvas"); c.width = 2048; c.height = 512; const x = c.getContext("2d"); x.drawImage(i, 4, 4, 2040, 504); x.clearRect(0, 0, 3, 512); x.clearRect(2045, 0, 3, 512);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
    l.logo = A.poser(l, new THREE.Mesh(new THREE.PlaneGeometry(1, 342 / 1794), A.mat(G.LOGO_V, G.LOGO_F, { uLogo: { value: t }, uEfface: { value: -0.2 } }, FONDU)), 973);
  },
  cadrer(l, ml, a) {
    if (!l.logo) return;
    const t = Math.min(ml(8.3, 16.4), 54 * Math.tan((ml(54, 36) * Math.PI) / 360) * a * 0.86); l.logo.scale.setScalar(t); l.logo.position.set(ml(0.1, -1.6), (t * 342) / 1794 / 2 + ml(0.9, 0.15), -27);
  },
  // Quand on arrive, les lettres se défont comme de la brume.
  animer(l, e, u) { const k = doux(u, 0.10, 0.44); l.logo.material.uniforms.uEfface.value = -0.2 + 1.5 * k; l.logo.visible = k < 0.99; },
};
