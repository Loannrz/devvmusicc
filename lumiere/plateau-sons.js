// Sons : le trait devient le son. Il naît au point de lecture et court vers les deux bords.
import * as THREE from "three";
import { etatSon } from "../src/commun.js";
import { borne, camera as creerCamera, charger, creerVue, doux, mele, reglages, TAN } from "./outils.js";
import { creerPluie, creerTrait, tableau } from "./trait.js";
import { adresseFilm } from "../src/attente.js";

const FILM = "/commun/videos/club-bleu.mp4";

const K = 520, PAS = 1 / 90, MEMOIRE = 420; // points du trait, pas de temps gardé, nombre de pas
const VITESSE = 4.6; // unités par seconde : les graves voyagent le long du trait

export async function creer({ communs, petit, etat, souris }) {
  const scene = new THREE.Scene(), camera = creerCamera(), g = reglages();
  const affiche = await charger("/commun/videos/club-bleu.jpg");
  const vue = creerVue(affiche);
  scene.add(vue);
  let film = null;
  const lancer = () => {
    if (film) return;
    film = Object.assign(document.createElement("video"), { src: adresseFilm(FILM), muted: true, loop: true, playsInline: true, preload: "auto" });
    film.addEventListener("playing", () => { vue.material.uniforms.uPhoto.value = new THREE.VideoTexture(film); }, { once: true });
  };

  const tab = new Float32Array(K * 8), courbe = tableau(tab, K);
  const trait = creerTrait(courbe, K, petit ? 54 : 72, petit ? 520 : 800, communs, 21), u = trait.material.uniforms;
  u.uTete.value = K + 5; u.uEcriture.value = 0;
  const pluie = creerPluie(courbe, K, petit ? 500 : 1300, communs), up = pluie.material.uniforms;
  trait.renderOrder = 3; pluie.renderOrder = 4;
  scene.add(trait, pluie);

  /* Mémoire du son : graves, médiums et aigus des dernières secondes. */
  const memoire = { g: new Float32Array(MEMOIRE), n: new Float32Array(MEMOIRE), m: new Float32Array(MEMOIRE), a: new Float32Array(MEMOIRE), i: 0, reste: 0 };
  const suivi = { bas: 0.2, haut: 0.6, moyenne: 0, vif: 0, p: 0.5, eclat: 0, mBas: 0, mHaut: 0.4 };
  const lire = (t, age) => { const q = Math.min(age / PAS, MEMOIRE - 2), i = Math.floor(q), f = q - i, a = (memoire.i - 1 - i + MEMOIRE * 2) % MEMOIRE, b = (a - 1 + MEMOIRE) % MEMOIRE; return t[a] * (1 - f) + t[b] * f; };
  function ecouter(son, delta) {
    // Chaque morceau a son niveau : on garde l'écart au plus bas et au plus haut entendus récemment.
    const gr = son?.graves ?? 0, me = son?.mediums ?? 0, ai = son?.aigus ?? 0;
    const suivre = (v, c, d) => mele(c, v, 1 - Math.exp(-delta * d));
    suivi.haut = gr > suivi.haut ? suivre(gr, suivi.haut, 30) : suivre(gr, suivi.haut, 0.5);
    suivi.bas = gr < suivi.bas ? suivre(gr, suivi.bas, 30) : suivre(gr, suivi.bas, 0.5);
    suivi.mHaut = me > suivi.mHaut ? suivre(me, suivi.mHaut, 30) : suivre(me, suivi.mHaut, 0.4);
    suivi.mBas = me < suivi.mBas ? suivre(me, suivi.mBas, 30) : suivre(me, suivi.mBas, 0.4);
    const n = son ? borne((gr - suivi.bas) / Math.max(suivi.haut - suivi.bas, 0.07)) : 0;
    suivi.moyenne = suivre(n, suivi.moyenne, 2.6);
    const m = son ? borne((me - suivi.mBas) / Math.max(suivi.mHaut - suivi.mBas, 0.06)) : 0;
    suivi.eclat = suivre(son ? ai : 0, suivi.eclat, 14);
    suivi.vif = suivre(son ? 1 : 0, suivi.vif, son ? 5 : 1.6);
    memoire.reste += delta;
    const d = (memoire.i - 1 + MEMOIRE) % MEMOIRE, avant = [memoire.g[d], memoire.n[d], memoire.m[d], memoire.a[d]], pas = Math.min(Math.floor(memoire.reste / PAS), 30);
    for (let i = 1; i <= pas; i++) {
      const f = i / pas, j = memoire.i;
      memoire.g[j] = mele(avant[0], (n - suivi.moyenne) * 1.25, f); memoire.n[j] = mele(avant[1], n, f); memoire.m[j] = mele(avant[2], m, f); memoire.a[j] = mele(avant[3], son ? ai : 0, f);
      memoire.i = (j + 1) % MEMOIRE;
    }
    memoire.reste -= pas * PAS;
  }

  let haut = false, demi = 5, y0 = -0.5;
  function placer(aspect) {
    haut = aspect < 0.8;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    demi = 10 * TAN * aspect;
    y0 = haut ? (aspect > 0.48 ? 1.2 : 0.6) : aspect > 1.95 ? 0.5 : -0.75; // plus haut quand l'écran est court
    // La vidéo est en hauteur : on garde le buste et la salle, les bords se perdent dans la nuit.
    const uv = vue.material.uniforms, d = 11.5, hE = 2 * TAN * d, lE = hE * aspect;
    if (haut) { vue.scale.set(hE * 1.06 * 0.5625, hE * 1.06, 1); vue.position.set(0, 1.15, -1.5); uv.uCadre.value.set(0, 0, 1, 1); uv.uBords.value.set(0.02, 0.02, 0.34, 0.2); }
    else { const l = lE * 0.72, h = hE * 1.04, part = Math.min(1, h / (l / 0.5625)); vue.scale.set(l, h, 1); vue.position.set(0, 0, -1.5); uv.uCadre.value.set(0, borne(0.6 - part * 0.76, 0, 1 - part), 1, part); uv.uBords.value.set(0.34, 0.34, 0.1, 0.12); }
    up.uSol.value = haut ? -2.1 : -2.5;
  }

  const bruit = (x) => Math.sin(x) * 0.5 + Math.sin(x * 2.17 + 1.3) * 0.3 + Math.sin(x * 4.7 + 0.4) * 0.2;
  function dessiner({ x, delta, fixe }) {
    const t = etat.t, son = etatSon(), v = vue.material.uniforms;
    if (!fixe) { lancer(); film.paused && film.readyState > 1 ? film.play().catch(() => {}) : film.readyState < 2 && film.play().catch(() => {}); clearTimeout(suivi.arret); suivi.arret = setTimeout(() => film.pause(), 400); }
    if (delta) ecouter(etat.son, delta);
    const vif = suivi.vif, part = son.duree ? son.temps / son.duree : 0;
    suivi.p = son.piste ? mele(suivi.p, mele(0.1, 0.9, part), 1 - Math.exp(-delta * 6)) : 0.5;
    const xp = mele(-demi, demi, suivi.p), large = demi * 1.5, joue = son.piste ? Math.max(vif, 0.6) : 0, taille = haut ? 0.62 : 1;
    for (let i = 0; i < K; i++) {
      const f = i / (K - 1), X = mele(-large, large, f), d = Math.abs(X - xp), age = d / VITESSE / (haut ? 0.5 : 1), loin = Math.exp(-d * (haut ? 0.3 : 0.11));
      const gr = lire(memoire.g, age) * loin, n = lire(memoire.n, age) * loin, m = lire(memoire.m, age) * loin, a = lire(memoire.a, age) * loin;
      // Au repos, le trait respire. Le son prend sa place : la houle vient des graves, la torsion des médiums.
      const repos = (Math.sin(X * 0.52 + t * 0.35 + 0.7) * 0.42 + Math.sin(X * 1.13 - t * 0.22) * 0.13) * mele(1, 0.35, vif) * taille;
      const Y = y0 + repos + gr * (gr > 0 ? 2.1 : 1.05) * taille + bruit(X * 9 + t * 7) * a * 0.34 * taille;
      const Z = 1.1 * Math.sin(X * 0.41 + t * 0.2 + 2.2) + (m - 0.4) * 0.9 * vif;
      const joueIci = X < xp ? 1 : mele(1, 0.13, joue), tete = Math.exp(-((X - xp) ** 2) / (haut ? 0.012 : 0.05)) * joue;
      const texture = 0.55 + 0.5 * bruit(X * 2.3 + 9) ** 2 + 0.25 * bruit(X * 0.9 - t * 0.5);
      tab.set([X, Y, Z, borne(texture, 0.2, 1.2) * joueIci * (0.62 + n * 0.5) + tete * 1.6], i * 4);
      const l = (0.2 + (0.1 * bruit(X * 0.7 + t * 0.3) + n * 0.52) * mele(0.6, 1, vif)) * taille * (X > xp ? mele(1, 0.55, joue) : 1), ang = 1.15 + (m * 1.25 - 0.2) * Math.sin(X * 1.1 + t * 0.6) * vif + 0.35 * Math.sin(X * 0.6 + t * 0.21);
      tab.set([Math.cos(ang) * l, Math.sin(ang) * l, (m - 0.3) * l * 1.2, l], (K + i) * 4);
    }
    courbe.needsUpdate = true;
    u.uGain.value = 1.55 * doux(-0.7, -0.1, x);
    u.uPouls.value = son.piste ? -999 : ((t * 90) % (K + 300)) - 100;
    const ip = ((xp + large) / (2 * large)) * (K - 1);
    up.uTete.value = ip + 4; up.uPortee.value = haut ? 22 : 34; up.uDebit.value = son.lecture ? borne(0.12 + suivi.eclat * 2.6) : 0; up.uGain.value = 5 * vif; up.uVitesse.value = 2.4 + suivi.eclat * 5; up.uPoids.value = 5.5;
    pluie.visible = vif > 0.02;

    v.uPose.value = 1.35; v.uSature.value = 1.08;
    v.uForce.value = doux(-0.8, -0.15, x);
    const recul = mele(10.6, 9.4, doux(-0.3, 1.2, x));
    camera.position.set(etat.cx * (haut ? 0.1 : 0.5) + Math.sin(t * 0.17) * 0.06 + (x - 0.4) * (haut ? 0.1 : 0.7), etat.cy * 0.2 + 0.1, recul - (son.lecture ? lire(memoire.n, 0) * 0.07 : 0));
    camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
    communs.uFoyer.value = recul; communs.uOuverture.value = 0.045;
    g.fumee = [0.7, 0.4, 0.42]; g.fond = [0.0012, 0.0022, 0.0095]; g.fuite = 0.1; g.lisible = haut ? 0.95 : 0.85; g.bas = haut ? (camera.aspect > 0.48 ? [1.05, 0.72] : [0.95, 0.62]) : [0.55, 0.42];
    return g;
  }
  return { scene, camera, placer, dessiner, fixes: () => 0.4, main: () => 9 };
}
