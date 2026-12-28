// Dates : presque rien. Un filament de tungstène par date, qui chauffe quand on y passe.
import * as THREE from "three";
import { borne, camera as creerCamera, doux, reglages, TAN } from "./outils.js";

const D = 10, HAUT = 90; // hauteur du dessin d'un filament, en pixels
const filV = /* glsl */ `
uniform vec2 uTaille; uniform vec3 uPlace;
out vec2 vPx;
void main() {
  vPx = vec2(position.x + .5, position.y) * uTaille;
  gl_Position = projectionMatrix * viewMatrix * vec4(position.xy * uTaille * uPlace.z + uPlace.xy, 0., 1.);
}`;
// Un ressort très fin, tendu entre deux tiges et un peu lourd au milieu.
const filF = /* glsl */ `
precision highp float;
uniform vec2 uTaille; uniform float uChaud, uOu, uVu, uTemps, uGraine, uDense;
in vec2 vPx;
out vec4 sortie;
void main() {
  float u = vPx.x / uTaille.x, ventre = 4. * u * (1. - u);
  float bout = smoothstep(0., 16., min(vPx.x, uTaille.x - vPx.x));
  float r = 3.1 * uDense * bout, y = vPx.y + ventre * 5.;
  // La chaleur part de l'endroit visé et gagne les deux bouts.
  float loin = abs(u - uOu), h = uChaud * mix(smoothstep(uChaud * 1.5, uChaud * .4 - .1, loin), 1., uChaud * uChaud);
  float a = vPx.x * 1.25 / uDense + uGraine, pente = 1.25 * r * cos(a) / uDense;
  float d = abs(y - r * sin(a)) / sqrt(1. + pente * pente);
  float devant = .62 + .38 * cos(a);
  float fil = exp(-d * d / (.34 * uDense)) * devant * step(.5, vPx.x) * step(vPx.x, uTaille.x - .5);
  float lueur = exp(-abs(y) / (3. + 7. * h)) * .1 + exp(-abs(y) / 16.) * .016 * h;
  lueur *= smoothstep(45., 8., abs(vPx.y)) * smoothstep(0., 90., min(vPx.x, uTaille.x - vPx.x));
  // Du rouge sombre au blanc de tungstène.
  vec3 c = mix(vec3(.62, .055, .012), vec3(1., .3, .07), smoothstep(0., .45, h));
  c = mix(c, vec3(1., .6, .3), smoothstep(.4, 1., h));
  float g = .42 + h * h * 5.5;
  sortie = vec4(c * (fil * g + lueur * g * bout) * uVu * (1. + .03 * sin(uTemps * 13. + uGraine)), 1.);
}`;

export async function creer({ communs, petit, etat, souris, options, taille }) {
  const scene = new THREE.Scene(), camera = creerCamera(), g = reglages(), carre = new THREE.PlaneGeometry(1, 1), fils = [];
  let L = 1, H = 1;
  function accorder() {
    const el = options.lignes();
    while (fils.length < el.length) {
      const u = { uTaille: { value: new THREE.Vector2(1, HAUT) }, uPlace: { value: new THREE.Vector3() }, uChaud: { value: 0 }, uOu: { value: 0.5 }, uVu: { value: 1 }, uTemps: communs.uTemps, uGraine: { value: fils.length * 2.1 }, uDense: { value: petit ? 0.85 : 1 } };
      const m = new THREE.Mesh(carre, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: filV, fragmentShader: filF, uniforms: u, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
      m.frustumCulled = false; scene.add(m); fils.push({ m, u, chaud: 0 });
    }
    return el;
  }
  function placer(aspect) { [L, H] = taille(); camera.aspect = aspect; camera.updateProjectionMatrix(); }
  function dessiner({ delta, fixe }) {
    const el = accorder(), px = (2 * TAN * D) / H;
    fils.forEach((f, i) => {
      const li = el[i]; f.m.visible = !!li; if (!li) return;
      const r = li.getBoundingClientRect(), y = r.bottom - 6, c = (r.top + r.bottom) / 2 / H, u = f.u;
      f.m.visible = r.bottom > 0 && r.top < H;
      u.uTaille.value.x = r.width; u.uPlace.value.set((r.left + r.width / 2 - L / 2) * px, (H / 2 - y) * px, px);
      u.uVu.value = borne(Math.min((r.top - 40) / 50, (H - 56 - r.bottom) / 40));
      const vise = !fixe && li.matches(":hover, :focus-within"), but = fixe ? 0.62 : Math.max(vise ? 1 : 0, 0.36 + doux(0.24, 0.04, Math.abs(c - 0.46)) * 0.44);
      const ou = vise && souris.actif > 0.05 ? borne((((souris.x + 1) / 2) * L - r.left) / r.width) : 0.5;
      u.uOu.value += (ou - u.uOu.value) * (f.chaud < 0.1 ? 1 : 0.05);
      f.chaud += (but - f.chaud) * (fixe ? 1 : 1 - Math.exp(-delta * (but > f.chaud ? 3.6 : 1.7)));
      u.uChaud.value = f.chaud;
    });
    camera.position.set(0, 0, D); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
    communs.uFoyer.value = D; communs.uOuverture.value = 0;
    g.fond = [0.034, 0.0052, 0.0048]; g.fumee = [1, 0.3, 0.1]; g.halo = [1, 0.42, 0.17]; g.fuite = 0.12; g.lisible = 0.5; g.bas = [0.05, 0.12];
    return g;
  }
  return { scene, camera, placer, dessiner, poids: (x) => doux(-0.75, -0.15, x) * (1 - doux(1.05, 1.7, x)), fixes: (x) => x, main: () => 9.6 };
}
