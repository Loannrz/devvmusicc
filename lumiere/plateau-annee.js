// Les années suivantes : chacune est écrite d'une autre façon, avec une autre photo.
import * as THREE from "three";
import { ecrireMot } from "./alphabet.js";
import { borne, camera as creerCamera, charger, creerEcriture, creerPhoto, creerVue, doux, LAMPES, lampes, mele, reglages, TAN, V3 } from "./outils.js";
import { creerPluie } from "./trait.js";

export async function creer(outils) {
  const maniere = { pluie, file, ruban }[outils.options.maniere] ?? pluie;
  return maniere(outils);
}

/* ---------- Écrite en pluie d'étincelles ---------- */
async function pluie({ communs, petit, etat, options, souris }) {
  const scene = new THREE.Scene(), camera = creerCamera(), g = reglages(), feux = lampes();
  const [image, relief] = await Promise.all(["assis", "relief-assis"].map((n) => charger(`/lumiere/${n}.webp`)));
  const corps = creerPhoto(image, relief, feux, communs, { silhouette: true, virage: 0, lumiere: V3(1, 0.72, 0.42), bords: new THREE.Vector4(0.001, 0.001, 0.12, 0.001), ordre: 2 });
  const e = creerEcriture(communs, { n: 1100, brins: petit ? 9 : 12, segments: 800, graine: 13 });
  const or = V3(1, 0.62, 0.28);
  e.u.uCoeur.value = or; e.u.uBord.value = V3(1, 0.4, 0.12); e.u.uFin.value = 0.8;
  const gerbe = creerPluie(e.texture, e.n, petit ? 900 : 2000, communs), chute = creerPluie(e.texture, e.n, petit ? 900 : 2200, communs);
  for (const p of [gerbe, chute]) p.material.uniforms.uCoeur.value = or;
  Object.assign(gerbe.material.uniforms.uPortee, { value: 40 }); gerbe.material.uniforms.uVitesse.value = 4.4; gerbe.material.uniforms.uPoids.value = 6;
  chute.material.uniforms.uPortee.value = 1100; chute.material.uniforms.uVitesse.value = 0.7; chute.material.uniforms.uPoids.value = 3.4;
  e.trait.renderOrder = 3; gerbe.renderOrder = 4; chute.renderOrder = 1;
  scene.add(corps, e.trait, gerbe, chute);
  let haut = false;
  function placer(aspect) {
    haut = aspect < 0.8;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const L = 20 * TAN * aspect, H = 20 * TAN;
    const h = haut ? 5.3 : 6.3, l = (h * 1000) / 1361;
    corps.scale.set(l, h, 1);
    corps.position.set(haut ? -0.35 : -L * 0.5 + l * 0.52, haut ? -0.55 - H * 0.1 : H * 0.5 - h * 0.5 - (aspect > 1.95 ? 0.65 : 0.12), 0);
    e.ecrire(ecrireMot(options.annee, haut ? { x: 0, y: H * 0.3, z: 0.5, l: L * 0.84, h: 1.7, lampe: 0.05, creux: 0.3 } : { x: L * 0.17, y: 0.75, z: 0.4, l: L * 0.56, h: 4.3, lampe: 0.035, creux: 0.5 }).pts, 0.8);
    const sol = haut ? -1.9 : -2.75;
    gerbe.material.uniforms.uSol.value = chute.material.uniforms.uSol.value = sol;
  }
  function dessiner({ x, fixe }) {
    const p = fixe ? 1 : borne((x + 0.42) / 0.92), tete = e.tete(p), t = etat.t, fini = doux(0.97, 1, p);
    e.u.uTete.value = tete; e.u.uGain.value = 2.3; e.u.uEcriture.value = 1 - fini * 0.6; e.u.uPouls.value = ((t * 120) % 1500) - 200;
    const ug = gerbe.material.uniforms, uc = chute.material.uniforms;
    ug.uTete.value = Math.min(tete, e.n - 2); ug.uDebit.value = fixe ? 0 : mele(1, 0.12, fini); ug.uGain.value = 7;
    uc.uTete.value = Math.min(tete, e.n - 2); uc.uDebit.value = fixe ? 0.8 : 0.75; uc.uGain.value = 3.6;
    const n = LAMPES - 2;
    for (let i = 0; i < n; i++) {
      const s = Math.floor((e.n - 1) * ((i + 0.5) / n)), k = s * 4;
      feux[i].set(e.tab[k], e.tab[k + 1], 1.7, s < tete ? 0.6 * (0.85 + 0.15 * Math.sin(t * 7 + i * 2.3)) : 0);
    }
    const k = Math.floor(borne(tete, 0, e.n - 1)) * 4;
    feux[n].set(e.tab[k], e.tab[k + 1], 1.6, (1 - fini) * 4 * (0.8 + 0.2 * Math.sin(t * 23)));
    feux[n + 1].set(souris.monde.x, souris.monde.y, souris.monde.z, souris.actif * 2.6);
    corps.material.uniforms.uBase.value = 0.05; corps.material.uniforms.uForce.value = 1;
    camera.position.set(etat.cx * 0.45 + (x - 0.5) * (haut ? 0.12 : 0.6), etat.cy * 0.25, 10.4 - borne(x, -1, 2) * 0.55);
    camera.lookAt((x - 0.5) * 0.3, 0, 0); camera.updateMatrixWorld();
    communs.uFoyer.value = camera.position.z; communs.uOuverture.value = 0.03;
    g.halo = [1, 0.6, 0.32]; g.fumee = [1, 0.5, 0.24]; g.fuite = 0.08; g.lisible = 0.9; g.bas = haut ? [0.24, 0.4] : [0.1, 0.3];
    return g;
  }
  return { scene, camera, placer, dessiner, fixes: () => 0.6, main: () => 9 };
}

