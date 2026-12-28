// Artistes : un nom à la fois, écrit au-dessus d'une petite silhouette. Trois lampes différentes, jamais la grande lampe orange.
import * as THREE from "three";
import { ecrireMot } from "./alphabet.js";
import { artisteActif } from "./decoupe.js";
import { borne, camera as creerCamera, charger, creerEcriture, creerPhoto, doux, LAMPES, lampes, reglages, TAN, V3 } from "./outils.js";
import { creerPluie } from "./trait.js";

let SOL = -2.35;
// Un fil rouge très fin, un tube froid, une étincelle.
const SOURCES = [
  { coeur: V3(1, 0.05, 0.035), bord: V3(1, 0.02, 0.02), fin: 0.5, lampe: 0.02, gain: 2.6, feu: V3(1, 0.1, 0.07), force: 0.8, fumee: [0.9, 0.06, 0.05], halo: [0.9, 0.22, 0.2] },
  { coeur: V3(0.3, 0.62, 1), bord: V3(0.12, 0.3, 1), fin: 1.5, lampe: 0.05, gain: 2.1, feu: V3(0.42, 0.68, 1), force: 0.9, fumee: [0.14, 0.32, 0.9], halo: [0.4, 0.65, 1] },
  { coeur: V3(1, 0.72, 0.42), bord: V3(1, 0.5, 0.2), fin: 0.6, lampe: 0.018, gain: 1.8, feu: V3(1, 0.74, 0.46), force: 0.9, fumee: [0.8, 0.45, 0.24], halo: [1, 0.62, 0.36], pluie: true },
];

