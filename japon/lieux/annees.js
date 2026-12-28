// Les années : un torii de bois brut au bout de l'eau, puis une allée de cerisiers. Chaque année est une grande toile que le vent soulève.
import { adresseFilm } from "../../src/attente.js";
import * as THREE from "three";
import { doux, hasard } from "../atelier.js";

const PAS = 13, Z = (k) => -(15 + PAS * k), lerp = THREE.MathUtils.lerp, OEIL = 2.05, l0 = 3.0, h0 = 4.4;
export default {
  id: "annees", longueur: (i) => 15 + PAS * (i.annees.length - 1) + 17, eau: true, reflet: (u) => (u < 0.62 ? 0 : undefined), mur: [40, 58], avant: -30, petales: (e, u) => (u < 0.4 ? 0.35 : 0.5),
  chemin: (ml, i, a, BAS = [0, 0, ml(0, 0.8), 0.62], PIED = 0.2) => [
    { u: 0, p: [ml(0.2, -0.4), 1.45, 11.5], o: [0, ml(6, 5.5)], f: ml(56, 36), d: [ml(0, 0.17), ml(0.08, 0)], h: 0.52, v: [ml(0, 0.35), 0, 0.85, 0.62], pied: ml(0.55, 0.42), om: 1, mur: [60, 90] },
    { u: 0.45, p: [0, 1.6, 4.5], o: [0, 5], f: ml(56, 38), h: 0.62, v: BAS, pied: PIED, om: 1 }, { u: 0.62, p: [0, OEIL, -0.5], o: [0, 5], f: ml(56, 38), h: 0.68, v: BAS, pied: PIED, om: 1 },
    ...i.annees.flatMap((_, k) => [
      { u: 1 + k, p: [ml(0, -0.35), OEIL, Z(k) + ml(8.2, 9.3)], o: [0, ml(6, 9.6)], f: ml(56, 36), d: [ml(0, 0.19), ml(0.05, 0)], h: 0.92 + k * 0.10, v: BAS, pied: PIED, om: 1 },
      { u: 1.5 + k, p: [0, OEIL, Z(k) + 1.2], o: [0, 5], f: ml(58, 42), h: 0.97 + k * 0.10, v: BAS, pied: PIED, om: 1 },
    ]),
  ],
  async construire(A, l, infos) {
    await Promise.all([A.modele("arbres-suite"), A.modele("decor")]); const r = hasard(23), n = infos.annees.length, fin = -(l.long);
    /* L'allée : deux rangs de cerisiers tous différents, plus lâches vers le fond */
    const pose = (nom, x, z, s, mir, rot, part) => A.arbre(l, nom, x, 0.42, z, s, { mir, rot, part: A.petit ? part * 0.85 : part }), droits = ["etale", "large", "haut", "elance"];
    await pose("etale", -6.6, -4.5, 1.05, 1, 0.3, 0.75); await pose("large", 6.4, -5.5, 1.05, -1, 0.2, 0.75);
    for (let k = 0; k <= n; k++) {
      const c = k % 2 ? 1 : -1, z = Z(k); if (z < fin + 4) break;
      await pose("voute", c * 4.7, z - 1.9, 1.02 + r() * 0.15, -c, (r() - 0.5) * 0.4, 0.8); await pose(k % 2 ? "etale" : "voute", -c * 5.2, z - 4.2, 1.0 + r() * 0.2, c, (r() - 0.5) * 0.4, 0.72);
      if (k < n) { await pose(droits[(k * 2 + 1) % 4], -c * (6.3 + r()), z + 4.6, 1 + r() * 0.2, c, r() * 0.8, 0.65); await pose(droits[(k * 2 + 2) % 4], c * (6.8 + r()), z + 2.4, 1 + r() * 0.2, c, r() * 0.8, 0.65); }
      for (const d of [-1, 1]) await pose(["pleureur", "haut", "large", "elance"][(k + (d > 0 ? 2 : 0)) % 4], d * (10.5 + r() * 3), z - 6 + d * 2.5, 1.15 + r() * 0.3, d, r() * 6, 0.42);
    }
    // Rien ne passe entre la caméra et la toile qu'on regarde.
    A.degager(l, (x, y, z) => infos.annees.some((_, k) => { const t = (Z(k) + 8.8 - z) / 8.8; return t > -0.1 && t < 1.05 && Math.abs(x) < 0.35 + 1.75 * t && y > 1.4 && y < 2.5 + 4.1 * t; }));
    /* Le torii, bois gris sans peinture, et trois marches qui sortent de l'eau */
    A.decor(l, "torii", [{ z: -1.8, y: 0.46, s: 1.15 }]); A.decor(l, "marche", [{ z: 1.35, y: 0.12 }, { z: 0.88, y: 0.29, ry: 0.02 }, { z: 0.42, y: 0.45, ry: -0.015 }]); A.decor(l, "toro", [{ x: -3.5, z: -0.4, y: 0.36, s: 0.95 }, { x: 3.55, z: -0.6, y: 0.36, ry: 0.4, s: 0.95 }]);
    l.contacts.push([-2.36, -1.8, 0.3, 0.3, 0.6], [2.36, -1.8, 0.3, 0.3, 0.6], [-3.5, -0.4, 0.3, 0.3, 0.7], [3.55, -0.6, 0.3, 0.3, 0.7]);
    A.decor(l, "portique", infos.annees.map((_, k) => ({ z: Z(k), y: 0.5, ry: k % 2 ? Math.PI : 0 }))); infos.annees.forEach((_, k) => l.contacts.push([-2.15, Z(k), 0.15, 0.3, 0.6], [2.15, Z(k), 0.15, 0.3, 0.6]));
    const b = []; for (let z = -4.6; z > fin + 8; z -= 1.8) if (!infos.annees.some((_, k) => Math.abs(z - Z(k)) < 1.5)) b.push({ x: -1.95, y: 0.44, z, ry: Math.PI / 2 }, { x: 1.95, y: 0.44, z, ry: Math.PI / 2 }); A.decor(l, "barriere", b, { ombre: false });
    const onde = (x, z) => 0.05 * Math.sin(x * 0.9 + z * 0.4) + 0.04 * Math.sin(z * 1.3 - x * 0.7);
    A.sol(l, { x: [-24, 24], z: [5, fin - 6], dalles: true, hauteur: (x, z) => lerp(-0.7, 0.44 + 0.32 * doux(Math.abs(x), 2.4, 8) + onde(x, z) * doux(Math.abs(x), 1.2, 3), doux(z, 3.4 + Math.abs(x) * 0.12, -0.9 - 0.5 * Math.sin(x * 0.6))), chemin: (x, z) => doux(Math.abs(x + 0.12 * Math.sin(z * 0.5)), 1.75, 1.25) * doux(z, 1.2, 0.2), petales: (x) => lerp(0.42, 0.8, doux(Math.abs(x), 0.6, 2.6)), mousse: (x) => 0.35 + 0.3 * doux(Math.abs(x), 1.6, 3) });
    await A.souffler(); await A.fleurir(l);
    /* Les toiles : la photo de l'année, l'année imprimée dessous */
    l.toiles = await Promise.all(infos.annees.map(async (a, k) => {
      const [photo] = await Promise.all([A.photo(a.photo).catch(() => null)]), titre = A.pretTexture(A.encre((x, w, h) => { x.font = `400 ${h * 0.96}px "Shippori Mincho"`; x.fillText(a.annee, w * 0.055, h * 0.84); }, 1024, 260));
      const m = A.toile(l, 0, 5.98, Z(k), l0, h0, { uPhoto: { value: photo }, uCadre: { value: photo ? A.cadre(photo, 0.8, a.fx, a.fy) : new THREE.Vector4(0, 0, 0, 0) }, uTitre: { value: titre } }); return { m, photo, a };
    }));
  },
  animer(l, e, u) {
    l.toiles?.forEach((t, k) => {
      const d = e.z - (l.z0 + Z(k)), s = t.m.reglages; s.uLeve.value = 1 - doux(d, 1.4, 6.6); t.m.visible = d > -3;
      // La vidéo de l'année, si elle existe, joue sur la toile quand on est devant. Une seule à la fois.
      const devant = Math.abs(u - 1 - k) < 0.55 && !e.fixe; if (devant && t.a.film && !t.film) { const v = (t.film = Object.assign(document.createElement("video"), { src: adresseFilm(t.a.film), muted: true, loop: true, playsInline: true, preload: "auto" })); v.addEventListener("playing", () => { if (!t.tex) { t.tex = new THREE.VideoTexture(v); t.tex.flipY = false; t.tex.colorSpace = THREE.NoColorSpace; } s.uPhoto.value = t.tex; s.uFilm.value = 1; s.uCadre.value = l.cadre(t.tex, 0.8, t.a.fx, t.a.fy); }); }
      if (t.film && devant === t.film.paused) devant ? t.film.play().catch(() => {}) : t.film.pause();
    });
  },
};