/* ---------- Écrite en filé, sur une pellicule noir et blanc ---------- */
async function file({ communs, petit, etat, options }) {
  const scene = new THREE.Scene(), camera = creerCamera(), g = reglages();
  const vue = creerVue(await charger("/commun/photos/club-2511c.webp"));
  const e = creerEcriture(communs, { n: 1100, brins: petit ? 70 : 110, segments: petit ? 600 : 800, graine: 5 });
  e.u.uCoeur.value = V3(1, 0.93, 0.86); e.u.uBord.value = V3(0.9, 0.82, 0.74); e.u.uFin.value = 0.7;
  e.trait.renderOrder = 3;
  scene.add(vue, e.trait);
  let haut = false;
  function placer(aspect) {
    haut = aspect < 0.8;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const L = 20 * TAN * aspect, H = 20 * TAN, im = vue.material.uniforms.uPhoto.value.image, ph = im.width / im.height;
    const l = L * 1.32, h = H * 1.32, a = l / h, w = Math.min(1, a / ph), hh = Math.min(1, ph / a);
    vue.scale.set(l, h, 1); vue.position.z = -1.6;
    vue.material.uniforms.uCadre.value.set(0.5 - w / 2, borne(0.55 - hh / 2, 0, 1 - hh), w, hh);
    // Sur téléphone, l'année tient sur deux lignes : elle reste grande et se lit.
    const an = String(options.annee), pts = haut ? [an.slice(0, 2), an.slice(2)].flatMap((m, j) => ecrireMot(m, { x: -0.06 * L, y: H * (0.15 - j * 0.27), z: 0, l: L * 0.78, h: H * 0.235, lampe: 0.1, ratio: 0.72 }).pts) : ecrireMot(an, { x: 0, y: -0.1, z: 0, l: L * 0.8, h: 4.6, lampe: 0.12, ecart: 0.36 }).pts;
    const m = e.ecrire(pts, 0.5);
    // Toute l'écriture est filée dans la même direction : un appareil qui suit une lumière qui passe.
    const f = haut ? 0.2 : 0.56;
    for (let i = 0; i < e.n; i++) { const k = (e.n + i) * 4; m.tab[k] = f; m.tab[k + 1] = 0.02; m.tab[k + 2] = 0; }
    e.tab.set(m.tab); e.texture.needsUpdate = true;
  }
  function dessiner({ x, fixe }) {
    const arrive = fixe ? 1 : doux(-0.75, haut ? -0.05 : 0.1, x), part = fixe ? 0 : doux(haut ? 1.05 : 0.9, 1.5, x), t = etat.t;
    e.u.uTete.value = e.n + 5; e.u.uEcriture.value = 0;
    e.u.uGain.value = 1.05 * arrive * (1 - part * 0.7); e.u.uPouls.value = ((t * 200) % 1700) - 300;
    // Le filé se resserre jusqu'à devenir lisible, puis repart.
    e.u.uLampe.value = mele(5, 1, arrive) + part * 6 + Math.sin(t * 0.5) * 0.08;
    e.trait.position.x = (1 - arrive) * -7 + part * 8;
    const v = vue.material.uniforms;
    v.uGris.value = 1; v.uPose.value = 0.5 * arrive; vue.position.x = (1 - arrive) * -1.2 + part * 1.2 - etat.cx * 0.15;
    camera.position.set(etat.cx * 0.35, etat.cy * 0.2, 10 - borne(x) * 0.35); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
    communs.uFoyer.value = 10; communs.uOuverture.value = 0.02;
    g.file[1] = fixe ? 0 : (1 - arrive) * 0.32 + part * 0.36 + borne(etat.vitesse * 0.02, -0.06, 0.06);
    g.halo = [0.62, 0.6, 0.58]; g.fumee = [0.4, 0.38, 0.36]; g.gris = 1; g.fuite = 0; g.lisible = 0.75; g.bas = haut ? [0.24, 0.38] : [0.14, 0.34];
    return g;
  }
  return { scene, camera, placer, dessiner, fixes: () => 0.45, main: () => 9 };
}

