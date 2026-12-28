// Clubs : le flash direct. Noir, éclair, la photo prend tout le cadre et reste imprimée.
// À la fin, on recule : c'était une planche-contact.
import * as THREE from "three";
import { clubActif, pasClubs } from "./decoupe.js";
import { borne, camera as creerCamera, charger, creerVue, doux, mele, reglages, TAN, V3 } from "./outils.js";

// Fichier, hauteur du sujet dans l'image (0 en bas), côté du sujet.
const PHOTOS = [["club-2601c", 0.5], ["club-2612b", 0.44], ["club-2601a", 0.6], ["club-2602", 0.56], ["club-2606", 0.6]];
const D = 5, PAS = 7.5;
let dernierEclair = -1;

export async function creer({ communs, etat, options }) {
  const scene = new THREE.Scene(), camera = creerCamera(), g = reglages(), n = options.clubs.length;
  const choix = options.clubs.map((_, i) => PHOTOS[i % PHOTOS.length]);
  const images = {};
  const [atlas] = await Promise.all([charger("/lumiere/planche.webp"), ...[...new Set(choix.map((c) => c[0]))].map(async (f) => (images[f] = await charger(`/commun/photos/${f}.webp`)))]);
  const grandes = choix.map(([f, y], i) => {
    const m = creerVue(images[f], { ordre: 20 - i });
    scene.add(m);
    return { m, u: m.material.uniforms, y, pose: 0, eclair: 0, fait: false };
  });
  // Les petites vues de la planche, toutes tirées d'une seule image.
  const petites = Array.from({ length: 44 }, (_, i) => {
    const m = creerVue(atlas, { ordre: 1 }), k = (i * 7 + 3) % 16;
    m.material.uniforms.uCadre.value.set((k % 4) / 4, 1 - (Math.floor(k / 4) + 1) / 4, 0.25, 0.25);
    scene.add(m);
    return { m, u: m.material.uniforms };
  });
  let haut = false, aspect = 1, cl = 1, ch = 1, cadre = [];
  function placer(a) {
    aspect = a; haut = a < 0.8;
    camera.aspect = a; camera.updateProjectionMatrix();
    ch = 2 * TAN * D * 1.1; cl = 2 * TAN * D * a * 1.1;
    grandes.forEach((o) => {
      const im = o.u.uPhoto.value.image, ph = im.width / im.height, w = Math.min(1, a / ph), h = Math.min(1, ph / a);
      o.plein = [0.5 - w / 2, borne(o.y - h * 0.5, 0, 1 - h), w, h];
      o.ph = ph;
    });
    // La planche : une grille qui déborde du cadre, les clubs au milieu.
    const cols = haut ? 5 : 9, rangs = haut ? 7 : 5, w = 1.9, h = w * 1.5, e = 0.07;
    cadre = [];
    for (let r = 0; r < rangs; r++) for (let c = 0; c < cols; c++) cadre.push([(c - (cols - 1) / 2) * (w + e), ((rangs - 1) / 2 - r) * (h + e), r, c]);
    const places = haut ? [[2, 1], [2, 3], [3, 2], [4, 1], [4, 3]] : [[1, 2], [1, 6], [2, 4], [3, 2], [3, 6]];
    grandes.forEach((o, i) => {
      const q = places[i % places.length], c = cadre.find((v) => v[2] === q[0] && v[3] === q[1]) ?? cadre[i];
      o.case = [c[0], c[1], w, h]; if (i < places.length) c.pris = true;
      o.loin = [(i % 2 ? 1 : -1) * (haut ? 1.6 : 4.4), (i % 3 - 1) * 1.1, -i * PAS];
    });
    const libres = cadre.filter((c) => !c.pris);
    petites.forEach((o, i) => {
      const c = libres[i]; o.m.visible = !!c; if (!c) return;
      o.case = [c[0], c[1], w, h];
      // Avant le recul, elles flottent en profondeur, autour du chemin.
      const s = (i * 0.618) % 1, t = (i * 0.383) % 1;
      const k = Math.floor(s * n), gr = grandes[Math.min(k, n - 1)].loin;
      o.loin = [gr[0] + (i % 2 ? 1 : -1) * (cl * 0.55 + t * 3.2), gr[1] + (t - 0.5) * 5, gr[2] + (s * n - k - 0.35) * PAS];
    });
  }
  const pos = V3(), vise = V3();
  function dessiner({ x, delta, fixe }) {
    const u = pasClubs(borne(x), n), actif = clubActif(borne(x), n), t = etat.t;
    // Un seul éclair à la fois, jamais plus de deux par seconde.
    grandes.forEach((o, i) => {
      if (fixe) { o.pose = actif < 0 ? 0.22 : 1; o.eclair = 0; return; } // sous le titre, la photo reste sombre
      if (u < i - 0.25) { o.pose = 0; o.fait = false; }
      if (actif === i && !o.fait && t - dernierEclair > 0.5 && x > -0.2) { o.fait = true; dernierEclair = t; o.eclair = 1; }
      if (!o.fait && u > i + 0.9) { o.fait = true; o.pose = 0.9; } // dépassé trop vite : imprimée sans éclair
      if (o.fait) o.pose += (1 - o.pose) * (1 - Math.exp(-delta * 7));
      o.eclair *= Math.exp(-delta * 5.2);
    });
    const r = fixe && u < n ? 0 : doux(n - 0.08, n + 0.7, u), i = borne(Math.floor(u), 0, n - 1), f = borne(u - i);
    const j = Math.min(i + 1, n - 1), va = u < 0 || fixe ? 0 : doux(0.7, 1, f), A = grandes[i].loin, B = grandes[j].loin;
    const ouvre = grandes[i].eclair;
    // Le chemin : on dérive devant la photo, puis on plonge vers la suivante.
    pos.set(mele(A[0], B[0], va), mele(A[1], B[1], va), mele(A[2], B[2], va) + D - (u < 0 ? u * 2.4 : (f - va * f) * 0.28) + ouvre * 0.05);
    pos.x += Math.sin(t * 0.21) * 0.03 + etat.cx * (haut ? 0.03 : 0.12); pos.y += etat.cy * 0.07;
    const loin = haut ? 11.6 : 9.4;
    pos.lerp(vise.set(etat.cx * 0.5 + (haut ? 0 : 0.4), etat.cy * 0.3 + (1 - borne((u - n - 0.5) / 0.5)) * 0.8, loin), r);
    camera.position.copy(pos);
    camera.up.set(Math.sin(va * Math.PI) * 0.07 + r * 0.05, 1, 0);
    camera.lookAt(pos.x - etat.cx * 0.05 * (1 - r) - r * 0.35, pos.y, pos.z - 5);
    camera.updateMatrixWorld();
    communs.uFoyer.value = 5; communs.uOuverture.value = 0.01;
    grandes.forEach((o, k) => {
      const p = o.loin, c = o.case, m = o.m, v = o.u;
      m.position.set(mele(p[0], c[0], r), mele(p[1], c[1], r), mele(p[2], 0, r));
      m.scale.set(mele(cl, c[2], r), mele(ch, c[3], r), 1);
      const im = o.ph / (2 / 3), pl = [0.5 - Math.min(1, 1 / im) / 2, 0.5 - Math.min(1, im) / 2, Math.min(1, 1 / im), Math.min(1, im)];
      v.uCadre.value.set(...o.plein.map((a, q) => mele(a, pl[q], r)));
      const devant = pos.z - m.position.z;
      v.uForce.value = Math.max(r, doux(0.6, 3.4, devant)) * (k === i || k === j || r > 0 ? 1 : 0.6);
      v.uPose.value = 1.12 * o.pose * (1 - o.eclair * 0.2) + 0.018;
      v.uEclair.value = o.eclair * 9; v.uSature.value = 1.04; v.uPlein.value = 1 / aspect;
      m.visible = devant > 0.4;
    });
    petites.forEach((o, k) => {
      if (!o.case) return;
      const p = o.loin, c = o.case;
      o.m.position.set(mele(p[0], c[0], r), mele(p[1], c[1], r), mele(p[2], 0, r));
      o.m.scale.set(c[2], c[3], 1);
      const d = pos.z - o.m.position.z, pres = Math.exp(-Math.max(d - 3, 0) * 0.16);
      o.u.uForce.value = Math.max(r, doux(0.4, 1.6, d));
      o.u.uPose.value = mele(0.1 * pres, 1.15, r) + ouvre * 0.7 * pres;
      o.m.visible = d > 0.3 && (r > 0 || d < 16);
    });
    g.halo = [0.8, 0.62, 0.52]; g.fumee = [0.5, 0.32, 0.26]; g.fuite = 0.05 + 0.1 * r;
    g.file[0] = Math.sin(va * Math.PI) * 0.1;
    g.lisible = fixe ? 0.7 : u < 0 ? 0.3 : 0.7 * (1 - r) + r * 0.6; g.bas = haut ? [0.16, 0.32] : [0.1, 0.3];
    const enHaut = actif % 3 === 2;
    g.ombre = enHaut ? [0.25, 0.84, 0.6, 0.24] : actif % 3 === 1 ? [0.8, 0.16, 0.6, 0.24] : [0.2, 0.16, 0.6, 0.24];
    g.ombreForce = actif >= 0 && actif < n ? 0.5 * (1 - ouvre) : 0;
    return g;
  }
  return { scene, camera, placer, dessiner, poids: (x) => doux(-0.7, -0.1, x) * (1 - doux(1, 1.7, x)), fixes: (x) => { const a = clubActif(x, n); return a < 0 ? 0 : a >= n ? 1 : (a + 0.45 + 0.62) / (n + 0.62 + 0.95); }, main: () => 4.6 };
}
