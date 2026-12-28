// Les sons : l'heure bleue. Les lanternes s'allument une à une quand on avance ; quand un son joue, chaque coup de grave remonte le chemin de lampe en lampe.
import * as THREE from "three";
import { doux, hasard } from "../atelier.js";

const PAS = 9, lerp = THREE.MathUtils.lerp, ZC = (k) => -9 - PAS * k, PORTRAITS = ["studio-7802", "studio-7783", "studio-7743", "studio-7738"];
const virage = (z) => 0.8 * Math.sin(z * 0.11);
export default {
  id: "sons", longueur: (i) => 9 + PAS * i.sons.length + 12, eau: false, mur: [34, 52], avant: -14, brume: 1, petales: (e) => 0.35 + 0.65 * e.vent + (e.son ? 0.6 + 1.2 * e.vent : 0),
  chemin: (ml, i) => [
    { u: 0, p: [virage(-1), 2.05, -1], o: [ml(0, 2), 4], f: ml(58, 42), d: [ml(0, 0.10), ml(0.10, 0)], h: 2.72, v: [ml(0, 0.5), 0, ml(0.8, 0.5), 0.35], nuit: 1 },
    ...i.sons.map((_, k) => ({ u: 1 + k, p: [virage(ZC(k)) - ml(0, 0.3), 2.05, ZC(k)], o: [ml(17, 5), ml(4, 5)], f: ml(60, 42), d: [ml(0, 0.12), ml(0.17, 0)], h: 2.88 + 0.05 * k, v: [ml(0, 0.72), 0, ml(0.92, 0.7)], nuit: 1 })),
  ],
  async construire(A, l, infos) {
    await Promise.all([A.modele("arbres-suite"), A.modele("arbres"), A.modele("decor")]); const r = hasard(83), fin = -l.long;
    for (const [nom, x, z, s, mir, rot, part] of [["voute", -4.8, -6, 1.1, 1, 0.1, 0.8], ["etale", 5.6, -3, 1.1, -1, 0.4, 0.8], ["voute", 5.4, -17, 1.15, -1, 0, 0.8], ["pleureur", -6.5, -20, 1.1, 1, 0.6, 0.7], ["large", -5.4, -30, 1.2, -1, 0.3, 0.7], ["voute", 5.2, -33, 1.2, -1, 0.2, 0.7], ["pleureur", 7.5, -41, 1.2, 1, 0, 0.6], ["haut", -9.5, -42, 1.3, 1, 0, 0.5]]) if (z > fin + 1) await A.arbre(l, nom, x, 0.45, z, s, { mir, rot, part, ombre: false });
    const b = []; for (let z = -8; z > fin; z -= 0.55) for (const c of [-1, 1]) if (r() < (A.petit ? 0.45 : 0.8)) b.push([c * (4.4 + r() * 4.5) + virage(z), 0.42, z]); await A.bambous(l, b);
    /* Pierre et papier de part et d'autre du chemin */
    const pierre = [], papier = []; let k = 0; for (let z = -3.2; z > fin + 1; z -= 2.6, k++) { const c = k % 2 ? 1 : -1; if (k % 4 < 2) pierre.push({ x: virage(z) + c * 2.35, y: 0.42, z, s: 0.92, ry: c * 0.4 }); else papier.push({ x: virage(z) + c * 1.85, y: 0.46, z, ry: r() * 0.6 }); papier.push({ x: virage(z - 1.3) - c * 1.95, y: 0.46, z: z - 1.3, s: 0.92, ry: r() * 0.6 }); }
    // Ni devant un portrait, ni sous le texte.
    const libre = (p) => !(p.z > -5 && p.x > 0) && !infos.sons.some((_, i) => { const d = ZC(i) - p.z; return (p.x > virage(p.z) && d > 0.5 && d < 7.6) || (p.x < virage(p.z) && d > -0.5 && d < 7); }), garder = (t) => t.splice(0, t.length, ...t.filter(libre)); garder(pierre); garder(papier);
    l.pierre = A.decor(l, "toro", pierre, { ombre: false }); l.papier = A.decor(l, "andon", papier, { ombre: false });
    l.lum = [...pierre.map((p, i) => [l.pierre, i, p, 1.72 * 0.92, 0.75]), ...papier.map((p, i) => [l.papier, i, p, 0.62, 0.55])].map(([g, i, p, h, f]) => { l.contacts.push([p.x, p.z, 0.2, 0.2, 0.6]); return { g, i, z: l.z0 + p.z, lampe: A.lampe(l, p.x, p.y + h, p.z, f) }; }).sort((a, b) => b.z - a.z);
    /* DEVV, tiré sur de grands paravents éclairés par derrière : un par son */
    const pv = infos.sons.map((_, k) => ({ x: virage(ZC(k)) + 1.95, y: 0.46, z: ZC(k) - 6.4, ry: -0.26 })); l.para = A.decor(l, "paravent", pv, { ombre: false }); pv.forEach((p) => { l.contacts.push([p.x, p.z, 1, 0.3, 0.6]); });
    l.photos = await Promise.all(pv.map(async (p, k) => { const e = 0.145, m = A.ecran(l, await A.photo(`/commun/photos/${PORTRAITS[k % PORTRAITS.length]}.webp`), p.x + Math.sin(p.ry) * e, p.y + 0.3, p.z + Math.cos(p.ry) * e, 1.7, 2.55, { ry: p.ry, fy: 0.2, feu: 0, teinte: [1, 0.86, 0.72] }); return { m, lampe: A.lampe(l, p.x - 0.5, p.y + 1.3, p.z + 1.0, 0.7) }; }));
    /* Guirlandes de lanternes tendues d'un arbre à l'autre, au-dessus du chemin : le grave y court de rang en rang */
    const lan = [], creux = (x) => 4.02 + 0.034 * x * x, cordes = []; for (let z = -8.2; z > fin - 4; z -= 4.5) { cordes.push({ x: virage(z), y: 0.44, z }); for (let i = -2; i <= 2; i++) lan.push({ x: virage(z) + i * 1.32, y: 0.44 + creux(i * 1.32), z, bal: 0.4, s: 0.78 }); }
    const corde = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-5, -3, -1, 0, 1, 3, 5].map((x) => new THREE.Vector3(x, creux(x), 0))), 40, 0.012, 5), m4 = new Float32Array(corde.attributes.position.count * 4); for (let i = 0; i < m4.length; i += 4) m4.set([10, 90, 255, 0], i); corde.setAttribute("aMat", new THREE.BufferAttribute(m4, 4));
    A.decor(l, "corde", cordes, { geo: corde, ombre: false }); l.guir = A.decor(l, "chochin", lan, { ombre: false }); lan.forEach((p, i) => l.lum.push({ g: l.guir, i, z: l.z0 + p.z, lampe: i % 5 === 2 ? A.lampe(l, p.x, p.y - 0.3, p.z, 0.9) : null })); l.lum.sort((a, b) => b.z - a.z);
    A.degager(l, (x, y, z) => lan.some((p) => Math.abs(x - p.x) < 0.75 && Math.abs(y - p.y + 0.3) < 0.7 && z > p.z - 0.5 && z < p.z + 3));
    A.sol(l, { x: [-20, 20], z: [3, fin - 3], dalles: true, hauteur: (x, z) => { const d = Math.abs(x - virage(z)); return 0.44 + 0.35 * doux(d, 2.6, 8) + 0.05 * Math.sin(x * 0.9 + z * 0.4) * doux(d, 1.2, 3); }, chemin: (x, z) => doux(Math.abs(x - virage(z)), 1.7, 1.25), petales: (x, z) => lerp(0.4, 0.75, doux(Math.abs(x - virage(z)), 0.6, 2.4)), mousse: () => 0.6 });
    await A.fleurir(l, { ombre: false }); l.passe = new Float32Array(64); l.tete = 0;
  },
  animer(l, e, u) {
    if (!l.passe) return; const c = e.z; l.passe[(l.tete = (l.tete + 1) % 64)] = e.coup;
    l.lum.forEach((a, i) => { const d = c - a.z, seuil = lerp(9, 17, doux(u, 0, 1)), v = 1 - doux(d, seuil - 1.6, seuil), retard = Math.min(62, Math.max(0, Math.round(d * 2.2))), coup = l.passe[(l.tete - retard + 128) % 64], f = v * (e.son ? 0.20 + 2.0 * coup * Math.sqrt(coup) : 0.80 + 0.06 * Math.sin(e.temps * 7 + i * 5)); a.g.feu(a.i, Math.max(0, f) * 1.5); if (a.lampe) a.lampe.vie = Math.max(0, f); });
    l.photos?.forEach((p, k) => { const v = doux(u, k + 0.35, k + 0.85) * (0.85 + 0.35 * e.coup); p.m.reglages.uFeu.value = v * 0.75; p.lampe.vie = v * 0.6; });
  },
};