/* ---------- L'année en cours : un ruban de lumière que l'on traverse ---------- */
async function ruban({ communs, petit, etat, options }) {
  const scene = new THREE.Scene(), camera = creerCamera(), g = reglages();
  const vue = creerVue(await charger("/commun/photos/club-2612b.webp"));
  const e = creerEcriture(communs, { n: 1500, brins: petit ? 84 : 120, segments: petit ? 900 : 1300, graine: 17 });
  e.u.uCoeur.value = V3(1, 0.3, 0.09); e.u.uBord.value = V3(0.9, 0.06, 0.02);
  e.trait.renderOrder = 3;
  scene.add(vue, e.trait);
  let haut = false, large = 10;
  function placer(aspect) {
    haut = aspect < 0.8;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const L = 20 * TAN * aspect, H = 20 * TAN; large = L;
    // Des chiffres énormes, plus hauts que l'écran : on les lit en passant, un par un, puis d'un coup en reculant.
    const m = ecrireMot(options.annee, { l: haut ? 7.4 : 15.5, h: haut ? 5 : 6.6, lampe: 0.1, creux: 1.3, ecart: 0.34 });
    e.ecrire(m.pts, 1.4);
    // Une lampe plate : le ruban se tord en suivant le geste.
    const base = haut ? 0.36 : 0.62;
    for (let i = 0; i < e.n; i++) { const k = (e.n + i) * 4, a = 0.9 + 0.5 * Math.sin(i * 0.011) + 0.25 * Math.sin(i * 0.027 + 1), l = base * (0.62 + 0.38 * Math.sin(i * 0.017 + 2) ** 2); e.tab.set([Math.cos(a) * l, Math.sin(a) * l * 0.55, Math.sin(a) * l * 0.9, 0.5], k); }
    e.texture.needsUpdate = true;
    const im = vue.material.uniforms.uPhoto.value.image, ph = im.width / im.height, z = -9, d = 13.4, h = 2 * TAN * d * 1.1, l = h * aspect, w = Math.min(1, aspect / ph), hh = Math.min(1, ph / aspect);
    vue.scale.set(l, h, 1); vue.position.set(0, 0, z);
    vue.material.uniforms.uCadre.value.set(0.5 - w / 2, borne((haut ? 0.6 : 0.43) - hh / 2, 0, 1 - hh), w, hh);
  }
  function dessiner({ x, fixe }) {
    const t = etat.t, p = fixe ? 1 : borne((x + 0.5) / 0.72), v = vue.material.uniforms, traverse = fixe ? 0 : doux(0.42, 0.86, x), recule = fixe ? 1 : doux(-0.2, 0.36, x);
    e.u.uTete.value = e.tete(p); e.u.uEcriture.value = 1 - doux(0.95, 1, p) * 0.7;
    e.u.uGain.value = 1.7 * (1 - doux(0.72, 0.95, x) * 0.8 * (fixe ? 0 : 1)); e.u.uPouls.value = ((t * 170) % 2200) - 300;
    v.uPose.value = 1.05 * (fixe ? 0.35 : 0.1 * recule + doux(0.5, 0.88, x)); v.uSature.value = 1;
    const cx = fixe ? 0 : mele(-large * 0.3, 0, recule), z = mele(mele(haut ? 9 : 7, haut ? 13.5 : 11.6, recule), 4.2, traverse);
    camera.position.set(cx + etat.cx * 0.4 + traverse * (haut ? -0.35 : -0.6) * (1 - doux(0.86, 1.1, x)), etat.cy * 0.25 + traverse * 0.1 + (haut ? -0.9 : -0.55 * (1 - traverse)), z);
    camera.up.set(Math.sin(traverse * Math.PI) * 0.12, 1, 0); camera.lookAt(cx * 0.8 + etat.cx * 0.1, haut ? -0.9 : -0.55 * (1 - traverse), -9); camera.updateMatrixWorld();
    communs.uFoyer.value = mele(z, 9, doux(0.6, 0.9, x)); communs.uOuverture.value = 0.05;
    g.fuite = 0.2; g.file[0] = Math.sin(traverse * Math.PI) * 0.12; g.halo = [1, 0.42, 0.17];
    g.lisible = 0.9; g.bas = haut ? [0.24, 0.42] : [0.42, 0.36];
    return g;
  }
  return { scene, camera, placer, dessiner, fixes: () => 0.4, main: () => 8 };
}
