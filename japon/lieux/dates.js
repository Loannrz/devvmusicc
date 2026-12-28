// Les dates : la lumière d'or sous les branches. On lève la tête, une latte de bois est suspendue pour chaque date.
import * as THREE from "three";
import { doux, hasard } from "../atelier.js";

const lerp = THREE.MathUtils.lerp;
export default {
  id: "dates", longueur: () => 30, eau: false, mur: [34, 54], avant: -10, petales: () => 0.55, brume: 0.8,
  chemin: (ml) => [
    { u: 0, p: [ml(0, -0.2), 1.75, ml(-3.6, -3.4)], o: [0, ml(40, 38)], f: ml(58, 44), d: [ml(0, 0.17), ml(0.12, 0.02)], h: 1.90, v: [ml(0, 0.62), 0, ml(0.85, 0.7), 0.45] },
    { u: 0.6, p: [0, 1.95, -8], o: [3, 16], f: ml(56, 42), h: 1.96 },
    { u: 1, p: [ml(0, 0.4), 2.05, -11], o: [ml(-8, -12), ml(6, 5)], f: ml(54, 38), h: 2.02, v: [0, 0, 0.55, 0.7] },
  ],
  async construire(A, l, infos) {
    await Promise.all([A.modele("arbres-suite"), A.modele("arbres"), A.modele("decor")]); const r = hasard(71), fin = -l.long;
    await A.arbre(l, "canopee", -3.3, 0.42, -10.6, 1.08, { part: 1 }); await A.arbre(l, "canopee", 7.4, 0.5, -17, 1.0, { mir: -1, rot: 0.8, part: 0.7 }); await A.arbre(l, "etale", -8.2, 0.5, -9, 1.15, { rot: 0.5, part: 0.7 }); await A.arbre(l, "voute", -7, 0.5, -20, 1.2, { rot: 0.2, part: 0.6 }); await A.arbre(l, "large", 9.5, 0.5, -7, 1.2, { mir: -1, rot: 1, part: 0.6 }); await A.arbre(l, "pleureur", -13, 0.5, -26, 1.2, { part: 0.5 }); await A.arbre(l, "haut", 5.5, 0.5, -27, 1.2, { part: 0.5 }); await A.arbre(l, "elance", 14, 0.5, -24, 1.3, { part: 0.4 });
    A.sol(l, { x: [-26, 26], z: [2.5, fin - 6], hauteur: (x, z) => 0.44 + 0.3 * doux(Math.abs(x), 3, 10) + 0.06 * Math.sin(x * 0.7 + z * 0.5) * doux(Math.abs(x), 1, 3), chemin: (x, z) => 0.85 * doux(Math.abs(x - 0.7 * Math.sin(z * 0.22)), 1.7, 0.9), petales: () => 0.95, mousse: () => 0.55 });
    A.decor(l, "toro", [{ x: 2.9, y: 0.42, z: -15.5, ry: 0.5, s: 0.95 }, { x: -3.2, y: 0.42, z: -19, s: 0.95 }]); A.decor(l, "barriere", Array.from({ length: 7 }, (_, k) => ({ x: 2.2 + 0.05 * k, y: 0.42, z: -10 - 1.8 * k, ry: Math.PI / 2 })));
    await A.fleurir(l);
    /* Les lattes, taillées ici, avec la date et la ville écrites à la verticale */
    const latte = (a, b, c) => { const g = new THREE.BoxGeometry(a, b, c, 1, 6, 1), p = g.attributes.position, m = new Float32Array(p.count * 4), uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { m.set([1, 235, 255, 0], i * 4); uv.setXY(i, p.getY(i), p.getX(i) + p.getZ(i)); } g.setAttribute("aMat", new THREE.BufferAttribute(m, 4)); g.translate(0, -b / 2 - 0.02, 0); return g; };
    const n = infos.aVenir.length, tout = [...infos.aVenir, ...infos.passees.slice(0, 9)], places = tout.map((d, i) => { const v = i < n, m = v ? n : tout.length - n, j = v ? i : i - n; return { x: (j - (m - 1) / 2) * (v ? 0.50 : 0.50) + (r() - 0.5) * 0.08, y: v ? 4.45 - 0.09 * ((j * 7) % 3) : 4.85 + 0.12 * ((j * 5) % 3), z: v ? -5.7 - 0.10 * (j % 2) : -7.4 - 0.5 * (j % 3), ry: (r() - 0.5) * (v ? 0.22 : 0.7), rx: -0.10, s: v ? 1.3 : 0.85, d }; });
    if (tout.length) { A.decor(l, "latte", places, { geo: latte(0.17, 0.82, 0.016) }); const fil = latte(0.005, 1.5, 0.005); fil.translate(0, 1.52, 0); { const m = fil.attributes.aMat; for (let i = 0; i < m.count; i++) m.setXYZW(i, 10, 90, 255, 0); } A.decor(l, "fil", places.map(({ d, rx, ...p }) => p), { geo: fil, ombre: false }); }
    for (const p of places) {
      const t = A.encre((x, w, h) => { x.translate(w * 0.70, h * 0.05); x.rotate(Math.PI / 2); x.font = `400 ${w * 0.56}px "Shippori Mincho"`; const s = p.d.court(), e = x.measureText(s).width, k = Math.min(1, (h * 0.90) / e); x.scale(k, k); x.fillText(s, 0, 0); x.setTransform(1, 0, 0, 1, 0, 0); }, 136, 656);
      const m = A.texte(l, t, 0, -0.43, 0.0095, 0.17, 0.82, { encre: [0.95, 0.90, 0.80], ordre: 1000 + l.z0 + p.z + 0.1 }), g = new THREE.Group(); l.g.add(g); g.add(m); m.position.z = 0.0095; g.position.set(p.x, p.y, p.z + l.z0); g.rotation.set(p.rx, p.ry, 0); g.scale.setScalar(p.s);
    }
  },
};
