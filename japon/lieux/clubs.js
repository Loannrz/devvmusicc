// Les clubs : une galerie de bois. À chaque cloison, les panneaux de papier coulissent et découvrent une grande photo éclairée par derrière.
import * as THREE from "three";
import { doux, hasard } from "../atelier.js";

const TR = 5, F = -3, Y = 0.95, Z = (k) => F - TR * k, lerp = THREE.MathUtils.lerp, cote = (k) => (k % 2 ? -1 : 1);
export default {
  id: "clubs", longueur: (i) => 3 + TR * i.clubs.length + 1.2, eau: false, reflet: Y, mur: [20, 32], avant: 0, brume: 0.6, rayons: 0.4, petales: (e, u) => 0.45 * (1 - doux(u, 0.35, 0.6)),
  chemin: (ml, i) => [
    { u: 0, p: [ml(0, -0.9), 2.0, ml(8.5, 6.8)], o: [ml(0, 3), ml(4, 4.5)], f: ml(58, 40), d: [ml(0, 0.17), ml(0.10, 0)], h: 1.30, v: [ml(0, 0.35), 0, 0.88, 0.56], pied: ml(0.55, 0.42), om: 1, mur: [34, 52] },
    ...i.clubs.flatMap((_, k) => { const s = cote(k); return [
      { u: 1 + k, p: [s * ml(1.0, 0.18), Y + ml(1.30, 1.32), Z(k) + ml(3.1, 3.05)], o: [0, ml(-2, -1.5)], f: ml(62, 47), d: [0, ml(0.125, 0)], h: 1.40, v: [0, 0, ml(0.9, 0.6), 0.6], nuit: 1, pied: ml(0.42, 0.24) },
      { u: 1.52 + k, p: [s * 0.95, Y + 1.45, Z(k) + 0.1], o: [s * -3, 0], f: ml(64, 52), h: 1.42, v: [0, 0, 0.3, 0.6], nuit: 1 },
    ]; }),
  ],
  async construire(A, l, infos) {
    await Promise.all([A.modele("arbres-suite"), A.modele("decor"), A.modele("arbres")]); const n = infos.clubs.length, r = hasard(41), fin = Z(n);
    A.decor(l, "facade", [{ z: F, y: Y }]); A.decor(l, "travee", infos.clubs.map((_, k) => ({ z: Z(k), y: Y })), { poli: true });
    for (let k = 0; k < n; k++) l.contacts.push([0, F - TR * k - TR / 2, 2.3, TR / 2, 0.95]); l.contacts.push([0, F + 1, 3.2, 1.3, 0.8]);
    /* Jardin des deux côtés */
    await A.arbre(l, "large", -7.4, 0.5, 1.5, 1.05, { rot: 0.5, part: 0.75 }); await A.arbre(l, "etale", 7.6, 0.5, -1.2, 1.1, { mir: -1, rot: 0.3, part: 0.75 }); await A.arbre(l, "pleureur", -8.5, 0.5, -13, 1.05, { rot: 1.2, part: 0.6 }); await A.arbre(l, "large", 8, 0.5, -19, 1.1, { rot: 2.2, part: 0.6 }); await A.arbre(l, "haut", -7.5, 0.5, -25, 1.1, { rot: 0.4, part: 0.6 });
    const b = []; for (let z = -4; z > fin; z -= 0.62) for (const c of [-1, 1]) if (r() < 0.72) b.push([c * (3.7 + r() * 2.2), 0.4, z - r()]); await A.bambous(l, b); A.decor(l, "toro", [{ x: 3.9, y: 0.42, z: 2.2, s: 0.95 }]); l.contacts.push([3.9, 2.2, 0.3, 0.3, 0.7]);
    A.sol(l, { x: [-22, 22], z: [6.2, fin - 1], dalles: true, hauteur: (x, z) => 0.46 + 0.30 * doux(Math.abs(x), 3, 9) + 0.05 * Math.sin(x * 0.9 + z * 0.4) * doux(Math.abs(x), 1.2, 3), chemin: (x, z) => doux(Math.abs(x), 1.8, 1.3) * doux(z, F + 1.5, F + 2.4), petales: (x) => lerp(0.42, 0.62, doux(Math.abs(x), 0.6, 2.6)), mousse: () => 0.62 });
    await A.fleurir(l);
    /* Quatre panneaux par cloison : deux restent, deux coulissent derrière eux */
    const p = []; for (let k = 0; k < n; k++) for (const x of [-1.57, -0.52, 0.52, 1.57]) p.push({ x, y: Y + 0.045, z: Z(k) + (Math.sign(x) === cote(k) ? -0.035 : 0.035), feu: 0.3 });
    l.shoji = A.decor(l, "shoji", p); l.cadres = A.decor(l, "cadre", infos.clubs.map((_, k) => ({ x: cote(k) * 1.05, y: Y + 0.05, z: Z(k) - 0.14 })));
    l.lum = infos.clubs.map((_, k) => A.lampe(l, 0, Y + 1.7, Z(k) - 2.4, 0.9)); l.devant = A.lampe(l, 0, Y + 1.6, Z(0) + 1.0, 0.5);
    l.photos = await Promise.all(infos.clubs.map(async (c, k) => c.photo && A.ecran(l, await A.photo(c.photo), cote(k) * 1.05, Y + 0.10, Z(k) - 0.125, 1.33, 2.02, { fy: 0.3, feu: 1.25 })));
  },
  animer(l, e, u) {
    if (!l.photos) return; const n = l.photos.length;
    for (let k = 0; k < n; k++) {
      const s = cote(k), o = doux(u, k + 0.34, k + 0.80), q = doux(u, k + 1.14, k + 1.44), g = k * 4 + (s > 0 ? 2 : 0), vie = doux(u, k - 0.5, k + 0.2);
      l.shoji.placer(g, { x: lerp(s > 0 ? 0.52 : -1.57, s > 0 ? -1.57 : 0.52, o) }); l.shoji.placer(g + 1, { x: lerp(s > 0 ? 1.57 : -0.52, s > 0 ? -0.52 : 1.57, o) });
      for (let j = 0; j < 4; j++) l.shoji.feu(k * 4 + j, lerp(0.42, 0.62, vie)); const x = lerp(s * 1.05, -s * 1.05, q); l.cadres.placer(k, { x }); if (l.photos[k]) { l.photos[k].position.x = x; l.photos[k].reglages.uFeu.value = (0.35 + 0.95 * o) * (1 + 0.12 * e.graves); } l.lum[k].vie = 0.5 * vie;
    } l.devant.vie = doux(u, 0.3, 0.8) * (1 - doux(u, 1.2, 1.6)) * 0.8;
  },
};
