// Premier plateau : l'ouverture, la nuit traversée au-dessus du public, puis la première année.
import * as THREE from "three";
import { DEPART, mesurer, N } from "./geste.js";
import { borne, camera as creerCamera, charger, creerPhoto, doux, etapes, LAMPES, lampes, lisser, reglages, TAN, V3 } from "./outils.js";
import { creerEtincelles, creerTrait, tableau } from "./trait.js";

export async function creer({ communs, petit, options, etat, souris }) {
  const scene = new THREE.Scene(), camera = creerCamera();
  let geste = mesurer(innerWidth / innerHeight, options.annee), courbe = tableau(geste.tab, N);
  const trait = creerTrait(courbe, N, petit ? 58 : 64, petit ? 900 : 1150, communs);
  const etincelles = creerEtincelles(courbe, N, geste.tab, petit ? 1500 : 4200, communs);
  const [pose, reliefPose, portrait, reliefPortrait, public_] = await Promise.all(["pose", "relief-pose", "portrait", "relief-portrait", "public"].map((n) => charger(`/lumiere/${n}.webp`)));
  const lampesPose = lampes(), lampesPortrait = lampes(), lampesPublic = lampes();
  const photo = (...a) => { const m = creerPhoto(...a); scene.add(m); return m; };
  const fond = photo(pose, reliefPose, lampesPose, communs, { bords: new THREE.Vector4(0.3, 0.12, 0.05, 0.34), noir: V3(0.003, 0.0085, 0.011), ordre: 0, bleu: 0.62 });
  const foule = photo(public_, public_, lampesPublic, communs, { bords: new THREE.Vector4(0.2, 0.2, 0.02, 0.3), noir: V3(0.0016, 0.0006, 0.0006), ordre: 0.5, bleu: 0.5 });
  const salle = photo(portrait, reliefPortrait, lampesPortrait, communs, { bords: new THREE.Vector4(0.2, 0.2, 0.22, 0.16), noir: V3(0.0022, 0.0018, 0.002), ordre: 1, coin: 1 });
  const buste = photo(portrait, reliefPortrait, lampesPortrait, communs, { bords: new THREE.Vector4(0.02, 0.02, 0.22, 0.001), noir: V3(0.0022, 0.0018, 0.002), ordre: 2, silhouette: true });
  // Le même trait, dessiné en deux fois : ce qui passe derrière le buste avant lui, le reste après.
  const derriere = (o) => {
    const c = new THREE.Mesh(o.geometry, o.material.clone());
    Object.assign(c.material.uniforms, o.material.uniforms, { uFenetre: { value: new THREE.Vector2() } });
    c.frustumCulled = false; c.renderOrder = 1.5;
    scene.add(c);
    return c;
  };
  const traitLoin = derriere(trait), etincellesLoin = derriere(etincelles);
  trait.renderOrder = 5; etincelles.renderOrder = 6;
  scene.add(trait, etincelles);

  /* ---------- Mise en place selon l'écran ---------- */
  let haut = false, reperes = {};
  function placer(aspect) {
    haut = aspect < 0.8;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    geste = mesurer(aspect, options.annee);
    courbe.image.data.set(geste.tab);
    courbe.needsUpdate = true;
    reperes = pointFinal(geste);
    // La photo d'ouverture : le visage reste au même endroit, quelle que soit la largeur.
    const d = 12.4, hE = 2 * TAN * d, u = haut ? 0.5 : 0.84;
    const h = (hE * 1316 * u) / 844, l = (h * 1200) / 1316;
    const visageX = haut ? 0.3 : 0.2, traineeY = haut ? 0.13 : 0.04;
    fond.scale.set(l, h, 1);
    fond.material.uniforms.uBords.value.z = haut ? 0.36 : 0.05;
    fond.position.set(visageX * TAN * aspect * d - (0.417 - 0.5) * l, traineeY * TAN * d - (0.5 - 390 / 1316) * h, DEPART.z - d);
    // Le public, vu de dos : le trait passe au-dessus et l'éclaire.
    const lf = haut ? 9.4 : 12.4;
    foule.scale.set(lf, (lf * 9) / 16, 1); foule.position.set(haut ? 0.5 : 0.9, haut ? 0.6 : 0.75, -9.4);
    // Le portrait, en deux plans rigides : la salle derrière, le buste devant.
    const hp = haut ? 5.7 : 8.6, lp = hp / 1.5, x = haut ? 0.35 : 2.35, y = haut ? 0.05 : -0.35, k = (19.1 - 9) / (18.2 - 9);
    buste.scale.set(lp, hp, 1); buste.position.set(x - 0.03 * lp, y, -18.2);
    salle.scale.set(lp * k, hp * k, 1); salle.position.set((x - 0.03 * lp) * k, 0.15 + (y - 0.15) * k, -19.1);
  }
  const pointFinal = (g) => {
    const i = (p) => g.indice(Math.min(p, g.pts.length - 1)), m = trouverMot(g);
    return { mot: g.finMot, sortie: i(m + 3.2), haut: i(m + 6), tour: i(m + 15), annee: g.finAnnee, i, m };
  };
  const trouverMot = (g) => { let p = 0; while (g.indice(p) < g.finMot) p++; return p; };

  /* ---------- Le voyage de la caméra : k = 0 ouverture, 1 portrait, 2 lumière blanche ---------- */
  const rail = () => haut
    ? [[0, 0, 0, 10, 0, 0, 0], [0.3, 0.2, 0.9, 5, 0.5, 1.4, -4], [0.62, 0.6, 2.3, -2.5, 0.4, 1.9, -12], [1, 0.1, 0.15, -8.4, 0.1, 0.1, -18], [1.55, 0, 0.15, -9.2, 0, 0.2, -18], [2, 0, 0.4, -10, -0.1, 0.45, -18]]
    : [[0, 0, 0, 10, 0, 0, 0], [0.3, 1.1, 0.9, 4.6, 2, 1.5, -4], [0.62, 2.7, 2.5, -2.6, 0.6, 1.9, -12], [1, 0, 0.15, -9, 0, 0.1, -18], [1.55, -0.5, 0.1, -9.8, -0.35, 0.2, -18], [2, 0, 0.4, -10.6, -0.1, 0.5, -18]];
  const regard = V3(), g = reglages();
  const e = etat;
  e.ecrit = 1;
  function eclairer(lampes, de, a, tete, force) {
    const n = LAMPES - 1;
    for (let i = 0; i < n; i++) {
      const s = Math.floor(de + ((a - de) * (i + 0.5)) / n), k = s * 4, d = geste.tab;
      const vu = doux(s, s + 60, tete);
      const frais = 1 + 2.2 * Math.exp(-Math.max(0, tete - s) * 0.012) * etat.ecrit;
      lampes[i].set(d[k], d[k + 1], d[k + 2], Math.min(d[k + 3], 1.2) * vu * force * frais * (1 + etat.graves * 0.8) * (0.93 + 0.07 * Math.sin(etat.t * 3.1 + i * 2)));
    }
    lampes[n].set(souris.monde.x, souris.monde.y, souris.monde.z, souris.actif * 2.6);
  }
  function dessiner({ k, vitesse, fixe }) {
    const { i, m } = reperes;
    e.k = k;
    // La lampe écrit d'abord le mot, puis suit le défilement.
    const tFin = geste.temps[reperes.sortie], u = e.intro, voulu = tFin * (u < 0.5 ? 2 * u * u * 0.94 + u * 0.06 : 1 - (2 * (1 - u) ** 2 * 0.94 + (1 - u) * 0.06));
    let a = 0, b = N - 1; while (a < b) { const c = (a + b) >> 1; geste.temps[c] < voulu ? (a = c + 1) : (b = c); }
    const suite = etapes([[0, reperes.sortie], [0.45, i(m + 7)], [0.95, i(m + 12)], [1.12, reperes.tour], [1.42, reperes.annee], [1.6, reperes.annee + 60], [1.95, N + 4]], k);
    const tete = k > 0.02 ? Math.max(a, suite) : a;
    e.ecrit = u < 1 ? 1 - doux(0.86, 1, u) * 0.75 : 0.25 + borne(Math.abs(vitesse)) * 0.75;

    const f = [etapes([[0, 0], [0.4, 0], [0.75, i(m - 9)], [1, i(m + 2)], [2, i(m + 7)]], k), etapes([[0, i(m + 5)], [0.5, i(m + 11)], [1, i(m + 18)], [1.3, reperes.annee + 200], [2, N - 1]], k)];
    const fin = Math.min(f[1], N - 1), coupe = k > 0.35 ? Math.max(f[0], Math.min(i(m + 14), fin)) : f[0];
    traitLoin.visible = etincellesLoin.visible = coupe > f[0];
    for (const [o, loin] of [[trait, traitLoin], [etincelles, etincellesLoin]]) {
      loin.material.uniforms.uFenetre.value.set(f[0], coupe);
      o.material.uniforms.uFenetre.value.set(coupe, fin);
      o.material.uniforms.uTete.value = tete;
      o.material.uniforms.uEcriture.value = e.ecrit;
      o.material.uniforms.uGain.value = (o === trait ? etapes([[0, haut ? 2.6 : 2.3], [1, haut ? 1.5 : 1.5]], k) : 1) * (1 + e.graves * 1.1) * (0.96 + 0.04 * Math.sin(e.t * 2.3));
    }
    // Un reflet de lampe repasse lentement sur le trait déjà écrit.
    trait.material.uniforms.uPouls.value = f[0] + ((e.t * 150) % (f[1] - f[0] + 900)) - 200;

    const r = rail(), amp = haut ? 0.1 : 0.42;
    camera.position.set(lisser(r, k, 1), lisser(r, k, 2), lisser(r, k, 3));
    camera.position.x += e.cx * amp + Math.sin(e.t * 0.23) * 0.05;
    camera.position.y += e.cy * amp * 0.5 + Math.sin(e.t * 0.31) * 0.03;
    regard.set(lisser(r, k, 4), lisser(r, k, 5), lisser(r, k, 6));
    camera.up.set(Math.sin(borne(k / 1) * Math.PI) * 0.16 * (haut ? 0.5 : 1), 1, 0);
    camera.lookAt(regard);
    camera.updateMatrixWorld();
    communs.uFoyer.value = etapes([[0, 10.4], [0.3, 6], [0.62, 7], [1, 8.6], [2, 8]], k);
    communs.uOuverture.value = etapes([[0, 0.05], [0.3, 0.05], [1, 0.05], [2, 0.03]], k);

    fond.visible = k < 0.8;
    salle.visible = buste.visible = k > 0.66;
    foule.visible = k > 0.18 && k < 0.98;
    if (fond.visible) {
      eclairer(lampesPose, 0, reperes.sortie, tete, 0.62);
      const v = fond.material.uniforms;
      v.uBalayage.value = fixe ? 2 : doux(0, 0.34, u) * 1.5;
      v.uAllume.value = 0.75; v.uBase.value = 0.5;
      v.uForce.value = 1 - doux(0.32, 0.62, k);
    }
    if (foule.visible) {
      eclairer(lampesPublic, i(m + 1), i(m + 8), tete, 5);
      const v = foule.material.uniforms;
      v.uBase.value = 0.5; v.uAllume.value = 1.1; v.uForce.value = doux(0.2, 0.5, k) * (1 - doux(0.7, 0.9, k));
    }
    if (salle.visible) {
      eclairer(lampesPortrait, i(m + 9), i(m + 18), tete, haut ? 1.4 : 1.4);
      const n = doux(0.66, 1, k) * (1 - doux(1.7, 1.95, k) * 0.3);
      for (const o of [salle, buste]) { o.material.uniforms.uBase.value = 0.05; o.material.uniforms.uAllume.value = 0.25; o.material.uniforms.uForce.value = n; }
    }

    g.file[0] = borne(vitesse * 0.04, -0.14, 0.14);
    g.fuite = 0.28 + 0.12 * Math.sin(borne(k) * Math.PI) + e.graves * 0.3;
    g.lisible = etapes([[0, 0.62], [0.12, 0.95], [0.95, 0.95], [1.6, 0.95]], k);
    g.bas = haut ? [0.46, 0.4] : [0.07, 0.19];
    return g;
  }
  const fixes = (k) => (k < 0.55 ? 0 : 1.45);
  return { scene, camera, placer, dessiner, fixes, main: () => (etat.k < 0.5 ? 8.6 : 7.6) };
}
