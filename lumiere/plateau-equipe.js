// Équipe : un théâtre d'ombres. Rien n'est confirmé, donc personne n'a de visage : quatre ombres sur une toile,
// éclairées de derrière par une lampe que le visiteur déplace.
import * as THREE from "three";
import { silhouettes } from "./ombres.js";
import { borne, camera as creerCamera, doux, reglages, TAN } from "./outils.js";
import { photoV } from "./nuanceurs.js";

const toileF = /* glsl */ `
precision highp float;
uniform sampler2D uOmbres, uNuage;
uniform vec4 uPlaces[4];     // milieu, pieds, hauteur, éloignement de la toile
uniform vec2 uLampe;
uniform float uPan, uHautToile, uRatio, uTemps, uForce, uNombre;
in vec2 vUv;
out vec4 sortie;
void main() {
  vec2 p = (vUv - .5) * vec2(uRatio, 1.) + vec2(uPan, 0.);
  // Les plis de la toile : ils retiennent un peu la lumière et décalent les ombres.
  float pli = texture(uNuage, vec2(p.x * .55 + .1, p.y * .035)).b - .5, pli2 = texture(uNuage, vec2(p.x * 1.7 + p.y * .05, p.y * .05 + .4)).b - .5;
  float souffle = sin(p.x * 3. + uTemps * .5) * .004;
  vec2 l = uLampe, q = p + vec2(pli * .018 + souffle, 0.);
  float d = length(p - l), lum = 1.7 * exp(-d * d * 9.) + .62 / (1. + d * d * 9.) + 7. * exp(-d * d * 190.);
  float ombre = 1.;
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNombre) break;
    vec4 s = uPlaces[i];
    // L'ombre grandit et s'éloigne de la lampe, comme sur une vraie toile.
    vec2 m = l + (q - l) / (1. + s.w);
    vec2 u = vec2((m.x - s.x) / s.z, (m.y - s.y) / s.z);
    if (u.x < -.5 || u.x > .5 || u.y < 0. || u.y > 1.) continue;
    float flou = 1.2 + s.w * 6. + 2.6 * smoothstep(.1, .9, d);
    float a = textureLod(uOmbres, vec2((u.x + .5 + float(i)) * .25, u.y), log2(flou * 2.2)).r * .6 + textureLod(uOmbres, vec2((u.x + .5 + float(i)) * .25, u.y), log2(flou * 5.)).r * .4;
    a *= smoothstep(.5, .46, abs(u.x)) * smoothstep(0., .1, u.y);
    ombre *= 1. - a * .955;
  }
  // La trame du tissu.
  float trame = texture(uNuage, p * 3.1).a - .5;
  // Le haut de la toile reste dans l'ombre, derrière le titre.
  lum *= mix(1., .1, smoothstep(uHautToile - .13, uHautToile + .03, p.y));
  lum *= ombre * (1. + pli * 1.1 + pli2 * .6 + trame * .22);
  vec3 c = mix(vec3(1., .2, .045), vec3(1., .5, .2), clamp(lum * .8, 0., 1.)) * lum;
  sortie = vec4(c * uForce, 1.);
}`;

