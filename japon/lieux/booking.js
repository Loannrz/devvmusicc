// Le booking : la nuit. Des lanternes flottent, le logo est une grande lampe de papier tendu sur du bois.
import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { doux, hasard } from "../atelier.js";
import * as M from "../matieres.js";

export default {
  id: "booking", longueur: () => 60, eau: true, reflet: 0, mur: [60, 90], avant: -20, brume: 0.55, rayons: 0, petales: () => 0.22,
  // Écran très large ou téléphone couché : le logo passe à droite, les textes gardent la gauche.
  chemin: (ml, _, a) => { const large = a > 1.95, vue = { o: [0, 3], f: ml(large ? 48 : 56, 38), d: large ? [0.25, 0.06] : [0, ml(0.18, 0.17)], h: 4, v: large ? [0.94, 0, 0.6] : [0, 0, ml(0.94, 0.62)], pied: ml(large ? 0.4 : 0.70, 0.62), nuit: 1 };
    return [{ u: 0, p: [0, 1.7, -3], ...vue }, { u: 0.5, p: [0, 1.7, -5], ...vue }]; },
  async construire(A, l) {
    await Promise.all([A.modele("arbres-suite"), A.modele("arbres"), A.modele("decor")]); const r = hasard(113);
    /* Les lettres : le tracé officiel, creusé en caisson */
    const { paths } = new SVGLoader().parse(await fetch("/commun/logo.svg").then((x) => x.text())), g = new THREE.ExtrudeGeometry(paths.flatMap((p) => p.toShapes()), { depth: 90, bevelEnabled: true, bevelThickness: 5, bevelSize: 4, bevelSegments: 2, curveSegments: 20 });
    const K = 1 / 1794; g.scale(K, -K, K); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, 0); l.brut = g; l.uLogo = { uFeu: { value: 1 }, uBoite: { value: new THREE.Vector2(1, 342 / 1794) }, uEch: { value: 1 } };
    l.logo = A.poser(l, new THREE.Mesh(g, A.mat(M.LETTRES_V, M.LETTRES_F, l.uLogo, { side: THREE.DoubleSide })));
    /* Lanternes à la dérive, un arbre de chaque côté pour fermer le cadre */
    const n = A.petit ? 26 : 44; l.pos = Array.from({ length: n }, (_, i) => { const p = i < 6 ? 0.1 + r() * 0.15 : r(); let x = (r() - 0.5) * (A.petit ? 4 + 15 * p : 7 + 24 * p); if (p < 0.34) x = A.petit ? (r() - 0.5) * 3.4 : Math.max(x, 1.8 + r() * 5); return { x, z: (A.petit ? -13 : -9) - 26 * p, s: 1.15 + r() * 0.5, ry: r() * 6, f: 0.7 + r() * 0.6, g: r() }; });
    l.flot = A.decor(l, "flottante", l.pos.map((p) => ({ ...p, y: 0, feu: p.f })), { ombre: false }); l.lum = l.pos.slice(0, 14).map((p) => A.lampe(l, p.x, 0.3, p.z, 0.5));
    for (const [nom, x, z, s, mir, rot] of [["pleureur", -12.5, -21, 1.35, 1, 0.3], ["etale", 13.5, -24, 1.4, -1, 0.2], ["pleureur", 17, -36, 1.5, -1, 0], ["large", -19, -36, 1.5, 1, 0]]) await A.arbre(l, nom, x, 0.3, z, s, { mir, rot, part: 0.6, ombre: false });
    l.lum.push(A.lampe(l, -10.5, 0.8, -19, 2.2), A.lampe(l, 11, 0.8, -22, 2.2)); A.decor(l, "toro", [{ x: -10.6, y: 0.1, z: -20, s: 1.1 }, { x: 11.2, y: 0.1, z: -23, s: 1.1 }], { ombre: false });
    A.sol(l, { x: [-40, 40], z: [2, -50], fin: 0.9, hauteur: (x, z) => { const b = 9.6 + 1.4 * Math.sin(z * 0.27 + (x > 0 ? 1 : 0)); return THREE.MathUtils.lerp(-0.9, 0.35, doux(Math.abs(x), b, b + 2.6) * doux(z, -6, -12)); }, petales: () => 0.7, mousse: () => 0.6 });
    await A.fleurir(l, { ombre: false }); A.nappe(l, -34, 0.5, 0.5);
  },
  cadrer(l, ml, a) { if (!l.logo) return; const t = Math.min(ml(9.5, 15.5), 2 * 27 * Math.tan((ml(56, 38) * Math.PI) / 360) * a * 0.84); l.logo.scale.setScalar(t); l.logo.position.set(0, 0.12, l.z0 - 30); l.uLogo.uBoite.value.set(t, (t * 342) / 1794); l.uLogo.uEch.value = t; },
  animer(l, e, u) {
    l.pos?.forEach((p, i) => { l.flot.placer(i, { y: -0.03 + 0.012 * Math.sin(e.temps * 0.9 + i), x: p.x + 0.35 * Math.sin(e.temps * 0.06 + i * 2.1), rz: 0.03 * Math.sin(e.temps * 0.8 + i * 1.7), ry: p.ry + e.temps * 0.02 }); const f = p.f * (0.9 + 0.08 * Math.sin(e.temps * 5 + i * 3) + 0.5 * e.coup); l.flot.feu(i, f * 1.6); if (l.lum[i] && i < 14) l.lum[i].vie = f; }); if (l.lum) l.lum.at(-1).vie = l.lum.at(-2).vie = 0.8;
    // Le logo sort de l'eau et s'allume quand on monte sur le pont.
    const v = doux(u, -4.95, -4.15); if (l.logo) { l.logo.visible = v > 0; l.logo.position.y = 0.12 - (1 - v) * 3.4; } if (l.uLogo) l.uLogo.uFeu.value = v * 0.95 + 0.03 * Math.sin(e.temps * 3.1) + 0.3 * e.coup;
  },
};
