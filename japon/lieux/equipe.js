// L'équipe : un pont de bois en dos d'âne. Une lanterne de papier par personne.
import * as THREE from "three";
import { doux, hasard } from "../atelier.js";

const lerp = THREE.MathUtils.lerp, ZP = -15, tablier = (z) => { const t = Math.max(-1, Math.min(1, (z - ZP) / 6.5)); return 0.3 + 1.35 - 1.05 * t * t; };
const ZL = (k, n) => ZP + 4.3 - (k * 9.4) / Math.max(1, n - 1);
export default {
  id: "equipe", longueur: () => 27, eau: true, reflet: 0, mur: [36, 56], avant: -14, brume: 0.8, petales: () => 0.3,
  chemin: (ml, i) => { const n = i.equipe.length; return [
    { u: 0, p: [ml(-4.6, -6.2), 1.75, ml(1.5, -1.5)], o: [ml(16, 21), ml(3, 2)], f: ml(60, 40), d: [ml(0, 0.10), ml(0.12, 0.02)], h: 3.16, v: [ml(0, 0.62), 0, ml(0.8, 0), 0.5], nuit: 1, mur: [24, 33] },
    { u: 0.55, p: [-0.4, 2.0, -5.6], o: [2, 3], f: ml(56, 42), h: 3.24, nuit: 1, mur: [26, 38] },
    ...i.equipe.map((_, k) => { const s = k % 2 ? -1 : 1, z = ZL(k, n) + ml(2.7, 2.75); return { u: 1 + k, p: [-0.25 * s, tablier(z) + 1.52, z], o: [ml(s * 19, s * 6), ml(9, 9)], f: ml(56, 42), d: [ml(0, 0.13 * s), ml(0.17, 0)], h: 3.32 + 0.05 * k, v: [ml(0, s > 0 ? 0.6 : 0), ml(0, s < 0 ? 0.6 : 0), ml(0.85, 0), 0.5], nuit: 1 }; }),
  ]; },
  async construire(A, l, infos) {
    await Promise.all([A.modele("arbres-suite"), A.modele("arbres"), A.modele("decor")]); const r = hasard(97), n = infos.equipe.length;
    A.decor(l, "pont", [{ z: ZP, y: 0.3 }], { ombre: false });
    const pot = [], lan = []; infos.equipe.forEach((_, k) => { const s = k % 2 ? -1 : 1, z = ZL(k, n), y = tablier(z); pot.push({ x: s * 1.5, y: y - 0.05, z, ry: s > 0 ? Math.PI : 0 }); lan.push({ x: s * 0.97, y: y + 2.36, z, bal: 0.5, s: 1.05 }); });
    for (const [x, z, c] of [[-2.5, -7.4, 0], [2.6, -6.4, Math.PI], [-2.6, -24.2, 0], [2.4, -25, Math.PI]]) { pot.push({ x, y: 0.42, z, ry: c }); lan.push({ x: x + (c ? -0.55 : 0.55), y: 2.86, z, bal: 0.5 }); }
    A.decor(l, "poteau", pot, { ombre: false }); l.lan = A.decor(l, "chochin", lan, { ombre: false }); l.lum = lan.map((p) => A.lampe(l, p.x, p.y - 0.36, p.z, 0.8)); l.nb = n;
    for (const [nom, x, z, s, mir, rot, part] of [["pleureur", 6.4, -4, 1.15, 1, 0, 0.8], ["voute", -8.5, -5.2, 1.0, 1, 0, 0.7], ["etale", 8, -25, 1.2, -1, 0.3, 0.7], ["pleureur", -7.8, -25.5, 1.25, 1, 0.5, 0.75], ["large", 14, -26, 1.3, 1, 0, 0.5], ["haut", -15, -27, 1.3, 1, 0, 0.5]]) await A.arbre(l, nom, x, 0.3, z, s, { mir, rot, part, ombre: false });
    A.sol(l, { x: [-26, 26], z: [3, -27], hauteur: (x, z) => { const a = -6.6 + 1.3 * Math.sin(x * 0.34) * doux(Math.abs(x), 1.5, 4), b = -23.2 + 1.3 * Math.sin(x * 0.29 + 1) * doux(Math.abs(x), 1.5, 4); return lerp(-0.9, 0.44 + 0.25 * doux(Math.abs(x), 3, 9), Math.max(doux(z, a - 1.9, a), doux(z, b + 1.9, b))) * (z < -26 ? 0.2 : 1); }, chemin: (x) => doux(Math.abs(x), 1.6, 1.1), petales: () => 0.6, mousse: () => 0.6 });
    await A.fleurir(l, { ombre: false }); A.nappe(l, -22, 0.35, 0.8);
  },
  animer(l, e, u) { l.lum?.forEach((a, k) => { const actif = k < l.nb ? doux(u, k + 0.35, k + 0.85) : 0, v = 0.55 + 0.6 * actif + 0.05 * Math.sin(e.temps * 6 + k * 4) + 0.5 * e.coup; a.vie = v; l.lan.feu(k, v * 1.55); }); },
};
