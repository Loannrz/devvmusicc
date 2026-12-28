// Dernier plateau : on revient sur la première photo, le trait vient droit sur l'objectif et brûle la pellicule.
import * as THREE from "three";
import { borne, camera as creerCamera, charger, creerEcriture, creerVue, doux, mele, reglages, TAN, V3 } from "./outils.js";

export async function creer({ communs, petit, etat }) {
  const scene = new THREE.Scene(), camera = creerCamera(), g = reglages();
  const vue = creerVue(await charger("/lumiere/pose.webp"));
  const e = creerEcriture(communs, { n: 1200, brins: petit ? 58 : 72, segments: 900, graine: 31 });
  e.trait.renderOrder = 3; e.u.uEcriture.value = 0.6;
  scene.add(vue, e.trait);
  let haut = false;
  function placer(aspect) {
    haut = aspect < 0.8;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const d = 12, hE = 2 * TAN * d * 1.12, lE = hE * aspect, ph = 1200 / 1316, v = vue.material.uniforms;
    vue.scale.set(lE, hE, 1); vue.position.set(0, 0, -2);
    const a = lE / hE, w = Math.min(1, a / ph), h = Math.min(1, ph / a);
    v.uCadre.value.set(borne(0.42 - w * 0.5, 0, 1 - w), borne(0.52 - h * 0.5, 0, 1 - h), w, h);
    v.uBords.value.set(0.02, 0.02, 0.1, 0.1);
    const x = haut ? 0.5 : 1;
    e.ecrire([
      [-7.5 * x, 0.4, -1.4, 0.1, 0.5], [-5 * x, 0.9, -1, 0.9, 0.6], [-2 * x, 1.5, 0, 1, 0.6], [1.6 * x, 1.2, 1.4, 1, 0.55], [3.4 * x, 0.1, 2.8, 1, 0.5], [2 * x, -1.1, 4, 1, 0.45],
      [-0.6 * x, -1, 5.2, 1, 0.4], [-1.5 * x, 0, 6.2, 1, 0.34], [-0.5 * x, 0.72, 7.2, 1, 0.3], [0.5 * x, 0.42, 8.1, 1, 0.26], [0.34 * x, 0.06, 8.9, 1, 0.22], [0.1 * x, 0.02, 9.5, 1, 0.2],
    ], 1);
  }
  const p = V3();
  function dessiner({ k }) {
    const f = borne(k), t = etat.t;
    camera.position.set(etat.cx * 0.35, etat.cy * 0.2, 10 - f * 0.5);
    camera.lookAt(0, 0, -2); camera.updateMatrixWorld();
    communs.uFoyer.value = mele(11, 2.2, doux(0.15, 0.5, f)); communs.uOuverture.value = 0.05;
    const i = e.tete(mele(0.16, 0.985, doux(-0.35, 0.58, k)));
    e.u.uTete.value = i; e.u.uGain.value = mele(1.3, 2.4, doux(0.2, 0.6, f)) * (1 - doux(0.95, 0.985, f)); e.u.uPouls.value = (t * 160) % 1900 - 200;
    e.trait.visible = f < 0.985;
    const j = Math.min(Math.floor(i), e.n - 1) * 4;
    p.set(e.tab[j], e.tab[j + 1], e.tab[j + 2]).project(camera);
    g.feu[0] = borne(p.x * 0.5 + 0.5, 0.1, 0.9); g.feu[1] = borne(p.y * 0.5 + 0.5, 0.25, 0.8);
    g.brulure = etat.brulure = f >= 0.985 ? 1 : doux(0.3, 0.93, f) * 0.985;
    const v = vue.material.uniforms;
    vue.visible = f < 0.985;
    v.uPose.value = mele(0.3, 0.5, doux(-0.2, 0.3, k)) + 0.4 * doux(0.35, 0.6, f); v.uSature.value = 0.9;
    g.fuite = 0.3; g.lisible = 0.95; g.bas = haut ? [0.4, 0.46] : [0.4, 0.44];
    return g;
  }
  return { scene, camera, placer, dessiner, poids: (x) => doux(-0.62, -0.05, x), fixes: (k) => (k < 0.55 ? 0.2 : 1), main: () => 8 };
}