export async function creer({ communs, petit, etat, options, souris }) {
  const scene = new THREE.Scene(), camera = creerCamera(), g = reglages(), feux = lampes(), couleur = V3(1, 0.1, 0.07);
  const [image, relief] = await Promise.all(["pied", "relief-pied"].map((n) => charger(`/lumiere/${n}.webp`)));
  const corps = creerPhoto(image, relief, feux, communs, { silhouette: true, virage: 0, lumiere: couleur, ordre: 3, bleu: 1 });
  const reflet = new THREE.Mesh(corps.geometry, corps.material.clone());
  Object.assign(reflet.material.uniforms, corps.material.uniforms, { uForce: { value: 0.2 } });
  reflet.material.side = THREE.DoubleSide; reflet.renderOrder = 1;
  scene.add(corps, reflet);
  // Deux écritures : l'une s'efface pendant que l'autre s'écrit.
  const plumes = [3, 11].map((graine) => {
    const e = creerEcriture(communs, { n: 1500, brins: petit ? 12 : 16, segments: petit ? 900 : 1200, graine });
    const m = new THREE.Mesh(e.trait.geometry, e.trait.material.clone());
    Object.assign(m.material.uniforms, e.trait.material.uniforms, { uGain: { value: 0 }, uFin: { value: 3 } });
    m.frustumCulled = false; m.scale.y = -1; m.position.y = 2 * SOL;
    const pluie = creerPluie(e.texture, e.n, petit ? 700 : 1500, communs);
    Object.assign(pluie.material.uniforms.uPortee, { value: 26 }); pluie.material.uniforms.uSol.value = SOL; pluie.material.uniforms.uVitesse.value = 3.6; pluie.material.uniforms.uPoids.value = 5.5; pluie.material.uniforms.uCoeur.value = V3(1, 0.7, 0.4);
    e.trait.renderOrder = 4; m.renderOrder = 2; pluie.renderOrder = 5;
    scene.add(e.trait, m, pluie);
    return { e, m, pluie, vif: 0, debut: 0, src: SOURCES[0], i: -1 };
  });
  let courant = 0, haut = false, L = 10, H = 6;
  function placer(aspect) {
    haut = aspect < 0.8;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    L = 20 * TAN * aspect; H = 20 * TAN;
    SOL = haut ? -0.24 * H : -2.2;
    for (const p of plumes) { p.m.position.y = 2 * SOL; p.pluie.material.uniforms.uSol.value = SOL; }
    const h = haut ? 1.55 : 2.1, l = (h * 1014) / 1478;
    corps.scale.set(l, h, 1); const cote = haut ? L * 0.17 : 0;
    corps.position.set(cote, SOL + h * 0.485, 0.2);
    reflet.scale.set(l, -h, 1); reflet.position.set(cote, SOL - h * 0.485, 0.2);
    plumes.forEach((p) => p.i >= 0 && tracer(p, p.i));
  }
  function tracer(p, i) {
    const nom = String(options.noms()[i] ?? ""), s = SOURCES[i % SOURCES.length], mots = nom.split(/\s+/).filter(Boolean);
    let pts;
    // Sur téléphone, un nom en deux mots s'écrit sur deux lignes.
    if (haut && mots.length > 1) { const a = Math.ceil(mots.length / 2); pts = [mots.slice(0, a).join(" "), mots.slice(a).join(" ")].flatMap((m, j) => ecrireMot(m, { x: 0, y: H * (0.32 - j * 0.17), l: L * 0.8, h: H * 0.13, lampe: s.lampe, creux: 0.2 }).pts); }
    else pts = ecrireMot(nom, { x: 0, y: haut ? H * 0.25 : 1, l: L * 0.84, h: haut ? 1.5 : 2.05, lampe: s.lampe, creux: 0.35 }).pts;
    if (!pts.length) pts = [[0, 1, 0, 0, 0.01], [0.1, 1, 0, 0, 0.01], [0.2, 1, 0, 0, 0.01]];
    p.e.ecrire(pts, 0.7);
    p.i = i; p.nom = nom; p.src = s;
    p.e.u.uCoeur.value = s.coeur; p.e.u.uBord.value = s.bord; p.e.u.uFin.value = s.fin;
  }
  function dessiner({ x, delta, fixe }) {
    const n = options.noms().length, t = etat.t, voulu = n ? borne(etat.artiste ?? artisteActif(x, n), 0, n - 1) : 0;
    if ((plumes[courant].i !== voulu || plumes[courant].nom !== String(options.noms()[voulu] ?? "")) && (fixe || t - plumes[courant].debut > 0.28 || plumes[courant].i < 0)) {
      courant = 1 - courant; const p = plumes[courant];
      tracer(p, voulu); p.debut = t; p.vif = 1;
    }
    const p0 = plumes[courant];
    plumes.forEach((p, j) => {
      const actif = j === courant, ecrit = fixe ? 1 : doux(0, 1.5, t - p.debut), u = p.e.u, s = p.src;
      p.vif = fixe ? +actif : actif ? 1 : p.vif * Math.exp(-delta * 4.5);
      const tete = p.e.tete(ecrit);
      u.uTete.value = tete; u.uGain.value = s.gain * p.vif; u.uEcriture.value = 1.3 - doux(1.3, 2.4, t - p.debut) * 1.1; u.uPouls.value = ((t * 260) % 2600) - 400;
      p.m.material.uniforms.uGain.value = s.gain * p.vif * (haut ? 0.05 : 0.16);
      p.e.trait.visible = p.m.visible = p.vif > 0.01 && p.i >= 0;
      p.pluie.visible = p.e.trait.visible && !fixe && (s.pluie || ecrit < 1);
      const up = p.pluie.material.uniforms;
      up.uTete.value = Math.min(tete, p.e.n - 2); up.uPortee.value = ecrit < 1 ? 26 : 1500; up.uDebit.value = ecrit < 1 ? (s.pluie ? 1 : 0.12) : s.pluie ? 0.16 : 0; up.uGain.value = 6 * p.vif; up.uVitesse.value = ecrit < 1 ? 3.6 : 1; up.uCoeur.value = s.coeur;
      if (actif) {
        couleur.lerp(s.feu, fixe ? 1 : 1 - Math.exp(-delta * 6));
        for (let i = 0; i < LAMPES - 1; i++) { const q = Math.floor((p.e.n - 1) * ((i + 0.5) / (LAMPES - 1))), k = q * 4; feux[i].set(p.e.tab[k] * 0.55, p.e.tab[k + 1], 1.5, q < tete ? s.force : 0); }
        for (const a of [0, 1, 2]) { g.fumee[a] += (s.fumee[a] - g.fumee[a]) * (fixe ? 1 : 0.08); g.halo[a] += (s.halo[a] - g.halo[a]) * (fixe ? 1 : 0.08); }
      }
    });
    feux[LAMPES - 1].set(souris.monde.x, souris.monde.y, souris.monde.z, souris.actif * 1.6);
    corps.material.uniforms.uBase.value = 0.03;
    // Le sol ne se voit que par ce qu'il renvoie.
    camera.position.set(etat.cx * 0.9 + (borne(x) - 0.5) * (haut ? 0.3 : 1.6), 0.15 + etat.cy * 0.3, 10 + (haut ? 0 : 0.3));
    camera.lookAt(0, haut ? -0.35 : -0.42, 0); camera.updateMatrixWorld();
    communs.uFoyer.value = 10; communs.uOuverture.value = 0.012;
    g.fuite = 0.03; g.lisible = 0.9; g.bas = haut ? [0.3, 0.36] : [0.24, 0.28];
    return g;
  }
  return { scene, camera, placer, dessiner, fixes: (x) => borne(x), main: () => 9.2 };
}
