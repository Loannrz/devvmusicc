// Petits outils partagés par tous les plateaux de la scène.
import * as THREE from "three";
import { limiter } from "../src/attente.js";
import { FOV, mesurerPoints } from "./geste.js";
import { photoF, photoV, vueF } from "./nuanceurs.js";
import { creerTrait, tableau } from "./trait.js";

export const TAN = Math.tan((FOV * Math.PI) / 360);
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const doux = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mele = (a, b, t) => a + (b - a) * t;
// Valeur entre des étapes [[k, valeur], ...].
export const etapes = (liste, k) => {
  if (k <= liste[0][0]) return liste[0][1];
  for (let i = 1; i < liste.length; i++) if (k <= liste[i][0]) { const [a, va] = liste[i - 1], [b, vb] = liste[i]; return va + (vb - va) * ((k - a) / (b - a)); }
  return liste.at(-1)[1];
};
// Courbe lisse par des étapes [k, v1, v2, ...] : le rail d'une caméra.
export const lisser = (r, k, c) => {
  let i = 0; while (i < r.length - 2 && k > r[i + 1][0]) i++;
  const a = r[Math.max(i - 1, 0)], b = r[i], d = r[i + 1], e = r[Math.min(i + 2, r.length - 1)], h = d[0] - b[0], t = borne((k - b[0]) / h);
  const m1 = i ? ((d[c] - a[c]) / (d[0] - a[0])) * h : 0, m2 = i < r.length - 2 ? ((e[c] - b[c]) / (e[0] - b[0])) * h : 0;
  return (2 * t ** 3 - 3 * t * t + 1) * b[c] + (t ** 3 - 2 * t * t + t) * m1 + (-2 * t ** 3 + 3 * t * t) * d[c] + (t ** 3 - t * t) * m2;
};
export const camera = (aspect = 1) => new THREE.PerspectiveCamera(FOV, aspect, 0.05, 120);

export const charger = (url) => limiter(new Promise((ok, ko) => new THREE.TextureLoader().load(url, (t) => { t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; ok(t); }, undefined, ko)));

// Une photo sur papier. taille = largeur sur hauteur de l'image visible.
const carre = new THREE.PlaneGeometry(1, 1);
export function creerVue(photo, options = {}) {
  const m = new THREE.Mesh(carre, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: photoV, fragmentShader: vueF,
    uniforms: {
      uPhoto: { value: photo }, uCadre: { value: new THREE.Vector4(0, 0, 1, 1) }, uBords: { value: new THREE.Vector4() }, uTeinte: { value: V3(1, 1, 1) }, uCentre: { value: new THREE.Vector2(0.5, 0.5) },
      uPose: { value: 0 }, uEclair: { value: 0 }, uForce: { value: 1 }, uGris: { value: 0 }, uSature: { value: 1 }, uPlein: { value: 1.5 },
    },
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  }));
  m.renderOrder = options.ordre ?? 0;
  return m;
}

// Un trait que l'on peut réécrire : mot, année ou simple ligne.
export function creerEcriture(communs, { n = 1400, brins = 48, segments = 900, graine = 7 } = {}) {
  const tab = new Float32Array(n * 8), texture = tableau(tab, n), trait = creerTrait(texture, n, brins, segments, communs, graine), u = trait.material.uniforms;
  let temps = new Float32Array(n);
  return {
    n, tab, texture, trait, u,
    ecrire(pts, tremble = 1) { const m = mesurerPoints(pts, n, tremble); tab.set(m.tab); texture.needsUpdate = true; temps = m.temps; return m; },
    // Place de la lampe quand une part p (0 à 1) du geste est faite.
    tete(p) { const but = temps[n - 1] * borne(p); let a = 0, b = n - 1; while (a < b) { const c = (a + b) >> 1; temps[c] < but ? (a = c + 1) : (b = c); } return p >= 1 ? n + 4 : a; },
  };
}

// Une photo qui ne se voit que là où des lampes l'éclairent. silhouette : personne détourée.
export const LAMPES = 10;
export const lampes = () => Array.from({ length: LAMPES }, () => new THREE.Vector4());
export function creerPhoto(image, relief, feux, communs, o = {}) {
  const m = new THREE.Mesh(carre, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: photoV, fragmentShader: photoF, defines: { LAMPES },
    uniforms: {
      uPhoto: { value: image }, uRelief: { value: relief }, uLampes: { value: feux }, uBords: { value: o.bords ?? new THREE.Vector4(0.001, 0.001, 0.001, 0.001) }, uNoir: { value: o.noir ?? V3() },
      uBase: { value: 0 }, uAllume: { value: 0 }, uSilhouette: { value: o.silhouette ? 1 : 0 }, uBalayage: { value: 2 }, uForce: { value: 1 }, uTemps: communs.uTemps,
      uBleu: { value: o.bleu ?? 0.8 }, uCoin: { value: o.coin ?? 0 }, uVirage: { value: o.virage ?? 1 }, uLumiere: { value: o.lumiere ?? V3(1, 0.9, 0.78) },
    },
    transparent: true, depthWrite: false, depthTest: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: o.silhouette ? THREE.OneMinusSrcAlphaFactor : THREE.OneFactor,
  }));
  m.renderOrder = o.ordre ?? 0;
  return m;
}

// Réglages du tirage pour un plateau. Chacun part de cette base et change ce qui lui est propre.
export const reglages = () => ({
  halo: [1, 0.48, 0.21], fumee: [1, 0.36, 0.13], fond: [0, 0, 0], bas: [0.07, 0.19], feu: [0.5, 0.5], ombre: [0.5, 0.5, 0.3, 0.3], file: [0, 0],
  fuite: 0.3, lisible: 0, gris: 0, expo: 1, brulure: 0, ombreForce: 0,
});