export async function creer({ communs, etat, options, souris, vapeur }) {
  const scene = new THREE.Scene(), camera = creerCamera(), g = reglages(), n = Math.min(options.n, 4);
  const toile = new THREE.CanvasTexture(silhouettes());
  toile.generateMipmaps = true; toile.minFilter = THREE.LinearMipmapLinearFilter; toile.colorSpace = THREE.NoColorSpace;
  const u = { uOmbres: { value: toile }, uNuage: { value: vapeur }, uPlaces: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, uLampe: { value: new THREE.Vector2() }, uRatio: { value: 1 }, uHautToile: { value: 0.3 }, uPan: { value: 0 }, uTemps: communs.uTemps, uForce: { value: 1 }, uNombre: { value: n } };
  const mur = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: photoV, fragmentShader: toileF, uniforms: u, depthTest: false, depthWrite: false }));
  scene.add(mur);
  let haut = false, ratio = 1, places = [];
  function placer(aspect) {
    haut = aspect < 0.8; ratio = aspect;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    mur.scale.set(20 * TAN * aspect * 1.08, 20 * TAN * 1.08, 1); u.uRatio.value = aspect; u.uHautToile.value = haut ? (aspect > 0.48 ? 0.27 : 0.295) : 0.275;
    // Chaque ombre se tient au-dessus de son rôle. Sur téléphone, on longe la toile d'une ombre à l'autre.
    places = Array.from({ length: n }, (_, i) => haut
      ? { x: i * 0.52, y: -0.3, h: 0.6 }
      : { x: (((i + 0.5) / n) - 0.5) * aspect * 0.84, y: -0.38, h: 0.68 });
    places.forEach((p, i) => u.uPlaces.value[i].set(p.x, p.y, p.h, 0.1 + (i % 3) * 0.04));
  }
  const pos = new THREE.Vector2(0, 0.1), but = new THREE.Vector2(0, 0.1);
  let choisi = 0, dernier = -9, vu = null;
  let pan = 0;
  function dessiner({ x, delta, fixe }) {
    const t = etat.t, l = etat.lampe;
    if (l && l !== vu) { vu = l; dernier = -9; choisi = x; }
    const suit = !l || Math.abs(x - choisi) > 0.06; // en reprenant le défilement, on reprend la marche
    if (haut) { const b = (suit ? borne((x - 0.06) / 0.86) * (n - 1) : Math.min(l.i, n - 1)) * 0.52; pan += (b - pan) * (fixe ? 1 : 1 - Math.exp(-delta * 5)); } else pan = 0;
    u.uPan.value = pan;
    if (!fixe && souris.actif > 0.2 && Math.abs(souris.x - (dessiner.x ?? 0)) + Math.abs(souris.y - (dessiner.y ?? 0)) > 0.004) { dernier = t; dessiner.x = souris.x; dessiner.y = souris.y; }
    if (t - dernier < 5) but.set(pan + souris.x * 0.5 * ratio, borne(souris.y * 0.5, -0.3, 0.3)); // la main tient la lampe
    else if (haut) but.set(pan + (fixe ? 0.1 : Math.sin(t * 0.55) * 0.17), 0.1 + (fixe ? 0 : Math.sin(t * 0.83) * 0.07));
    else if (l) { const p = places[Math.min(l.i, n - 1)]; but.set(p.x + 0.05, p.y + p.h * 0.66); } // un rôle choisi
    else { const a = fixe ? 0.9 : t * 0.21, p = places[0], q = places[n - 1], m = 0.5 - 0.5 * Math.cos(a); but.set(p.x + (q.x - p.x) * m, p.y + p.h * 0.62 + Math.sin(a * 2.3) * 0.04); } // elle se promène
    pos.lerp(but, fixe ? 1 : 1 - Math.exp(-delta * 4.2));
    u.uLampe.value.set(pos.x + (fixe ? 0 : Math.sin(t * 1.7) * 0.004), pos.y + (fixe ? 0 : Math.sin(t * 2.1) * 0.004));
    etat.eclaire = places.reduce((m, p, i) => (Math.abs(p.x - pos.x) < Math.abs(places[m].x - pos.x) ? i : m), 0);
    u.uForce.value = 0.95 * (0.97 + 0.03 * Math.sin(t * 9.1));
    camera.position.set(0, 0, 10); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
    communs.uFoyer.value = 10; communs.uOuverture.value = 0;
    g.fumee = [0.5, 0.18, 0.06]; g.halo = [0.7, 0.34, 0.15]; g.fuite = 0; g.lisible = 0.95; g.bas = haut ? [0.42, 0.4] : [0.3, 0.24];
    return g;
  }
  return { scene, camera, placer, dessiner, poids: (x) => doux(-0.75, -0.05, x) * (1 - doux(1.1, 1.7, x)), fixes: () => 0.4, main: () => 9.6 };
}
